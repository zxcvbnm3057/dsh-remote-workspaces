/**
 * Path-routed workspace file operations used by the editor, the search panel,
 * and the client RPC. Everything goes through `ctx.fs`, so the same code edits
 * a local file or one on a remote host/container.
 *
 * This service owns no connections or state; the workspace manager wires it to
 * the active filesystem provider and asks it to resolve the sandbox policy for
 * one path at a time.
 */

import { posix } from 'node:path'
import { normalizeRemote } from '../core/paths.js'

export class WorkspaceFileService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
  }

  /** @returns {any} */
  #fs() {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    return fs
  }

  /**
   * Sandbox policy for one path. Remote workspaces are always writable inside
   * their own root, regardless of where the harness thinks its workspace is.
   * @param {string} path
   */
  policyFor(path) {
    let policy = this.ctx.sandboxPolicy?.resolve?.()
    try {
      const remote = this.manager.registry.findRemote(normalizeRemote(path))
      if (remote !== undefined && !('ambiguous' in remote)) {
        policy = { ...(policy ?? { mode: 'workspace-write' }), mode: 'workspace-write', workspaceRoot: remote.record.remotePath }
      }
    } catch {
      // Not an absolute remote-path candidate.
    }
    return policy
  }

  /**
   * @param {string} path
   * @param {{ signal?: AbortSignal }} [options]
   */
  async read(path, options = {}) {
    const fs = this.#fs()
    const target = await fs.resolve(path, { signal: options.signal })
    const info = await fs.stat(target, options.signal)
    const text = await fs.readText(target, options.signal)
    return { path, text, version: info?.version }
  }

  /**
   * @param {string} path
   * @param {string} text
   * @param {any} version
   * @param {{ signal?: AbortSignal }} [options]
   */
  async write(path, text, version, options = {}) {
    const fs = this.#fs()
    const target = await fs.resolve(path, { signal: options.signal })
    const expected = version === undefined || version === null ? undefined : { kind: 'replaceIfVersion', version }
    await fs.writeText(target, text, expected, options.signal, this.policyFor(path))
    return { ok: true }
  }

  /**
   * Move one regular file into a destination directory.
   * @param {string} source
   * @param {string} destinationDir
   */
  async move(source, destinationDir) {
    const fs = this.#fs()
    const from = await fs.resolve(source)
    const info = await fs.stat(from)
    if (info?.type !== 'file') throw new Error('only regular files can be moved')
    const name = String(source).split('/').at(-1)
    if (!name) throw new Error('invalid source path')
    const directory = String(destinationDir).replace(/\/+$/u, '')
    const to = await fs.resolve(`${directory}/${name}`)
    const outcome = await fs.moveFile(from, to, {}, undefined, this.policyFor(to.displayPath ?? to.path ?? destinationDir))
    return { source, destination: `${directory}/${name}`, ...outcome }
  }

  /**
   * @param {string} directory
   * @param {string} name
   * @param {string} base64
   */
  async upload(directory, name, base64) {
    const fs = this.#fs()
    if (typeof name !== 'string' || name === '' || name.includes('/') || name === '.' || name === '..') {
      throw new Error('invalid file name')
    }
    const clean = name
    const folder = String(directory).replace(/\/+$/u, '')
    const target = await fs.resolve(`${folder}/${clean}`)
    const bytes = Buffer.from(String(base64 ?? ''), 'base64')
    const outcome = await fs.writeBytes(target, bytes, undefined, undefined, this.policyFor(target.displayPath ?? target.path ?? directory))
    return { path: `${folder}/${clean}`, ...outcome }
  }

  /**
   * Create one file or directory from the Explorer toolbar.
   * @param {string} path
   * @param {'file'|'directory'} type
   */
  async createEntry(path, type) {
    const fs = this.#fs()
    if (type === 'directory') {
      const subprocess = this.ctx.get('subprocess')
      if (subprocess === undefined) throw new Error('subprocess service is unavailable')
      const handle = subprocess.spawn({
        argv: ['mkdir', '-p', '--', path],
        cwd: path.slice(0, Math.max(1, path.lastIndexOf('/'))) || '/',
        stdio: { stdin: 'ignore', stdout: { maxBytes: 64 * 1024 }, stderr: { maxBytes: 64 * 1024 } },
        graceMs: 5000,
      })
      const outcome = await handle.done
      if ((outcome.exitCode ?? 1) !== 0) {
        throw new Error(handle.collected.stderr?.readFrom(0).text?.trim() || `mkdir exited ${outcome.exitCode}`)
      }
      return { path, type }
    }
    const target = await fs.resolve(path)
    await fs.writeText(target, '', undefined, undefined, this.policyFor(target.displayPath ?? target.path ?? path))
    return { path, type: 'file' }
  }

  /**
   * Remove one regular file or directory tree. Workspace roots and the remote
   * root cannot be removed through this entry point.
   * @param {string} path
   * @param {{ signal?: AbortSignal }} [options]
   */
  async remove(path, options = {}) {
    const normalized = this.#checkedEntry(path)
    const fs = this.#fs()
    const target = await fs.resolve(normalized, { signal: options.signal })
    const info = await fs.stat(target, options.signal)
    if (info.type === 'file') {
      await fs.deleteFile(target, undefined, options.signal, this.policyFor(normalized))
      return { path: normalized, type: 'file' }
    }
    if (info.type !== 'directory') throw new Error('only files and directories can be removed')
    await this.#run(['rm', '-rf', '--', normalized], posix.dirname(normalized), options.signal)
    return { path: normalized, type: 'directory' }
  }

  /**
   * Rename one file or directory in place. The destination must not exist.
   * @param {string} path
   * @param {string} name
   * @param {{ signal?: AbortSignal }} [options]
   */
  async rename(path, name, options = {}) {
    const normalized = this.#checkedEntry(path)
    const clean = String(name ?? '').trim()
    if (clean === '' || clean === '.' || clean === '..' || clean.includes('/') || clean.includes('\0')) {
      throw new Error('invalid entry name')
    }
    const parent = posix.dirname(normalized)
    const destination = posix.join(parent, clean)
    const fs = this.#fs()
    const target = await fs.resolve(normalized, { signal: options.signal })
    const info = await fs.stat(target, options.signal)
    if (info === undefined) throw new Error('source entry does not exist')
    if (await this.#exists(destination, options.signal)) throw new Error(`destination already exists: ${destination}`)
    await this.#run(['mv', '--', normalized, destination], parent, options.signal)
    return { from: normalized, to: destination, type: info.type }
  }

  /**
   * Duplicate one file or directory next to itself using a " copy" suffix.
   * @param {string} path
   * @param {{ signal?: AbortSignal }} [options]
   */
  async duplicate(path, options = {}) {
    const normalized = this.#checkedEntry(path)
    const fs = this.#fs()
    const target = await fs.resolve(normalized, { signal: options.signal })
    const info = await fs.stat(target, options.signal)
    if (info === undefined) throw new Error('source entry does not exist')
    const parent = posix.dirname(normalized)
    const name = posix.basename(normalized)
    const dot = info.type === 'file' ? name.lastIndexOf('.') : -1
    const stem = dot > 0 ? name.slice(0, dot) : name
    const extension = dot > 0 ? name.slice(dot) : ''
    let destination = posix.join(parent, `${stem} copy${extension}`)
    for (let index = 2; await this.#exists(destination, options.signal); index += 1) {
      destination = posix.join(parent, `${stem} copy ${index}${extension}`)
    }
    await this.#run(['cp', '-a', '--', normalized, destination], parent, options.signal)
    return { from: normalized, to: destination, type: info.type }
  }

  /** @param {string} path @returns {string} */
  #checkedEntry(path) {
    const normalized = normalizeRemote(path)
    if (normalized === '/' || normalized === '') throw new Error('refusing to modify the remote root')
    try {
      const remote = this.manager.registry.findRemote(normalized)
      if (remote !== undefined && !('ambiguous' in remote)) {
        const workspaceRoot = normalizeRemote(remote.record.remotePath)
        if (workspaceRoot === normalized || workspaceRoot.startsWith(`${normalized}/`)) {
          throw new Error('refusing to modify a workspace root or its parent')
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('refusing')) throw error
    }
    return normalized
  }

  /** @param {string} path @param {AbortSignal} [signal] @returns {Promise<boolean>} */
  async #exists(path, signal) {
    try {
      const fs = this.#fs()
      const target = await fs.resolve(path, { signal })
      const info = await fs.stat(target, signal)
      return info !== undefined
    } catch { return false }
  }

  /** @param {string[]} argv @param {string} cwd @param {AbortSignal} [signal] */
  async #run(argv, cwd, signal) {
    const subprocess = this.ctx.get('subprocess')
    if (subprocess === undefined) throw new Error('subprocess service is unavailable')
    const handle = subprocess.spawn({
      argv,
      cwd,
      stdio: { stdin: 'ignore', stdout: { maxBytes: 64 * 1024 }, stderr: { maxBytes: 64 * 1024 } },
      graceMs: 5000,
    })
    const outcome = await handle.done
    if ((outcome.exitCode ?? 1) !== 0) {
      throw new Error(handle.collected.stderr?.readFrom(0).text?.trim() || `${argv[0]} exited ${outcome.exitCode}`)
    }
  }

  /**
   * @param {string} path
   * @param {{ signal?: AbortSignal }} [options]
   */
  async stat(path, options = {}) {
    const fs = this.#fs()
    const target = await fs.resolve(path, { signal: options.signal })
    const info = await fs.stat(target, options.signal)
    return { type: info?.type, size: info?.size, version: info?.version }
  }

  /**
   * @param {string} path
   * @param {AbortSignal} [signal]
   */
  async readBytes(path, signal) {
    const fs = this.#fs()
    const target = await fs.resolve(path, { signal })
    return fs.readBytes(target, signal, 64 * 1024 * 1024)
  }

  /**
   * @param {string} path
   * @param {{ signal?: AbortSignal }} [options]
   */
  async listDir(path, options = {}) {
    const fs = this.#fs()
    const target = await fs.resolve(path, { signal: options.signal })
    const entries = await fs.listDir(target, options.signal)
    return entries.map(entry => ({
      name: entry.name,
      type: entry.type,
      path: `${path.replace(/\/+$/u, '')}/${entry.name}`,
    }))
  }
}
