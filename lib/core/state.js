/**
 * Small durable store for remote connections and workspace mappings.
 *
 * The file lives under the harness home's `storages` directory (the writable
 * DSH data root in this deployment). It is not a storage-domain unit: this
 * plugin's records are private, versioned JSON that only it reads. Passwords
 * and key passphrases, when the user asks to save them, stay in this 0600
 * file; key-only connections store no secret.
 */

import { chmod, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

/** @returns {string} */
export function defaultStateDir() {
  const home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
  return join(home, 'storages', 'dsh-remote-workspaces')
}

/** @param {string} stateDir */
export function stateFilePath(stateDir) {
  return join(resolve(stateDir), 'state.json')
}

/** Empty state. */
export function emptyState() {
  return { version: 1, connections: [], workspaces: [], gitProviders: [] }
}

/**
 * Load state, tolerating a missing file.
 * @param {string} stateDir
 */
export async function loadState(stateDir) {
  const path = stateFilePath(stateDir)
  try {
    const raw = await readFile(path, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      version: 1,
      connections: Array.isArray(parsed.connections) ? parsed.connections : [],
      workspaces: Array.isArray(parsed.workspaces) ? parsed.workspaces : [],
      gitProviders: Array.isArray(parsed.gitProviders) ? parsed.gitProviders : [],
    }
  } catch (error) {
    if (error?.code === 'ENOENT') return emptyState()
    throw error
  }
}

/**
 * Serialize and atomically replace the state file.
 * @param {string} stateDir
 * @param {any} state
 */
export async function saveState(stateDir, state) {
  const path = stateFilePath(stateDir)
  await mkdir(dirname(path), { recursive: true, mode: 0o700 })
  const temporary = `${path}.${process.pid}.${Date.now()}.tmp`
  await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 })
  await chmod(temporary, 0o600)
  await rename(temporary, path)
}

/**
 * Sanitized connection for the browser and the agent tool: never exposes the
 * saved passphrase/password.
 * @param {any} connection
 */
export function publicConnection(connection) {
  return {
    id: connection.id,
    name: connection.name,
    host: connection.host,
    port: connection.port,
    user: connection.user,
    authType: connection.auth?.type ?? 'key',
    keyPath: connection.auth?.keyPath,
    hasSecret: Boolean(connection.auth?.secret),
    fingerprint: connection.fingerprint,
    home: connection.home,
    rootPath: connection.rootPath ?? connection.home,
    rootPathManual: connection.rootPathManual ?? connection.rootPath !== undefined,
    docker: connection.docker,
    git: connection.git,
    createdAt: connection.createdAt,
    updatedAt: connection.updatedAt,
  }
}

/** Sanitized Git provider for the browser: never exposes the token. */
export function publicGitProvider(provider) {
  return {
    id: provider.id,
    name: provider.name,
    kind: provider.kind,
    host: provider.host,
    username: provider.username,
    hasToken: Boolean(provider.token),
    createdAt: provider.createdAt,
    updatedAt: provider.updatedAt,
  }
}

/**
 * @param {any} connection
 * @returns {any}
 */
export function transportConnection(connection) {
  return {
    id: connection.id,
    name: connection.name,
    host: connection.host,
    port: connection.port,
    user: connection.user,
    auth: connection.auth,
    fingerprint: connection.fingerprint,
  }
}
