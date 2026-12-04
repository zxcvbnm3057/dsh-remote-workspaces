/**
 * Input validation shared by connection, workspace, file, and Git services.
 * Each helper returns the normalized value so callers can validate and assign
 * in one step; invalid input throws a user-facing message.
 */

import { normalizeRemote } from './paths.js'

/**
 * Require a non-empty, trimmed string.
 * @param {unknown} value
 * @param {string} field
 * @returns {string}
 */
export function nonEmpty(value, field) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${field} is required`)
  return value.trim()
}

/**
 * Validate one remote POSIX absolute path without accepting control bytes.
 * @param {unknown} value
 * @returns {string}
 */
export function remotePath(value) {
  const text = nonEmpty(value, 'remotePath')
  if (!text.startsWith('/') || text.includes('\0') || text.includes('\\')) {
    throw new Error('remotePath must be an absolute POSIX path without backslashes')
  }
  return normalizeRemote(text)
}

/**
 * Validate one directory name for the remote picker.
 * @param {unknown} value
 * @returns {string}
 */
export function pathSegment(value) {
  const text = nonEmpty(value, 'name')
  if (text === '.' || text === '..' || text.includes('/') || text.includes('\0')) {
    throw new Error('directory name must be one path segment')
  }
  return text
}

/**
 * Validate one hexadecimal Git object id.
 * @param {unknown} value
 * @returns {string}
 */
export function commitHash(value) {
  const text = String(value ?? '')
  if (!/^[0-9a-f]{4,64}$/iu.test(text)) throw new Error('invalid commit hash')
  return text
}

/**
 * Validate one Git branch name. This is intentionally conservative: branch
 * names reach `git switch`, `git merge`, and `git rebase` as a single argv.
 * @param {unknown} value
 * @returns {string}
 */
export function branchName(value) {
  const text = String(value ?? '')
  if (!/^[A-Za-z0-9._/@+-]+$/u.test(text) || text.startsWith('-')) throw new Error('invalid branch name')
  return text
}

/**
 * Validate a Git remote name.
 * @param {unknown} value
 * @returns {string}
 */
export function remoteName(value) {
  const text = String(value ?? '').trim()
  if (!/^[A-Za-z0-9._-]+$/u.test(text)) throw new Error('invalid remote')
  return text
}
