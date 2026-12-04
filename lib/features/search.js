/**
 * Workspace-wide content search and replace, executed by ripgrep in the same
 * execution world as the workspace (local, SSH host, or Docker container).
 *
 * Search returns paths already resolved against the workspace root so the
 * client can open any hit without guessing how ripgrep formatted it.
 */

export class WorkspaceSearchService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
    this.files = manager.files
  }

  /**
   * @param {string} path
   * @param {string} query
   * @param {{ include?: string, exclude?: string, signal?: AbortSignal, caseSensitive?: boolean, wholeWord?: boolean, regex?: boolean }} [options]
   */
  async search(path, query, options = {}) {
    const term = String(query ?? '')
    if (term.trim() === '') return { query: term, files: [], truncated: false }
    const subprocess = this.ctx.get('subprocess')
    if (subprocess === undefined) throw new Error('subprocess service is unavailable')
    const args = ['rg', '--json', '--no-messages', '--max-count', '200', '--max-filesize', '2M', '--glob', '!.git/**']
    if (options.caseSensitive !== true) args.push('-i')
    if (options.wholeWord === true) args.push('-w')
    if (options.regex !== true) args.push('--fixed-strings')
    if (typeof options.include === 'string' && options.include.trim() !== '') {
      for (const glob of options.include.split(',').map(value => value.trim()).filter(Boolean)) args.push('--glob', glob)
    }
    if (typeof options.exclude === 'string' && options.exclude.trim() !== '') {
      for (const glob of options.exclude.split(',').map(value => value.trim()).filter(Boolean)) args.push('--glob', `!${glob}`)
    }
    args.push('--', term, '.')
    const handle = subprocess.spawn({
      argv: args,
      cwd: path,
      stdio: { stdin: 'ignore', stdout: { maxBytes: 8 * 1024 * 1024 }, stderr: { maxBytes: 512 * 1024 } },
      graceMs: 5000,
      signal: options.signal,
    })
    const outcome = await handle.done
    const stdout = handle.collected.stdout?.readFrom(0).text ?? ''
    if ((outcome.exitCode ?? 1) > 1) {
      throw new Error(handle.collected.stderr?.readFrom(0).text?.trim() || `ripgrep exited ${outcome.exitCode}`)
    }
    const groups = new Map()
    let count = 0
    let truncated = false
    for (const line of stdout.split('\n')) {
      if (!line.startsWith('{')) continue
      let record
      try { record = JSON.parse(line) } catch { continue }
      if (record.type !== 'match') continue
      if (count >= 500) { truncated = true; break }
      const relative = record.data?.path?.text
      if (typeof relative !== 'string') continue
      const filePath = relative.startsWith('/') ? relative : `${path.replace(/\/+$/u, '')}/${relative.replace(/^\.\//u, '')}`
      let group = groups.get(filePath)
      if (group === undefined) { group = []; groups.set(filePath, group) }
      const first = record.data?.submatches?.[0]
      group.push({
        line: Number(record.data?.line_number ?? 0),
        column: Number(first?.start ?? 0) + 1,
        text: String(record.data?.lines?.text ?? '').replace(/\r?\n$/u, ''),
      })
      count += 1
    }
    return {
      query: term,
      files: [...groups.entries()].map(([file, matches]) => ({ path: file, matches })),
      truncated,
    }
  }

  /**
   * Replace every match, honoring per-file excluded result coordinates.
   * @param {string} path
   * @param {string} query
   * @param {string} replacement
   * @param {{ include?: string, exclude?: string, signal?: AbortSignal, caseSensitive?: boolean, wholeWord?: boolean, regex?: boolean, preserveCase?: boolean, excluded?: Array<{path: string, line: number, column: number}> }} [options]
   */
  async replace(path, query, replacement, options = {}) {
    const search = await this.search(path, query, options)
    if (search.files.length === 0) return { changed: 0 }
    let pattern
    try {
      const escaped = String(query).replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
      const body = options.wholeWord === true
        ? `\\b${options.regex === true ? query : escaped}\\b`
        : (options.regex === true ? query : escaped)
      pattern = new RegExp(body, `g${options.caseSensitive === true ? '' : 'i'}u`)
    } catch (error) {
      throw new Error(`invalid regular expression: ${error instanceof Error ? error.message : String(error)}`)
    }
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    let changed = 0
    const excludedByFile = new Map()
    for (const entry of Array.isArray(options.excluded) ? options.excluded : []) {
      if (typeof entry?.path !== 'string') continue
      if (!excludedByFile.has(entry.path)) excludedByFile.set(entry.path, new Set())
      excludedByFile.get(entry.path).add(`${entry.line}:${entry.column}`)
    }
    const replacementOf = matched => {
      const literal = String(replacement)
      if (options.preserveCase !== true) return literal
      if (matched === matched.toUpperCase()) return literal.toUpperCase()
      if (matched === matched.toLowerCase()) return literal.toLowerCase()
      if (matched[0] === matched[0].toUpperCase()) return literal[0]?.toUpperCase() + literal.slice(1)
      return literal
    }
    for (const file of search.files) {
      const target = await fs.resolve(file.path)
      const info = await fs.stat(target)
      const text = await fs.readText(target)
      const excluded = excludedByFile.get(file.path)
      let next
      if (excluded === undefined || excluded.size === 0) {
        next = text.replace(pattern, (...args) => replacementOf(args[0]))
      } else {
        next = text.split('\n').map((line, index) => {
          const lineNumber = index + 1
          return line.replace(new RegExp(pattern.source, pattern.flags), (...args) => {
            const offset = Number(args[args.length - 2])
            const column = (Number.isFinite(offset) ? offset : 0) + 1
            return excluded.has(`${lineNumber}:${column}`) ? args[0] : replacementOf(args[0])
          })
        }).join('\n')
      }
      if (next === text) continue
      await this.files.write(file.path, next, info?.version)
      changed += 1
    }
    return { changed }
  }
}
