import assert from 'node:assert/strict'
import { test } from 'node:test'

import { applyLiteralEdit, detectLineEndings, normalizeLineEndings, restoreLineEndings } from '../lib/providers/fs-text.js'

test('line-ending helpers round-trip CRLF and LF content', () => {
  assert.equal(normalizeLineEndings('a\r\nb\r\n'), 'a\nb\n')
  assert.equal(detectLineEndings('a\r\nb\r\n'), 'CRLF')
  assert.equal(detectLineEndings('a\nb\n'), 'LF')
  assert.equal(restoreLineEndings('a\nb\n', 'CRLF'), 'a\r\nb\r\n')
  assert.equal(restoreLineEndings('a\nb\n', 'LF'), 'a\nb\n')
})

test('applyLiteralEdit enforces uniqueness and supports replaceAll', () => {
  assert.deepEqual(applyLiteralEdit('one two', 'one', '1', false, '/a.txt'), { content: '1 two', replacements: 1 })
  assert.deepEqual(applyLiteralEdit('one two one', 'one', '1', true, '/a.txt'), { content: '1 two 1', replacements: 2 })
  assert.throws(() => applyLiteralEdit('one two one', 'one', '1', false, '/a.txt'), /matched 2 times/u)
  assert.throws(() => applyLiteralEdit('abc', 'x', 'y', false, '/a.txt'), /was not found/u)
  assert.throws(() => applyLiteralEdit('abc', '', 'y', false, '/a.txt'), /non-empty/u)
})
