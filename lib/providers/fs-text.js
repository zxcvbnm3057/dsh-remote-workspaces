/**
 * Text normalization and edit/patch helpers for the remote filesystem
 * provider. They are independent of SSH so they can be reasoned about (and
 * tested) without a transport.
 */

import { FsError } from '@deepseek-ai/dsh-fs'

/**
 * Collapse CRLF to LF, matching the harness's canonical edit/diff basis.
 * @param {string} text
 */
export function normalizeLineEndings(text) {
  return text.replaceAll('\r\n', '\n')
}

/** @param {string} text */
export function detectLineEndings(text) {
  const sample = text.slice(0, 4096)
  const crlf = sample.split('\r\n').length - 1
  const lf = sample.split('\n').length - 1 - crlf
  return crlf > lf ? 'CRLF' : 'LF'
}

/**
 * @param {string} text
 * @param {'LF'|'CRLF'} style
 */
export function restoreLineEndings(text, style) {
  return style === 'LF' ? text : normalizeLineEndings(text).split('\n').join('\r\n')
}

/**
 * Literal replacement with the harness's uniqueness defaults.
 * @param {string} content
 * @param {string} oldString
 * @param {string} newString
 * @param {boolean} replaceAll
 * @param {string} displayPath
 */
export function applyLiteralEdit(content, oldString, newString, replaceAll, displayPath) {
  const oldNorm = normalizeLineEndings(oldString)
  if (oldNorm.length === 0) throw new FsError('old_string must be a non-empty string', 'FS_EDIT_NOT_FOUND')
  const newNorm = normalizeLineEndings(newString)
  const parts = content.split(oldNorm)
  const replacements = parts.length - 1
  if (replacements === 0) throw new FsError(`old_string was not found in "${displayPath}"`, 'FS_EDIT_NOT_FOUND')
  if (!replaceAll && replacements > 1) {
    throw new FsError(`old_string matched ${replacements} times in "${displayPath}"; provide a more specific old_string or set replace_all to true`, 'FS_AMBIGUOUS_EDIT')
  }
  return { content: parts.join(newNorm), replacements }
}

/**
 * Map a remote failure onto the harness filesystem error vocabulary.
 * @param {unknown} error
 * @param {string} displayPath
 * @returns {FsError}
 */
export function fsErrorOf(error, displayPath) {
  if (error instanceof FsError) return error
  const message = error instanceof Error ? error.message : String(error)
  const code = /** @type {any} */ (error)?.code
  if (code === 'ENOENT') return new FsError(`cannot access "${displayPath}": not found`, 'FS_NOT_FOUND', { cause: error })
  if (code === 'FS_TOO_LARGE') return new FsError(message, 'FS_TOO_LARGE', { cause: error })
  if (code === 'FS_NOT_TEXT') return new FsError(message, 'FS_NOT_TEXT', { cause: error })
  if (/permission denied/iu.test(message)) return new FsError(`cannot access "${displayPath}": permission denied`, 'FS_PERMISSION_DENIED', { cause: error })
  if (/not a directory/iu.test(message)) return new FsError(`cannot access "${displayPath}": not a directory`, 'FS_NOT_DIRECTORY', { cause: error })
  return new FsError(`remote filesystem operation failed for "${displayPath}": ${message}`, 'FS_IO_ERROR', { cause: error })
}
