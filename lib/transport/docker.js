/**
 * Remote Docker development environments.
 *
 * The remote workspace directory is bind-mounted into the container at the
 * same absolute path and the container is kept alive with `sleep infinity`.
 * Every later command runs through `docker exec`, and the host-side path is
 * still the canonical filesystem for file tools because the same directory is
 * visible on the host.
 */

import { shellQuote, shortHash } from '../core/paths.js'

/** Preset language images offered by the workspace dialog. */
export const IMAGE_PRESETS = [
  {
    id: 'python-3.14',
    label: 'Python 3.14 (dev image)',
    image: 'python:3.14-bookworm',
    language: 'python',
    description: 'Official Python 3.14 Debian image with git and build tools; the setup step adds ruff (language server) and python-lsp-server.',
  },
  {
    id: 'node-22',
    label: 'Node.js 22 (dev image)',
    image: 'node:22-bookworm',
    language: 'node',
    description: 'Official Node.js 22 Debian image with git and build tools.',
  },
  {
    id: 'rust-1',
    label: 'Rust 1 (dev image)',
    image: 'rust:1-bookworm',
    language: 'rust',
    description: 'Official Rust image with cargo, rustup, git, and build tools.',
  },
  {
    id: 'golang-1.24',
    label: 'Go 1.24 (dev image)',
    image: 'golang:1.24-bookworm',
    language: 'go',
    description: 'Official Go 1.24 Debian image with git and build tools.',
  },
  {
    id: 'ubuntu-24.04',
    label: 'Ubuntu 24.04',
    image: 'ubuntu:24.04',
    language: 'base',
    description: 'Plain Ubuntu 24.04; add your own toolchain.',
  },
]

/**
 * Deterministic container name for one remote workspace, as requested: the
 * name is an opaque hash so it is stable across restarts and collision-free
 * per connection+directory pair.
 * @param {string} connectionId
 * @param {string} remotePath
 */
export function containerName(connectionId, remotePath) {
  return `dsh-${shortHash(`${connectionId}:${remotePath}`, 12)}`
}

/**
 * Run one host-side docker command.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} script
 * @param {{ signal?: AbortSignal, timeoutMs?: number, stdin?: Buffer|string, maxStdout?: number }} [options]
 */
function dockerRun(transport, connection, script, options = {}) {
  return transport.run(connection, script, {
    signal: options.signal,
    timeoutMs: options.timeoutMs ?? 120_000,
    stdin: options.stdin,
    maxStdout: options.maxStdout ?? 2 * 1024 * 1024,
    maxStderr: 2 * 1024 * 1024,
  })
}

/**
 * Inspect one image.
 * @returns {Promise<string | undefined>} full image id
 */
export async function inspectImage(transport, connection, image, options = {}) {
  const result = await dockerRun(transport, connection, `docker image inspect --format '{{.Id}}' ${shellQuote(image)} 2>/dev/null`, options)
  if (result.code !== 0) return undefined
  return result.stdout.toString('utf8').trim() || undefined
}

/**
 * Pull one image when absent.
 * @returns {Promise<string>} full image id
 */
export async function ensureImage(transport, connection, image, options = {}) {
  let id = await inspectImage(transport, connection, image, options)
  if (id !== undefined) return id
  const result = await dockerRun(transport, connection, `docker pull ${shellQuote(image)} 2>&1`, {
    signal: options.signal,
    timeoutMs: 30 * 60_000,
    maxStdout: 4 * 1024 * 1024,
  })
  if (result.code !== 0) {
    throw new Error(`cannot pull image ${image} on the remote host: ${result.stdout.toString('utf8').trim().split('\n').slice(-4).join('\n') || `exit ${result.code}`}`)
  }
  id = await inspectImage(transport, connection, image, options)
  if (id === undefined) throw new Error(`image ${image} was pulled but cannot be inspected`)
  return id
}

/**
 * Inspect one container by name.
 * @returns {Promise<{ id: string, running: boolean, path?: string, image?: string, mounts?: any[] } | undefined>}
 */
export async function inspectContainer(transport, connection, name, options = {}) {
  const format = '{{.Id}}|{{.State.Running}}|{{index .Config.Labels "dsh.remote.path"}}|{{.Config.Image}}|{{json .Mounts}}'
  const result = await dockerRun(transport, connection, `docker inspect --format ${shellQuote(format)} ${shellQuote(name)} 2>/dev/null`, options)
  if (result.code !== 0) return undefined
  const [id, running, path, image, mounts] = result.stdout.toString('utf8').trim().split('|')
  if (!id) return undefined
  let parsedMounts = []
  try {
    parsedMounts = JSON.parse(mounts || '[]')
  } catch {
    parsedMounts = []
  }
  return { id, running: running === 'true', path: path || undefined, image: image || undefined, mounts: parsedMounts }
}

/**
 * Start one stopped container.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} name
 */
export async function startContainer(transport, connection, name, options = {}) {
  const result = await dockerRun(transport, connection, `docker start ${shellQuote(name)} 2>&1`, options)
  if (result.code !== 0) throw new Error(`cannot start container ${name}: ${result.stdout.toString('utf8').trim() || `exit ${result.code}`}`)
}

/**
 * Create (or reuse) the development container for a workspace.
 *
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {{ remotePath: string, image: string, workspaceId: string, name?: string, signal?: AbortSignal }} request
 * @returns {Promise<{ name: string, id: string, image: string, imageId: string, running: boolean, reused: boolean }>}
 */
export async function ensureContainer(transport, connection, request) {
  const name = request.name?.trim() || containerName(connection.id, request.remotePath)
  const imageId = await ensureImage(transport, connection, request.image, { signal: request.signal })

  const existing = await inspectContainer(transport, connection, name, { signal: request.signal })
  if (existing !== undefined) {
    if (existing.path !== undefined && existing.path !== request.remotePath) {
      throw new Error(`container ${name} already exists for ${existing.path}, not ${request.remotePath}; use a different container name`)
    }
    if (!existing.running) await startContainer(transport, connection, name, { signal: request.signal })
    return {
      name,
      id: existing.id,
      image: existing.image ?? request.image,
      imageId,
      running: true,
      reused: true,
    }
  }

  const script = [
    'set -e',
    `docker run -d --init --name ${shellQuote(name)} \\`,
    `  --label ${shellQuote(`dsh.remote.workspace=${request.workspaceId}`)} \\`,
    `  --label ${shellQuote(`dsh.remote.path=${request.remotePath}`)} \\`,
    `  -v ${shellQuote(`${request.remotePath}:${request.remotePath}`)} \\`,
    `  -w ${shellQuote(request.remotePath)} \\`,
    `  ${shellQuote(request.image)} sleep infinity`,
  ].join('\n')
  const result = await dockerRun(transport, connection, script, {
    signal: request.signal,
    timeoutMs: 5 * 60_000,
    maxStdout: 64 * 1024,
  })
  if (result.code !== 0) {
    throw new Error(`cannot start container ${name}: ${result.stderr.trim() || result.stdout.toString('utf8').trim() || `exit ${result.code}`}`)
  }
  const id = result.stdout.toString('utf8').trim().split('\n').at(-1)?.trim()
  if (!id) throw new Error(`docker run returned no container id for ${name}`)
  return { name, id, image: request.image, imageId, running: true, reused: false }
}

/**
 * Probe the interactive shell available in one container.
 * @returns {Promise<'bash'|'sh'>}
 */
export async function probeContainerShell(transport, connection, name, options = {}) {
  const result = await dockerRun(transport, connection, `docker exec ${shellQuote(name)} sh -c 'command -v bash >/dev/null 2>&1 && echo bash || echo sh'`, options)
  if (result.code !== 0) return 'sh'
  return result.stdout.toString('utf8').trim() === 'bash' ? 'bash' : 'sh'
}

/**
 * Install a small dev toolchain inside a fresh container: git, ripgrep, and —
 * when pip exists — ruff and python-lsp-server. Steps are best-effort, and
 * the returned log lists what succeeded.
 *
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} name
 * @param {{ language?: string, signal?: AbortSignal }} [options]
 * @returns {Promise<string>}
 */
export async function setupDevTools(transport, connection, name, options = {}) {
  const script = [
    'set +e',
    'log() { printf "== %s\\n" "$*"; }',
    'if ! command -v git >/dev/null 2>&1; then',
    '  log "installing git"',
    '  (apt-get update -qq && apt-get install -y -qq --no-install-recommends git) >/tmp/dsh-setup.log 2>&1 || log "git install failed"',
    'fi',
    'if ! command -v rg >/dev/null 2>&1; then',
    '  log "installing ripgrep"',
    '  (apt-get update -qq && apt-get install -y -qq --no-install-recommends ripgrep) >>/tmp/dsh-setup.log 2>&1 || log "ripgrep install failed"',
    'fi',
    'if command -v pip >/dev/null 2>&1 || command -v pip3 >/dev/null 2>&1; then',
    '  log "installing python language tooling"',
    '  (pip install --no-cache-dir -q ruff python-lsp-server) >>/tmp/dsh-setup.log 2>&1 || log "python tooling install failed"',
    'fi',
    'log "git: $(command -v git || echo missing)"',
    'log "rg: $(command -v rg || echo missing)"',
    'log "ruff: $(command -v ruff || echo missing)"',
    'log "pylsp: $(command -v pylsp || echo missing)"',
    'log "python: $(python3 --version 2>&1 || echo missing)"',
  ].join('\n')
  const result = await dockerRun(transport, connection, `docker exec ${shellQuote(name)} bash -lc ${shellQuote(script)}`, {
    signal: options.signal,
    timeoutMs: 15 * 60_000,
    maxStdout: 512 * 1024,
  })
  const text = `${result.stdout.toString('utf8')}\n${result.stderr}`.trim()
  return text || `setup exited ${result.code}`
}

/**
 * Remove one container (used by workspace cleanup).
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} name
 */
export async function removeContainer(transport, connection, name, options = {}) {
  const result = await dockerRun(transport, connection, `docker rm -f ${shellQuote(name)} 2>&1`, options)
  if (result.code !== 0) throw new Error(`cannot remove container ${name}: ${result.stdout.toString('utf8').trim() || `exit ${result.code}`}`)
}

/**
 * List remote workspaces' containers by label.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 */
export async function listContainers(transport, connection, options = {}) {
  const format = '{{.Names}}\t{{.Image}}\t{{.Status}}\t{{index .Labels "dsh.remote.path"}}'
  const result = await dockerRun(transport, connection, `docker ps -a --filter label=dsh.remote.path --format ${shellQuote(format)} 2>/dev/null`, options)
  if (result.code !== 0) return []
  return result.stdout.toString('utf8').trim().split('\n').filter(Boolean).map(line => {
    const [name, image, status, path] = line.split('\t')
    return { name, image, status, path }
  })
}
