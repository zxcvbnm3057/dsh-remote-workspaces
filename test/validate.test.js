import assert from 'node:assert/strict'
import { test } from 'node:test'

import { branchName, commitHash, nonEmpty, pathSegment, remoteName, remotePath } from '../lib/core/validate.js'

test('nonEmpty trims and rejects blank values', () => {
  assert.equal(nonEmpty('  name  ', 'name'), 'name')
  assert.throws(() => nonEmpty('   ', 'name'), /name is required/u)
  assert.throws(() => nonEmpty(undefined, 'name'), /name is required/u)
})

test('remotePath accepts only absolute POSIX paths', () => {
  assert.equal(remotePath('/srv//project/../project'), '/srv/project')
  assert.throws(() => remotePath('relative/path'), /absolute POSIX path/u)
  assert.throws(() => remotePath('/srv\\project'), /backslashes/u)
  assert.throws(() => remotePath('/srv/\0project'), /backslashes|absolute/u)
})

test('pathSegment rejects traversal and separators', () => {
  assert.equal(pathSegment('src'), 'src')
  for (const value of ['.', '..', 'a/b', 'a\0b', '']) {
    assert.throws(() => pathSegment(value), /one path segment|required/u)
  }
})

test('branchName rejects options and shell metacharacters', () => {
  assert.equal(branchName('feature/remote-ui'), 'feature/remote-ui')
  for (const value of ['-D', 'feature name', 'feature;rm', '']) {
    assert.throws(() => branchName(value), /invalid branch name/u)
  }
})

test('commitHash and remoteName enforce their grammar', () => {
  assert.equal(commitHash('abc123'), 'abc123')
  assert.equal(remoteName(' origin '), 'origin')
  assert.throws(() => commitHash('main'), /invalid commit hash/u)
  assert.throws(() => remoteName('origin/url'), /invalid remote/u)
})
