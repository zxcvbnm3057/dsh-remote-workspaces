/**
 * Global Git-provider tokens. Tokens are kept host-side and exposed to a Git
 * command only through a private tmpfs credential file, never through a
 * workspace, argv, or a long-lived shell environment.
 */

import { mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { shellQuote } from '../core/paths.js'
import { spawn } from 'node:child_process'
import { runtime } from '../core/runtime.js'

const DSH_FILE = '${DSH_GIT_CREDENTIAL_FILE:-}'

/** Shell credential helper; reads DSH_GIT_CREDENTIAL_FILE. */
export const GIT_CREDENTIAL_HELPER = String.raw`!f() { test "$1" = get || exit 0; h=; p=; while IFS="=" read -r k v; do case "$k" in host) h=$v;; protocol) p=$v;; esac; done; [ "$p" = https ] || exit 0; f=${DSH_FILE}; [ -r "$f" ] || exit 0; touch "$f" 2>/dev/null || true; tr '\037' '\n' < "$f" | while IFS="$(printf '\t')" read -r host user pass; do if [ "$host" = "$h" ]; then printf "username=%s\npassword=%s\n" "$user" "$pass"; exit 0; fi; done; }; f`

/** @returns {Array<{host: string, username: string, token: string}>} */
export function gitCredentialRows() {
  return runtime.manager?.git?.credentials?.() ?? []
}

/** @param {Array<{host: string, username: string, token: string}>} rows */
export function gitCredentialPayload(rows) {
  return rows.map(row => `${row.host}\t${row.username}\t${row.token}`).join('\x1f')
}

/** Remove abandoned credential files older than one hour. */
function sweep(base) {
  try {
    const now = Date.now()
    for (const name of readdirSync(base)) {
      if (!name.startsWith('dsh-git-')) continue
      const path = join(base, name)
      try {
        const info = statSync(path)
        if (process.getuid?.() === info.uid && now - info.mtimeMs > 24 * 60 * 60_000) rmSync(path, { recursive: true, force: true })
      } catch {
        // A concurrent command may have removed it.
      }
    }
  } catch {
    // The base may be absent/read-only; the fresh file still reports the error.
  }
}

/**
 * Create a private credential file in tmpfs when available, otherwise in the
 * system temp directory. It is never created inside a workspace.
 * @param {Array<{host: string, username: string, token: string}>} rows
 */
export function createCredentialFile(rows) {
  const content = `${gitCredentialPayload(rows)}\n`
  // Prefer tmpfs, but fall back to the system temp directory when /dev/shm
  // exists but is not writable (containers, hardened sandboxes). Trying the
  // directory is more reliable than stat'ing it.
  let directory
  for (const base of ['/dev/shm', tmpdir()]) {
    try {
      directory = mkdtempSync(join(base, 'dsh-git-'))
      sweep(base)
      break
    } catch {
      // Try the next base directory.
    }
  }
  if (directory === undefined) throw new Error('cannot create a temporary Git credential directory')
  const file = join(directory, 'credentials')
  writeFileSync(file, content, { mode: 0o600 })
  // Detached watchdog: if the DSH process crashes before normal cleanup, the
  // file is removed as soon as this PID disappears. Normal cleanup kills it.
  let watchdog
  try {
    watchdog = spawn('/bin/sh', ['-c', `while kill -0 ${process.pid} 2>/dev/null; do sleep 1; done; rm -rf ${shellQuote(directory)}`], {
      detached: true,
      stdio: 'ignore',
    })
    watchdog.unref()
  } catch {
    watchdog = undefined
  }
  return {
    file,
    cleanup: () => {
      try { watchdog?.kill() } catch { /* already gone */ }
      rmSync(directory, { recursive: true, force: true })
    },
  }
}

/**
 * Environment for a Git process/batch. The token stays in the file; only its
 * path and the helper command are in the environment.
 * @param {string} file
 */
export function gitCredentialEnv(file) {
  return {
    DSH_GIT_CREDENTIAL_FILE: file,
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'credential.helper',
    GIT_CONFIG_VALUE_0: GIT_CREDENTIAL_HELPER,
    GIT_TERMINAL_PROMPT: '0',
  }
}

/**
 * Create the tmpfs credential file on the remote host/container. The payload
 * travels over SSH stdin; only the resulting path is returned.
 * @param {any} transport
 * @param {any} connection
 * @param {Array<{host: string, username: string, token: string}>} rows
 * @param {{ containerName?: string } | null | undefined} docker
 */
export async function createRemoteCredentialFile(transport, connection, rows, docker, ttlSeconds = 1800) {
  const sweep = 'find /dev/shm -maxdepth 1 -user "$(id -u)" -name \'dsh-git-*\' -mmin +1440 -exec rm -rf {} + 2>/dev/null || true'
  const create = `${sweep}; umask 077; d=$(mktemp -d /dev/shm/dsh-git-XXXXXX 2>/dev/null || mktemp -d) || exit 1; cat > "$d/credentials" || { rm -rf "$d"; exit 1; }; nohup sh -c 'sleep ${Math.max(60, Math.floor(ttlSeconds))}; rm -rf "$1"' _ "$d" >/dev/null 2>&1 & wd=$!; printf "%s %s" "$wd" "$d/credentials"`
  const script = docker?.containerName === undefined
    ? create
    : `docker exec -i ${shellQuote(docker.containerName)} sh -c ${shellQuote(create)}`
  const result = await transport.run(connection, script, {
    stdin: Buffer.from(`${gitCredentialPayload(rows)}\n`),
    timeoutMs: 60_000,
    maxStdout: 4096,
  })
  if (result.code !== 0) throw new Error(`cannot create temporary Git credential file: ${result.stderr.trim() || `exit ${result.code}`}`)
  const output = result.stdout.toString('utf8').trim().split('\n').at(-1)?.trim() ?? ''
  const match = /^(\d+) (\/.*)$/u.exec(output)
  if (match === null) throw new Error('remote credential helper returned an invalid path')
  const [, watchdog, file] = match
  const directory = file.replace(/\/[^/]+$/u, '')
  const killWatchdog = `kill ${watchdog} 2>/dev/null || true`
  const removeDir = `rm -rf ${shellQuote(directory)}`
  const insideCleanup = `${killWatchdog}; ${removeDir}`
  const cleanup = docker?.containerName === undefined
    ? insideCleanup
    : `docker exec ${shellQuote(docker.containerName)} sh -c ${shellQuote(insideCleanup)}`
  return { file, cleanup, insideCleanup }
}

/** Fallback cleanup if a subprocess is killed before its own cleanup runs. */
export function credentialFallbackCleanup(cleanup) {
  const timer = setTimeout(cleanup, 60 * 60_000)
  timer.unref?.()
  return () => clearTimeout(timer)
}
