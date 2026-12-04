/**
 * End-to-end remote self-test.
 *
 * Runs through the live `ctx.fs` and `ctx.shell` services (not the transport
 * directly), so it exercises exactly the path a real agent Session uses:
 * write/read/stat/list, shell, optional Docker facts, terminal, and delete.
 */

import { posix } from 'node:path'
import { messageOf } from '../core/errors.js'

export class SelfTestService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
  }

  /**
   * @param {string} workspaceId
   * @param {{ signal?: AbortSignal }} [options]
   */
  async run(workspaceId, options = {}) {
    const record = this.manager.record(workspaceId)
    const steps = []
    const add = (name, ok, detail) => steps.push({
      name,
      ok: Boolean(ok),
      detail: detail === undefined ? undefined : String(detail).slice(0, 2000),
    })
    const probeFile = `.dsh-remote-selftest-${Date.now()}.txt`
    const fs = this.ctx.get('fs')
    const shell = this.ctx.get('shell')
    if (fs === undefined || shell === undefined) throw new Error('the routed filesystem and shell services are not active')
    const target = await fs.resolve(posix.join(record.remotePath, probeFile))
    const policy = { mode: 'workspace-write', workspaceRoot: record.remotePath }
    try {
      await fs.writeText(target, `remote workspace ${workspaceId}\n`, undefined, options.signal, policy)
      add('write', true, target.displayPath)
      const text = await fs.readText(target)
      add('read', text.includes(workspaceId), JSON.stringify(text))
      const info = await fs.stat(target)
      add('stat', info?.type === 'file', JSON.stringify(info))
      const listing = await fs.listDir(await fs.resolve(record.remotePath))
      add('list', listing.some(entry => entry.name === probeFile), `${listing.length} entries`)
      const spec = shell.resolve({
        command: 'printf "host:%s\\n" "$(hostname)"; printf "cwd:%s\\n" "$PWD"; python3 --version 2>/dev/null || true',
        workdir: record.remotePath,
        timeoutMs: 30_000,
        onExpiry: 'kill',
        stdoutMaxBytes: 64 * 1024,
        sandboxPolicy: policy,
      })
      const execution = await shell.execute(spec)
      const result = await execution.result()
      add('shell', result.exitCode === 0, `${result.stdout.text}${result.stderr.text}`)
      if (record.docker?.enabled) {
        add('docker', result.stdout.text.includes('host:') && record.docker.containerId !== undefined, record.docker.containerName)
      }
      const subprocess = this.ctx.get('subprocess')
      if (subprocess?.spawnTerminal !== undefined) {
        let terminal
        try {
          terminal = await subprocess.spawnTerminal({
            argv: ['/bin/bash', '-i'],
            cwd: record.remotePath,
            cols: 90,
            rows: 24,
            terminalType: 'xterm-256color',
            env: {},
            shellActivity: false,
            graceMs: 2000,
          })
          let output = ''
          terminal.output.on('data', chunk => { if (output.length < 8192) output += String(chunk) })
          await new Promise(resolve => setTimeout(resolve, 700))
          await terminal.write('echo TERM_SELFTEST_OK; pwd; exit\n')
          await Promise.race([
            terminal.done.catch(() => undefined),
            new Promise(resolve => setTimeout(resolve, 15_000)),
          ])
          await new Promise(resolve => setTimeout(resolve, 200))
          add('terminal', output.includes('TERM_SELFTEST_OK') && output.includes(record.remotePath), output.slice(-800))
        } catch (error) {
          add('terminal', false, messageOf(error))
        } finally {
          await terminal?.terminate().catch(() => {})
        }
      }
      await fs.deleteFile(target, undefined, options.signal, policy)
      add('delete', true)
    } catch (error) {
      add('error', false, messageOf(error))
    }
    return { workspaceId, remotePath: record.remotePath, steps }
  }
}
