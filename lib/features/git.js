/**
 * Git operations and global Git-provider credentials.
 *
 * Every command runs through `ctx.subprocess`, so a Git call in a remote
 * workspace is routed by the subprocess adapter to SSH or `docker exec` while
 * local workspaces keep the local executor. Configuration and tokens remain
 * host-side; the transport only receives the temporary credential-file path.
 */

import { randomUUID } from 'node:crypto'
import { messageOf } from '../core/errors.js'
import { branchName, commitHash, nonEmpty, remoteName } from '../core/validate.js'
import { publicGitProvider } from '../core/state.js'

const NETWORK_GIT_TIMEOUT_MS = 120_000

export class GitService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
    this.files = manager.files
    this.gitInterceptCommits = false
  }

  /**
   * Run one Git command in the execution world that owns `cwd`.
   * @param {string} cwd
   * @param {readonly string[]} args
   * @param {{ signal?: AbortSignal, timeoutMs?: number }} [options]
   */
  async exec(cwd, args, options = {}) {
    if (typeof cwd !== 'string' || !cwd.startsWith('/')) throw new Error('workspace path must be absolute')
    const subprocess = this.ctx.get('subprocess')
    if (subprocess === undefined) throw new Error('subprocess service is unavailable')
    const timeout = options.timeoutMs === undefined ? undefined : AbortSignal.timeout(options.timeoutMs)
    const signal = options.signal === undefined
      ? timeout
      : timeout === undefined ? options.signal : AbortSignal.any([options.signal, timeout])
    const handle = subprocess.spawn({
      argv: ['git', ...args],
      cwd,
      stdio: { stdin: 'ignore', stdout: { maxBytes: 4 * 1024 * 1024 }, stderr: { maxBytes: 1024 * 1024 } },
      graceMs: 5000,
      signal,
    })
    let outcome
    try {
      outcome = await handle.done
    } catch (error) {
      if (options.signal?.aborted) throw error
      return {
        code: -1,
        stdout: handle.collected.stdout?.readFrom(0).text ?? '',
        stderr: messageOf(error),
      }
    }
    return {
      code: outcome.exitCode ?? -1,
      stdout: handle.collected.stdout?.readFrom(0).text ?? '',
      stderr: handle.collected.stderr?.readFrom(0).text ?? '',
    }
  }

  /**
   * @param {string} cwd
   * @param {{ signal?: AbortSignal }} [options]
   * @returns {Promise<string>} absolute repository root
   */
  async #repoRoot(cwd, options = {}) {
    const result = await this.exec(cwd, ['rev-parse', '--show-toplevel'], options)
    if (result.code !== 0) throw new Error(result.stderr.trim() || 'not a Git repository')
    return result.stdout.trim()
  }

  /** @param {string} cwd @param {{ signal?: AbortSignal }} [options] */
  async info(cwd, options = {}) {
    const root = await this.exec(cwd, ['rev-parse', '--show-toplevel'], options)
    if (root.code !== 0) return { repo: false, path: cwd, error: root.stderr.trim() || 'not a git repository' }
    const repo = root.stdout.trim()
    const [branch, branches, status, graph, commits] = await Promise.all([
      this.exec(repo, ['rev-parse', '--abbrev-ref', 'HEAD'], options),
      this.exec(repo, ['for-each-ref', '--format=%(refname:short)\t%(objectname)\t%(upstream:short)\t%(upstream:track)', 'refs/heads', 'refs/remotes'], options),
      this.exec(repo, ['status', '--porcelain=v1'], options),
      this.exec(repo, ['log', '--all', '--graph', '--decorate=short', '--date=short', '--pretty=format:%h\t%an\t%ad\t%d\t%s', '-n', '160'], options),
      this.exec(repo, ['log', '--all', '--date=short', '--pretty=format:%H%x1f%P%x1f%an%x1f%ad%x1f%d%x1f%s', '-n', '160'], options),
    ])
    const current = branch.code === 0 ? branch.stdout.trim() : ''
    return {
      repo: true,
      path: cwd,
      root: repo,
      branch: current,
      branches: branches.stdout.trim().split('\n').filter(Boolean).map(line => {
        const [name, hash, upstream, track] = line.split('\t')
        return { name, hash: hash || '', upstream: upstream || '', track: track || '', current: name === current }
      }),
      status: status.stdout.trim(),
      graph: graph.stdout.trim(),
      commits: commits.stdout.trim().split('\n').filter(Boolean).map(line => {
        const [hash, parents, author, date, refs, subject] = line.split('\x1f')
        return { hash, parents: parents ? parents.split(' ').filter(Boolean) : [], author, date, refs: refs ?? '', subject }
      }),
    }
  }

  /**
   * @param {string} cwd
   * @param {string} hash
   */
  async commit(cwd, hash) {
    const cleanHash = commitHash(hash)
    const repo = await this.#repoRoot(cwd)
    const format = '%H%x1f%P%x1f%an%x1f%ae%x1f%cn%x1f%ce%x1f%cI%x1f%aI%x1f%B'
    const [show, names, stats] = await Promise.all([
      this.exec(repo, ['show', '-s', `--format=${format}`, cleanHash]),
      this.exec(repo, ['diff-tree', '--root', '--no-commit-id', '--name-status', '-r', '-M', cleanHash]),
      this.exec(repo, ['diff-tree', '--root', '--no-commit-id', '--numstat', '-r', '-M', cleanHash]),
    ])
    if (show.code !== 0) throw new Error(show.stderr.trim() || `git show exited ${show.code}`)
    const [full, parents, author, email, committer, committerEmail, committedAt, authoredAt, message] = show.stdout.split('\x1f')
    const statuses = new Map()
    for (const line of names.stdout.split('\n')) {
      if (line.trim() === '') continue
      const parts = line.split('\t')
      const status = parts[0]?.slice(0, 1) ?? 'M'
      const file = parts.length > 2 ? parts.at(-1) : parts[1]
      if (file) statuses.set(file, status)
    }
    const changed = new Map()
    for (const line of stats.stdout.split('\n')) {
      if (line.trim() === '') continue
      const [additions, deletions, ...rest] = line.split('\t')
      const file = rest.join('\t')
      if (!file) continue
      changed.set(file, { additions: Number(additions) || 0, deletions: Number(deletions) || 0 })
    }
    const files = [...new Set([...statuses.keys(), ...changed.keys()])].map(file => ({
      path: file,
      status: statuses.get(file) ?? 'M',
      additions: changed.get(file)?.additions ?? 0,
      deletions: changed.get(file)?.deletions ?? 0,
    }))
    return {
      hash: full,
      parents: parents ? parents.split(' ').filter(Boolean) : [],
      author, email, committer, committerEmail, committedAt, authoredAt,
      message: message.trim(),
      files,
    }
  }

  /**
   * Return the two sides of one commit change for Monaco's diff editor.
   * @param {string} cwd
   * @param {string} hash
   * @param {string} file
   */
  async commitDiff(cwd, hash, file) {
    const cleanHash = commitHash(hash)
    const clean = String(file ?? '').replace(/^\.\//u, '')
    if (clean === '' || clean.includes('\0')) throw new Error('invalid file path')
    const repo = await this.#repoRoot(cwd)
    const before = await this.exec(repo, ['show', `${cleanHash}^:${clean}`])
    const after = await this.exec(repo, ['show', `${cleanHash}:${clean}`])
    const oldText = before.code === 0 ? before.stdout : ''
    const newText = after.code === 0 ? after.stdout : ''
    return { hash: cleanHash, file: clean, oldText, newText, binary: oldText.includes('\0') || newText.includes('\0') }
  }

  /** @param {string} cwd */
  async init(cwd) {
    const result = await this.exec(cwd, ['init'])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git init exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd @param {string[]} files */
  async stage(cwd, files = []) {
    const args = ['add', '--', ...(files.length > 0 ? files : ['.'])]
    const result = await this.exec(cwd, args)
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git add exited ${result.code}`)
    return { ok: true }
  }

  /** @param {string} cwd @param {string[]} files */
  async unstage(cwd, files = []) {
    const args = ['restore', '--staged', '--', ...(files.length > 0 ? files : ['.'])]
    const result = await this.exec(cwd, args)
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git restore exited ${result.code}`)
    return { ok: true }
  }

  /**
   * Discard working-tree and index changes for the selected paths. Tracked
   * files use git restore; untracked paths fall back to git clean.
   * @param {string} cwd @param {string[]} files
   */
  async restore(cwd, files = []) {
    const clean = files.map(file => String(file ?? '').replace(/^\.\//u, '')).filter(file => file !== '' && !file.includes('\0') && !file.split('/').includes('..'))
    if (clean.length === 0) throw new Error('restore requires at least one file')
    const repo = await this.#repoRoot(cwd)
    const restored = await this.exec(repo, ['restore', '--staged', '--worktree', '--', ...clean])
    if (restored.code === 0) return { ok: true, restored: clean }
    const cleaned = await this.exec(repo, ['clean', '-f', '--', ...clean])
    if (cleaned.code !== 0) {
      throw new Error(restored.stderr.trim() || cleaned.stderr.trim() || 'git restore failed')
    }
    return { ok: true, restored: clean }
  }

  /** @param {string} cwd @param {string} message */
  async commitChanges(cwd, message) {
    const text = String(message ?? '').trim()
    if (text === '') throw new Error('commit message is required')
    const result = await this.exec(cwd, ['commit', '-m', text])
    if (result.code !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || `git commit exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd */
  async remotes(cwd) {
    const result = await this.exec(cwd, ['remote', '-v'])
    const remotes = []
    if (result.code === 0) {
      for (const line of result.stdout.split('\n')) {
        const match = line.trim().match(/^(\S+)\s+(.+?)\s+\((?:fetch|push)\)$/u)
        if (match !== null) remotes.push({ name: match[1], url: match[2] })
      }
    }
    if (remotes.length === 0) {
      const configured = await this.exec(cwd, ['config', '--get-regexp', '^remote\..*\.url$'])
      if (configured.code === 0) {
        for (const line of configured.stdout.split('\n')) {
          const match = line.match(/^remote\.(.+)\.url\s+(.+)$/u)
          if (match !== null) remotes.push({ name: match[1], url: match[2].trim() })
        }
      }
    }
    const seen = new Set()
    return remotes.filter(remote => {
      if (seen.has(remote.name)) return false
      seen.add(remote.name)
      return true
    })
  }

  /** @param {string} cwd @param {string} name @param {string} url */
  async setRemote(cwd, name, url) {
    const remote = remoteName(name)
    const target = nonEmpty(url, 'url')
    const existing = await this.remotes(cwd)
    const result = await this.exec(cwd, existing.some(entry => entry.name === remote)
      ? ['remote', 'set-url', remote, target]
      : ['remote', 'add', remote, target])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git remote exited ${result.code}`)
    return { ok: true }
  }

  /** @param {string} cwd @param {string} file @param {boolean} staged */
  async workingDiff(cwd, file, staged = false) {
    const repo = await this.#repoRoot(cwd)
    const clean = String(file ?? '').replace(/^\.\//u, '')
    if (clean === '') throw new Error('invalid file path')
    const before = await this.exec(repo, ['show', `HEAD:${clean}`])
    const after = staged
      ? await this.exec(repo, ['show', `:${clean}`])
      : await this.files.read(`${repo.replace(/\/+$/u, '')}/${clean}`).catch(() => ({ text: '' }))
    const oldText = before.code === 0 ? before.stdout : ''
    const newText = typeof after.text === 'string' ? after.text : ''
    return { file: clean, oldText, newText, binary: oldText.includes('\0') || newText.includes('\0') }
  }

  /** @param {boolean} enabled */
  setInterception(enabled) {
    this.gitInterceptCommits = enabled === true
    return { enabled: this.gitInterceptCommits }
  }

  interception() {
    return { enabled: this.gitInterceptCommits === true }
  }

  /** @param {string} cwd */
  async fetch(cwd) {
    const repo = await this.#repoRoot(cwd)
    const result = await this.exec(repo, ['fetch', '--all', '--prune'], { timeoutMs: NETWORK_GIT_TIMEOUT_MS })
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git fetch exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd @param {string} branch */
  async switch(cwd, branch) {
    const clean = branchName(branch)
    const result = await this.exec(cwd, ['switch', clean])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git switch exited ${result.code}`)
    return { branch: clean, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd @param {string} branch */
  async rebase(cwd, branch) {
    const clean = branchName(branch)
    const result = await this.exec(cwd, ['rebase', clean])
    if (result.code !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || `git rebase exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd @param {string} branch */
  async merge(cwd, branch) {
    const clean = branchName(branch)
    const result = await this.exec(cwd, ['merge', '--no-edit', clean])
    if (result.code !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || `git merge exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd @param {string} name @param {boolean} checkout */
  async createBranch(cwd, name, checkout = true) {
    const clean = branchName(name)
    const result = await this.exec(cwd, checkout ? ['switch', '-c', clean] : ['branch', clean])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git exited ${result.code}`)
    return { branch: clean }
  }

  /** Global Git provider credentials; the token stays host-side. */
  listProviders() {
    return this.manager.state.gitProviders.map(publicGitProvider)
  }

  /** Host-only credential rows for the git subprocess helper. */
  credentials() {
    return this.manager.state.gitProviders
      .filter(provider => typeof provider.token === 'string' && provider.token !== '')
      .map(provider => ({ host: provider.host, username: provider.username, token: provider.token }))
  }

  /**
   * Create or update one Git provider. An omitted token keeps the saved one.
   * @param {any} input
   */
  async saveProvider(input) {
    const kind = ['github', 'gitlab', 'gitee', 'custom'].includes(input.kind) ? input.kind : 'custom'
    const defaults = { github: 'github.com', gitlab: 'gitlab.com', gitee: 'gitee.com' }
    let host = String(input.host ?? '').trim() || defaults[kind] || ''
    if (host.includes('://')) {
      try { host = new URL(host).hostname } catch { /* keep the user spelling for validation */ }
    }
    host = host.replace(/\/+$/u, '').toLowerCase()
    if (!/^[a-z0-9.-]+(?::\d+)?$/u.test(host)) throw new Error('host is required')
    const username = nonEmpty(input.username, 'username')
    if (/[\t\r\n\u0000\u001f]/u.test(username)) throw new Error('username cannot contain control separators')
    const providers = this.manager.state.gitProviders
    const existing = input.id ? providers.find(provider => provider.id === input.id) : undefined
    if (providers.some(provider => provider.host === host && provider.id !== existing?.id)) {
      throw new Error(`a Git credential for ${host} already exists`)
    }
    const token = input.token === undefined || input.token === '' ? existing?.token : String(input.token)
    if (typeof token !== 'string' || token === '') throw new Error('token is required')
    if (/[\t\r\n\u0000\u001f]/u.test(token)) throw new Error('token cannot contain control separators')
    const candidate = {
      id: existing?.id ?? randomUUID(),
      name: nonEmpty(input.name ?? username, 'name'),
      kind,
      host,
      username,
      token,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    this.manager.state.gitProviders = [...providers.filter(provider => provider.id !== candidate.id), candidate]
    await this.manager.mutate(async () => {})
    return publicGitProvider(candidate)
  }

  /** @param {string} id */
  async removeProvider(id) {
    await this.manager.mutate(async () => {
      this.manager.state.gitProviders = this.manager.state.gitProviders.filter(provider => provider.id !== id)
    })
  }
}
