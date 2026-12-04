/**
 * Two narrow process-substrate adapters:
 *
 * - `grep`/`glob` run the packaged ripgrep binary through `ctx.subprocess.spawn`
 *   (they deliberately do not use ctx.fs or ctx.shell). When their cwd is a
 *   remote workspace, the same argv is replayed through SSH with the ripgrep
 *   binary this plugin uploads once per connection.
 * - The terminal controller launches every PTY through
 *   `ctx.subprocess.spawnTerminal`; a remote cwd becomes `ssh -tt` (host) or
 *   `ssh -tt ... docker exec -it` (container), while the controller keeps
 *   owning screen emulation, followers, and reclamation.
 *
 * Everything else passes through unchanged.
 */

import { basename, join } from 'node:path'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { hostWorkingDirectory, normalizeRemote, shellQuote } from './paths.js'
import { createCredentialFile, createRemoteCredentialFile, credentialFallbackCleanup, gitCredentialEnv, gitCredentialRows, GIT_CREDENTIAL_HELPER } from './git-credentials.js'
import { runtime } from './runtime.js'
import { killScript, processToken, superviseArgv } from './remote-process.js'

const SSH = process.env.DSH_SSH_BINARY ?? '/usr/bin/ssh'
const NETWORK_GIT = /^(?:clone|fetch|ls-remote|pull|push|remote|submodule)$/u

/** @param {readonly string[]} argv */
function isRipgrep(argv) {
  const first = argv?.[0]
  return typeof first === 'string' && (basename(first) === 'rg' || first.includes('@vscode/ripgrep'))
}

/** @param {readonly string[]} argv */
function isGit(argv) {
  const first = argv?.[0]
  return typeof first === 'string' && basename(first) === 'git'
}

/** Forward Git-relevant scalar env entries without leaking the host PATH/HOME. */
function gitEnvironment(env) {
  if (env === undefined) return ''
  const allowed = /^(GIT_|LC_|LANG$)/u
  const entries = []
  for (const [key, value] of Object.entries(env)) {
    if (!allowed.test(key) || value === undefined || value === null) continue
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/u.test(key)) continue
    entries.push(`${key}=${shellQuote(String(value))}`)
  }
  return entries.length === 0 ? '' : `env ${entries.join(' ')} `
}

/**
 * @param {any} record
 * @param {string} remoteCwd
 * @param {string} script
 * @param {{ tty?: boolean }} [options]
 */
async function sshArgv(record, remoteCwd, script, options = {}) {
  const connection = runtime.manager.connection(record.connectionId)
  const args = runtime.transport.baseArgs(connection, { interactive: false })
  return [SSH, options.tty ? '-tt' : '-T', ...args, '--', script]
}

/** Resolve an absolute remote cwd to its workspace. */
function routeCwd(cwd) {
  if (typeof cwd !== 'string' || cwd.length === 0) return undefined
  try {
    const remote = runtime.registry.findRemote(normalizeRemote(cwd))
    if (remote !== undefined && !('ambiguous' in remote)) {
      return { record: remote.record, remotePath: normalizeRemote(cwd) }
    }
  } catch {
    // Not an absolute remote path.
  }
  return undefined
}

/** Network Git operations are the only ones that need credentials. */
function isNetworkGit(argv) {
  return argv.some((arg, index) => index > 0 && NETWORK_GIT.test(arg))
}

/** Create a local credential file and clean it when the child settles. */
function spawnLocalGitWithCredentials(spawn, owner, spec, rows) {
  const credential = createCredentialFile(rows)
  const cancelFallback = credentialFallbackCleanup(credential.cleanup)
  try {
    const handle = spawn.call(owner, {
      ...spec,
      env: { ...spec.env, ...gitCredentialEnv(credential.file) },
    })
    handle.done.finally(() => { cancelFallback(); credential.cleanup() })
    return handle
  } catch (error) {
    cancelFallback()
    credential.cleanup()
    throw error
  }
}

/**
 * Remote Git receives credentials over stdin, writes them to a private tmpfs
 * file outside the workspace, and removes that file before the SSH command
 * exits. The token is never in the SSH argv or the remote environment.
 */
function spawnRemoteGitWithCredentials(spawn, owner, spec, ssh, rows) {
  const credential = createCredentialFile(rows)
  const cancelFallback = credentialFallbackCleanup(credential.cleanup)
  const command = [
    `${ssh.map(shellQuote).join(' ')} < ${shellQuote(credential.file)}`,
    'status=$?',
    `rm -rf ${shellQuote(credential.file.replace(/[^/]+$/u, ''))}`,
    'exit $status',
  ].join('\n')
  try {
    const handle = spawn.call(owner, {
      ...spec,
      argv: ['/bin/sh', '-c', command],
      cwd: hostWorkingDirectory(),
      env: { ...spec.env, TERM: 'dumb' },
    })
    handle.done.finally(() => { cancelFallback(); credential.cleanup() })
    return handle
  } catch (error) {
    cancelFallback()
    credential.cleanup()
    throw error
  }
}


/** Attach remote process-group termination to a locally spawned SSH transport. */
function superviseRemoteHandle(handle, connection, docker, token, owner) {
  let settled = false
  const kill = () => {
    if (settled) return
    const script = killScript(token)
    const command = docker === null || docker === undefined
      ? script
      : `docker exec ${shellQuote(docker.containerName)} sh -c ${shellQuote(script)}`
    runtime.transport.run(connection, command, { timeoutMs: 15_000 }).catch(() => {})
  }
  const terminate = handle.terminate.bind(handle)
  handle.terminate = () => { kill(); terminate() }
  const onAbort = () => kill()
  owner.signal?.addEventListener('abort', onAbort, { once: true })
  handle.done.finally(() => {
    settled = true
    owner.signal?.removeEventListener('abort', onAbort)
  })
  return handle
}

/** Spawn one arbitrary argv in the remote execution world under a supervisor. */
function spawnRemoteArgv(spawn, owner, spec, record, connection, docker) {
  const token = processToken()
  const inner = superviseArgv(spec.argv, token)
  const remoteScript = docker === null || docker === undefined
    ? inner
    : `exec docker exec -i -w ${shellQuote(spec.cwd)} ${shellQuote(docker.containerName)} sh -c ${shellQuote(inner)}`
  const ssh = [SSH, '-T', ...runtime.transport.baseArgs(connection, { interactive: false }), '--', remoteScript]
  const handle = spawn.call(owner, {
    ...spec,
    argv: ssh,
    cwd: hostWorkingDirectory(record),
    env: { ...spec.env, TERM: 'dumb' },
  })
  return superviseRemoteHandle(handle, connection, docker, token, spec)
}

/**
 * Install the adapters on the composed subprocess service.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @returns {() => void} disposer
 */
export function installSubprocessAdapters(ctx) {
  const subprocess = ctx.get('subprocess')
  if (subprocess === undefined) return () => {}
  const sandbox = ctx.get('sandbox')
  const originalSpawn = subprocess.spawn
  const originalSpawnTerminal = subprocess.spawnTerminal
  const originalConfine = sandbox?.confine

  // Forge and other host services ask the local sandbox to wrap a command
  // before spawning it. Remote workspaces have no local process to confine,
  // and a wrapper would hide the git/rg argv from the adapters below. Let the
  // remote execution boundary own confinement instead.
  if (sandbox !== undefined && typeof originalConfine === 'function') {
    sandbox.confine = async function patchedConfine(argv, policy, signal) {
      if (routeCwd(policy?.workspaceRoot) !== undefined) return { argv: [...argv] }
      return originalConfine.call(this, argv, policy, signal)
    }
  }

  subprocess.spawn = function patchedSpawn(spec) {
    const mapped = routeCwd(spec?.cwd)
    if (mapped === undefined) {
      if (isGit(spec.argv) && isNetworkGit(spec.argv)) {
        const rows = gitCredentialRows()
        if (rows.length > 0) return spawnLocalGitWithCredentials(originalSpawn, this, spec, rows)
      }
      return originalSpawn.call(this, spec)
    }
    const record = mapped.record
    const connection = runtime.manager.connection(record.connectionId)
    if (isGit(spec.argv)) {
      const rows = isNetworkGit(spec.argv) ? gitCredentialRows() : []
      const withCredentials = rows.length > 0
      const args = [...spec.argv]
      if (withCredentials) args.splice(1, 0, '-c', `credential.helper=${GIT_CREDENTIAL_HELPER}`)
      args[0] = 'git'
      const git = `git ${args.slice(1).map(shellQuote).join(' ')}`
      const env = gitEnvironment({ ...spec.env, GIT_TERMINAL_PROMPT: '0' })
      const container = record.docker === null || record.docker === undefined ? '' : shellQuote(record.docker.containerName)
      const sweep = 'find /dev/shm -maxdepth 1 -user "$(id -u)" -name \'dsh-git-*\' -mmin +1440 -exec rm -rf {} + 2>/dev/null || true'
      const script = record.docker
        ? withCredentials
          ? [
              `dsh_git_info=$(docker exec -i ${container} sh -c ${shellQuote(`${sweep}; umask 077; d=$(mktemp -d /dev/shm/dsh-git-XXXXXX 2>/dev/null || mktemp -d) || exit 1; cat > "$d/credentials" || { rm -rf "$d"; exit 1; }; nohup sh -c 'sleep 1800; rm -rf "$1"' _ "$d" >/dev/null 2>&1 & wd=$!; printf "%s %s" "$wd" "$d/credentials"`)}) || exit 1`,
              'dsh_git_wd=${dsh_git_info%% *}',
              'dsh_git_file=${dsh_git_info#* }',
              'dsh_git_dir=$(dirname "$dsh_git_file")',
              `trap ${shellQuote(`docker exec ${container} sh -c ${shellQuote('kill "$1" 2>/dev/null || true; rm -rf "$2"')} _ "$dsh_git_wd" "$dsh_git_dir"`)} EXIT`,
              `docker exec -i -e DSH_GIT_CREDENTIAL_FILE="$dsh_git_file" -w ${shellQuote(mapped.remotePath)} ${container} sh -c ${shellQuote(`dsh_git_dir=$(dirname "$DSH_GIT_CREDENTIAL_FILE")
dsh_git_parent=$$
dsh_git_end=$(( $(date +%s) + 1800 ))
dsh_git_wd=$(nohup sh -c 'p=$1; d=$2; e=$3; while kill -0 "$p" 2>/dev/null && [ "$(date +%s)" -lt "$e" ]; do sleep 1; done; rm -rf "$d"' _ "$dsh_git_parent" "$dsh_git_dir" "$dsh_git_end" >/dev/null 2>&1 & echo $!)
${env}${git}
status=$?
kill "$dsh_git_wd" 2>/dev/null || true
rm -rf "$dsh_git_dir"
exit $status`)}`,
              'status=$?',
              `docker exec ${container} sh -c ${shellQuote('kill "$1" 2>/dev/null || true; rm -rf "$2"')} _ "$dsh_git_wd" "$dsh_git_dir"`,
              'trap - EXIT',
              'exit $status',
            ].join('\n')
          : `exec docker exec -i -w ${shellQuote(mapped.remotePath)} ${container} ${env}${git}`
        : withCredentials
          ? [
              `dsh_git_dir=$(${sweep}; mktemp -d /dev/shm/dsh-git-XXXXXX 2>/dev/null || mktemp -d) || exit 1`,
              'umask 077',
              'cat > "$dsh_git_dir/credentials" || { rm -rf "$dsh_git_dir"; exit 1; }',
              'export DSH_GIT_CREDENTIAL_FILE="$dsh_git_dir/credentials"',
              'dsh_git_parent=$$',
              'dsh_git_end=$(( $(date +%s) + 1800 ))',
              'dsh_git_wd=$(nohup sh -c \'p=$1; d=$2; e=$3; while kill -0 "$p" 2>/dev/null && [ "$(date +%s)" -lt "$e" ]; do sleep 1; done; rm -rf "$d"\' _ "$dsh_git_parent" "$dsh_git_dir" "$dsh_git_end" >/dev/null 2>&1 & echo $!)',
              `trap ${shellQuote('kill "$dsh_git_wd" 2>/dev/null || true; rm -rf "$dsh_git_dir"')} EXIT`,
              `cd ${shellQuote(mapped.remotePath)} || exit 1`,
              `${env}${git}`,
              'status=$?',
              'kill "$dsh_git_wd" 2>/dev/null || true',
              'rm -rf "$dsh_git_dir"',
              'trap - EXIT',
              'exit $status',
            ].join('\n')
          : `cd ${shellQuote(mapped.remotePath)} && exec ${env}${git}`
      const ssh = [SSH, '-T', ...runtime.transport.baseArgs(connection, { interactive: false }), '--', script]
      if (withCredentials) return spawnRemoteGitWithCredentials(originalSpawn, this, spec, ssh, rows)
      return originalSpawn.call(this, {
        ...spec,
        argv: ssh,
        cwd: hostWorkingDirectory(record),
        env: { ...spec.env, TERM: 'dumb' },
      })
    }
    if (!isRipgrep(spec.argv)) {
      return spawnRemoteArgv(originalSpawn, this, spec, record, connection, record.docker)
    }
    const rg = record.rgPath ?? 'rg'
    const args = [...spec.argv]
    args[0] = rg
    const script = `cd ${shellQuote(mapped.remotePath)} && exec ${args.map(shellQuote).join(' ')}`
    const argv = [SSH, '-T', ...runtime.transport.baseArgs(connection, { interactive: false }), '--', script]
    return originalSpawn.call(this, {
      ...spec,
      argv,
      cwd: hostWorkingDirectory(record),
      env: { ...spec.env, TERM: 'dumb' },
    })
  }

  subprocess.spawnTerminal = async function patchedSpawnTerminal(spec) {
    const mapped = routeCwd(spec?.cwd)
    const rows = gitCredentialRows()
    if (mapped === undefined) {
      if (rows.length === 0) return originalSpawnTerminal.call(this, spec)
      let credential
      try { credential = createCredentialFile(rows) } catch { return originalSpawnTerminal.call(this, spec) }
      const cancelFallback = credentialFallbackCleanup(credential.cleanup)
      try {
        const handle = await originalSpawnTerminal.call(this, {
          ...spec,
          env: { ...spec.env, ...gitCredentialEnv(credential.file) },
        })
        handle.done.finally(() => { cancelFallback(); credential.cleanup() })
        return handle
      } catch (error) {
        cancelFallback()
        credential.cleanup()
        throw error
      }
    }
    const record = mapped.record
    const docker = record.docker
    const shell = docker?.shell === 'sh' ? 'sh' : 'bash'
    let credential
    if (rows.length > 0) {
      try {
        const connection = runtime.manager.connection(record.connectionId)
        credential = await createRemoteCredentialFile(runtime.transport, connection, rows, docker, 86_400)
      } catch (error) {
        this.logger?.warn?.(`remote-workspaces: could not create temporary Git credential: ${String(error)}`)
      }
    }
    const config = credential === undefined ? {} : gitCredentialEnv(credential.file)
    const credentialPrefix = Object.entries(config).map(([key, value]) => `${key}=${shellQuote(String(value))}`).join(' ')
    const env = credentialPrefix === '' ? '' : `env ${credentialPrefix} `
    const credentialDir = credential === undefined ? '' : credential.file.replace(/\/[^/]+$/u, '')
    // The watcher watches the shell PID that becomes the interactive shell, so
    // even SIGKILL/SSH loss removes the tmpfs credential file immediately.
    const watchdog = credential === undefined
      ? ''
      : `nohup sh -c 'while kill -0 "$$" 2>/dev/null; do sleep 1; done; rm -rf ${shellQuote(credentialDir)}' >/dev/null 2>&1 & `
    const launch = credential === undefined ? `${shell} -l` : `sh -c ${shellQuote(`${watchdog}exec ${shell} -l`)}`
    const script = docker
      ? `exec docker exec -it -w ${shellQuote(mapped.remotePath)} ${shellQuote(docker.containerName)} ${env}${launch}`
      : `cd ${shellQuote(mapped.remotePath)} && exec ${env}${launch}`
    const argv = await sshArgv(record, mapped.remotePath, script, { tty: true })
    try {
      const handle = await originalSpawnTerminal.call(this, {
        ...spec,
        argv,
        cwd: hostWorkingDirectory(record),
        env: { ...spec.env, TERM: spec.terminalType ?? 'xterm-256color' },
      })
      if (credential !== undefined) {
        const connection = runtime.manager.connection(record.connectionId)
        handle.done.finally(() => {
          runtime.transport.run(connection, credential.cleanup, { timeoutMs: 30_000 }).catch(() => {})
        })
      }
      return handle
    } catch (error) {
      if (credential !== undefined) {
        const connection = runtime.manager.connection(record.connectionId)
        runtime.transport.run(connection, credential.cleanup, { timeoutMs: 30_000 }).catch(() => {})
      }
      throw error
    }
  }

  return () => {
    subprocess.spawn = originalSpawn
    subprocess.spawnTerminal = originalSpawnTerminal
    if (sandbox !== undefined && typeof originalConfine === 'function') {
      sandbox.confine = originalConfine
    }
  }
}
