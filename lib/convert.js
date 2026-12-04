/** Local ↔ remote workspace conversion: stream tar archives, never buffer a tree in memory. */

import { spawn } from 'node:child_process'
import { mkdir, rm, stat } from 'node:fs/promises'
import { shellQuote } from './paths.js'

const SSH = process.env.DSH_SSH_BINARY ?? '/usr/bin/ssh'

/** @param {string} path */
async function ensureLocalDir(path) {
  await mkdir(path, { recursive: true })
}

/** @param {any} transport @param {any} connection @param {any} docker */
function remoteEnv(transport, connection, docker) {
  return transport.childEnvironment(connection)
}

/** @param {readonly string[]} args @param {string} script */
function sshArgs(transport, connection, script) {
  return ['-T', ...transport.baseArgs(connection, { interactive: false }), '--', script]
}

/** @param {number|null|undefined} code @param {string} stderr */
function failure(code, stderr) {
  return new Error(`copy failed (exit ${code ?? 'signal'}): ${stderr.trim() || 'no stderr'}`)
}

/**
 * Stream one local directory into a remote workspace directory (host or Docker).
 * @param {any} transport @param {any} connection
 * @param {string} source
 * @param {string} target
 * @param {any} docker
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function copyLocalToRemote(transport, connection, source, target, docker, options = {}) {
  options.signal?.throwIfAborted()
  // The workspace path is a host bind mount even when a Docker container is
  // attached; extracting from the host keeps copied files owned by the SSH
  // user instead of root-in-container.
  const create = `mkdir -p ${shellQuote(target)} && tar -C ${shellQuote(target)} -xf -`
  const remote = spawn(SSH, sshArgs(transport, connection, create), {
    env: remoteEnv(transport, connection, docker),
    stdio: ['pipe', 'ignore', 'pipe'],
  })
  const local = spawn('tar', ['-C', source, '-cf', '-', '.'], { stdio: ['ignore', 'pipe', 'pipe'] })
  let stderr = ''
  remote.stderr.on('data', chunk => { stderr += String(chunk) })
  local.stderr.on('data', chunk => { stderr += String(chunk) })
  const done = new Promise((resolve, reject) => {
    let localExit = null
    let remoteExit = null
    const finish = () => {
      if (localExit !== null && remoteExit !== null) {
        if (remoteExit !== 0) reject(failure(remoteExit, stderr))
        else if (localExit !== 0) reject(failure(localExit, stderr))
        else resolve()
      }
    }
    local.on('exit', code => { localExit = code; finish() })
    remote.on('exit', code => { remoteExit = code; finish() })
    local.on('error', reject)
    remote.on('error', reject)
    const stop = () => {
      try { local.kill('SIGTERM') } catch { /* gone */ }
      try { remote.kill('SIGTERM') } catch { /* gone */ }
    }
    options.signal?.addEventListener('abort', stop, { once: true })
  })
  local.stdout.pipe(remote.stdin)
  local.stdout.on('error', () => remote.stdin.destroy())
  remote.stdin.on('error', () => local.kill('SIGTERM'))
  try {
    await done
  } finally {
    try { local.kill('SIGTERM') } catch { /* gone */ }
    try { remote.kill('SIGTERM') } catch { /* gone */ }
  }
}

/**
 * Stream one remote workspace directory into a local directory.
 * @param {any} transport @param {any} connection
 * @param {any} docker @param {string} source @param {string} target
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function copyRemoteToLocal(transport, connection, docker, source, target, options = {}) {
  options.signal?.throwIfAborted()
  await ensureLocalDir(target)
  const dump = `tar -C ${shellQuote(source)} -cf - .`
  const remote = spawn(SSH, sshArgs(transport, connection, dump), {
    env: remoteEnv(transport, connection, docker),
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const local = spawn('tar', ['-C', target, '-xf', '-'], { stdio: ['pipe', 'ignore', 'pipe'] })
  let stderr = ''
  remote.stderr.on('data', chunk => { stderr += String(chunk) })
  local.stderr.on('data', chunk => { stderr += String(chunk) })
  const done = new Promise((resolve, reject) => {
    let localExit = null
    let remoteExit = null
    const finish = () => {
      if (localExit !== null && remoteExit !== null) {
        if (remoteExit !== 0) reject(failure(remoteExit, stderr))
        else if (localExit !== 0) reject(failure(localExit, stderr))
        else resolve()
      }
    }
    local.on('exit', code => { localExit = code; finish() })
    remote.on('exit', code => { remoteExit = code; finish() })
    local.on('error', reject)
    remote.on('error', reject)
    const stop = () => {
      try { local.kill('SIGTERM') } catch { /* gone */ }
      try { remote.kill('SIGTERM') } catch { /* gone */ }
    }
    options.signal?.addEventListener('abort', stop, { once: true })
  })
  remote.stdout.pipe(local.stdin)
  remote.stdout.on('error', () => local.stdin.destroy())
  local.stdin.on('error', () => remote.kill('SIGTERM'))
  try {
    await done
  } finally {
    try { local.kill('SIGTERM') } catch { /* gone */ }
    try { remote.kill('SIGTERM') } catch { /* gone */ }
  }
}

/** @param {string} path */
export async function removeLocalTree(path) {
  const resolved = await stat(path)
  if (!resolved.isDirectory()) throw new Error(`not a directory: ${path}`)
  await rm(path, { recursive: true, force: true })
}

/** @param {any} transport @param {any} connection @param {any} docker @param {string} path @param {{ signal?: AbortSignal }} [options] */
export async function removeRemoteTree(transport, connection, docker, path, options = {}) {
  const script = `rm -rf -- ${shellQuote(path)}`
  const result = await transport.run(connection, script, { signal: options.signal, timeoutMs: 120_000 })
  if (result.code !== 0) throw new Error(result.stderr.trim() || `remote remove exited ${result.code}`)
}
