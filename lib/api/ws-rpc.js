/**
 * Persistent WebSocket carrier for the plugin's browser RPC.
 *
 * The transport is deliberately dependency-free: DSH's web server hands us
 * the upgraded socket, and this module implements the small RFC 6455 subset
 * the plugin needs — text frames, continuation frames, ping/pong and close.
 * JSON requests are correlated with responses by `id`, so one socket carries
 * every concurrent RPC invocation.
 */

import { createHash } from 'node:crypto'

const WS_PATH = '/api/dsh-remote-workspaces/ws'
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
const MAX_MESSAGE_BYTES = 24 * 1024 * 1024
const HEARTBEAT_MS = 30_000
const MAX_MISSED_HEARTBEATS = 2

/**
 * Register the plugin RPC WebSocket route and return a disposer that closes
 * every live socket before the route disappears.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {(endpoint: string, payload: any) => Promise<any>} dispatch
 * @returns {() => Promise<void>}
 */
export function registerRpcSocket(ctx, dispatch) {
  const webServer = ctx.get?.('webServer')
  if (webServer === undefined || typeof webServer.registerUpgrade !== 'function') {
    return async () => {}
  }
  const hub = new RpcSocketHub(dispatch)
  const remove = webServer.registerUpgrade({
    path: WS_PATH,
    auth: 'required',
    handler: (req, socket, head, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        rejectUpgrade(socket, 403, 'Forbidden')
        return
      }
      hub.accept(req, socket, head)
    },
  })
  return async () => {
    remove()
    await hub.close()
  }
}

function rejectUpgrade(socket, status, text) {
  if (socket.destroyed) return
  socket.end(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nCache-Control: no-store\r\nContent-Length: 0\r\n\r\n`)
}

class RpcSocketHub {
  /** @param {(endpoint: string, payload: any) => Promise<any>} dispatch */
  constructor(dispatch) {
    this.dispatch = dispatch
    /** @type {Set<RpcSocketConnection>} */
    this.connections = new Set()
    /** @type {NodeJS.Timeout | undefined} */
    this.heartbeat = undefined
  }

  accept(req, socket, head) {
    const upgrade = String(req.headers.upgrade ?? '').toLowerCase()
    const key = req.headers['sec-websocket-key']
    const version = String(req.headers['sec-websocket-version'] ?? '')
    if (upgrade !== 'websocket' || typeof key !== 'string' || version !== '13') {
      rejectUpgrade(socket, 400, 'Bad Request')
      return
    }
    const accept = createHash('sha1').update(`${key}${WS_GUID}`).digest('base64')
    socket.write([
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${accept}`,
      '\r\n',
    ].join('\r\n'))
    const connection = new RpcSocketConnection(socket, head, this.dispatch, () => this.connections.delete(connection))
    this.connections.add(connection)
    this.startHeartbeat()
  }

  startHeartbeat() {
    if (this.heartbeat !== undefined) return
    this.heartbeat = setInterval(() => {
      for (const connection of this.connections) connection.ping()
    }, HEARTBEAT_MS)
    this.heartbeat.unref?.()
  }

  async close() {
    if (this.heartbeat !== undefined) {
      clearInterval(this.heartbeat)
      this.heartbeat = undefined
    }
    await Promise.all([...this.connections].map(connection => connection.close()))
  }
}

class RpcSocketConnection {
  constructor(socket, head, dispatch, onClosed) {
    this.socket = socket
    this.dispatch = dispatch
    this.onClosed = onClosed
    this.buffer = Buffer.alloc(0)
    this.fragments = null
    this.fragmentOpcode = 0
    this.missedHeartbeats = 0
    this.closed = false
    this.finished = Promise.withResolvers()
    this.cleanup = () => {
      if (this.closed) return
      this.closed = true
      this.finished.resolve()
      this.onClosed(this)
    }
    socket.on('data', chunk => this.receive(chunk))
    socket.on('error', () => this.destroy())
    socket.on('close', () => this.cleanup())
    socket.on('end', () => this.cleanup())
    if (head.length > 0) this.receive(head)
  }

  receive(chunk) {
    if (this.closed) return
    this.buffer = this.buffer.length === 0 ? chunk : Buffer.concat([this.buffer, chunk])
    while (this.parseFrame()) { /* keep draining complete frames */ }
  }

  /** @returns {boolean} whether one complete frame was consumed */
  parseFrame() {
    if (this.closed || this.buffer.length < 2) return false
    const first = this.buffer[0]
    const second = this.buffer[1]
    const fin = (first & 0x80) !== 0
    const rsv = first & 0x70
    const opcode = first & 0x0f
    const masked = (second & 0x80) !== 0
    let length = second & 0x7f
    let offset = 2
    if (rsv !== 0) { this.fail(1002); return false }
    if (length === 126) {
      if (this.buffer.length < 4) return false
      length = this.buffer.readUInt16BE(2)
      offset = 4
    } else if (length === 127) {
      if (this.buffer.length < 10) return false
      const big = this.buffer.readBigUInt64BE(2)
      if (big > BigInt(MAX_MESSAGE_BYTES)) { this.fail(1009); return false }
      length = Number(big)
      offset = 10
    }
    if (!masked) { this.fail(1002); return false }
    if (this.buffer.length < offset + 4 + length) return false
    const mask = this.buffer.subarray(offset, offset + 4)
    offset += 4
    const payload = Buffer.allocUnsafe(length)
    for (let index = 0; index < length; index += 1) {
      payload[index] = this.buffer[offset + index] ^ mask[index & 3]
    }
    this.buffer = this.buffer.subarray(offset + length)
    this.frame(fin, opcode, payload)
    return true
  }

  frame(fin, opcode, payload) {
    if (opcode >= 0x8) {
      if (!fin || payload.length > 125) { this.fail(1002); return }
      if (opcode === 0x8) { this.receiveClose(payload); return }
      if (opcode === 0x9) { this.sendFrame(0xA, payload); return }
      if (opcode === 0xA) { this.missedHeartbeats = 0; return }
      this.fail(1002)
      return
    }
    if (opcode === 0x0) {
      if (this.fragments === null) { this.fail(1002); return }
      if (this.fragments.length + payload.length > MAX_MESSAGE_BYTES) { this.fail(1009); return }
      this.fragments.push(payload)
      if (fin) {
        const complete = Buffer.concat(this.fragments)
        const kind = this.fragmentOpcode
        this.fragments = null
        this.fragmentOpcode = 0
        this.message(kind, complete)
      }
      return
    }
    if (opcode === 0x1 || opcode === 0x2) {
      if (this.fragments !== null) { this.fail(1002); return }
      if (payload.length > MAX_MESSAGE_BYTES) { this.fail(1009); return }
      if (fin) {
        this.message(opcode, payload)
      } else {
        this.fragments = [payload]
        this.fragmentOpcode = opcode
      }
      return
    }
    this.fail(1002)
  }

  message(opcode, payload) {
    if (opcode !== 0x1) { this.fail(1003); return }
    let text
    try { text = payload.toString('utf8') } catch { this.fail(1007); return }
    let message
    try { message = JSON.parse(text) } catch {
      this.sendJson({ type: 'error', error: { code: 'REMOTE_BAD_REQUEST', message: 'message must be JSON' } })
      return
    }
    if (message?.type === 'ping') {
      this.sendJson({ type: 'pong' })
      return
    }
    if (typeof message?.endpoint !== 'string') {
      if (message?.id !== undefined) {
        this.sendJson({ id: message.id, ok: false, error: { code: 'REMOTE_BAD_REQUEST', message: 'endpoint is required' } })
      }
      return
    }
    const id = message.id
    Promise.resolve()
      .then(() => this.dispatch(message.endpoint, message.payload ?? {}))
      .then(
        value => this.sendJson({ id, ok: true, value }),
        error => this.sendJson({
          id,
          ok: false,
          error: {
            code: error?.code ?? 'REMOTE_OPERATION_FAILED',
            message: error instanceof Error ? error.message : String(error),
          },
        }),
      )
      .catch(() => {})
  }

  receiveClose(payload) {
    if (this.closed) return
    const body = payload.length >= 2 ? payload.subarray(0, 2) : Buffer.from([0x03, 0xE8])
    this.sendFrame(0x8, body)
    this.socket.end()
    this.cleanup()
  }

  ping() {
    if (this.closed) return
    if (this.missedHeartbeats >= MAX_MISSED_HEARTBEATS) {
      this.destroy()
      return
    }
    this.missedHeartbeats += 1
    this.sendFrame(0x9)
  }

  fail(code) {
    if (this.closed) return
    this.sendClose(code)
    this.destroy()
  }

  sendClose(code = 1000) {
    const body = Buffer.allocUnsafe(2)
    body.writeUInt16BE(code, 0)
    this.sendFrame(0x8, body)
  }

  sendJson(value) {
    this.sendFrame(0x1, Buffer.from(JSON.stringify(value)))
  }

  sendFrame(opcode, payload = Buffer.alloc(0)) {
    if (this.closed || this.socket.destroyed || !this.socket.writable) return
    const length = payload.length
    let header
    if (length < 126) {
      header = Buffer.from([0x80 | opcode, length])
    } else if (length < 65_536) {
      header = Buffer.allocUnsafe(4)
      header[0] = 0x80 | opcode
      header[1] = 126
      header.writeUInt16BE(length, 2)
    } else {
      header = Buffer.allocUnsafe(10)
      header[0] = 0x80 | opcode
      header[1] = 127
      header.writeBigUInt64BE(BigInt(length), 2)
    }
    try { this.socket.write(Buffer.concat([header, payload])) } catch { this.destroy() }
  }

  destroy() {
    if (this.closed) return
    this.closed = true
    this.finished.resolve()
    this.onClosed(this)
    this.socket.destroy()
  }

  async close() {
    if (this.closed) return this.finished.promise
    this.sendClose(1001)
    this.socket.end()
    const timeout = setTimeout(() => this.socket.destroy(), 1_000)
    timeout.unref?.()
    await this.finished.promise
    clearTimeout(timeout)
  }
}
