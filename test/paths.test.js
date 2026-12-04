import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isUnder, normalizeRemote, shortHash, WorkspaceRegistry } from '../lib/core/paths.js'

test('normalizeRemote normalizes separators but rejects local paths', () => {
  assert.equal(normalizeRemote('/home/user/../project'), '/home/project')
  assert.equal(normalizeRemote('/home/user/project/'), '/home/user/project/')
  assert.throws(() => normalizeRemote('home/user'), /must be absolute/u)
})

test('isUnder respects the directory boundary', () => {
  assert.equal(isUnder('/a/b', '/a/b'), true)
  assert.equal(isUnder('/a/b', '/a/b/c'), true)
  assert.equal(isUnder('/a/b', '/a/bc'), false)
})

test('WorkspaceRegistry resolves the deepest remote mapping', () => {
  const registry = new WorkspaceRegistry()
  registry.replace([
    { workspaceId: 'outer', connectionId: 'c', remotePath: '/srv/project' },
    { workspaceId: 'inner', connectionId: 'c', remotePath: '/srv/project/pkg' },
  ])
  assert.equal(registry.findRemote('/srv/project/pkg/src')?.record.workspaceId, 'inner')
  assert.equal(registry.findRemote('/srv/project/README.md')?.record.workspaceId, 'outer')
  assert.equal(registry.findRemote('/srv/other'), undefined)
})

test('WorkspaceRegistry reports ambiguous mappings and round-trips target keys', () => {
  const registry = new WorkspaceRegistry()
  registry.replace([
    { workspaceId: 'left', connectionId: 'c', remotePath: '/same/path' },
    { workspaceId: 'right', connectionId: 'c', remotePath: '/same/path' },
  ])
  const found = registry.findRemote('/same/path/file.txt')
  assert.deepEqual(found?.ambiguous?.map(entry => entry.workspaceId), ['left', 'right'])

  registry.replace([{ workspaceId: 'only', connectionId: 'c', remotePath: '/srv/app' }])
  const record = registry.get('only')
  const key = registry.targetKey(record, '/srv/app/src/index.ts')
  assert.deepEqual(registry.parseTargetKey(key), { workspaceId: 'only', remotePath: '/srv/app/src/index.ts' })
  assert.equal(registry.resolveTargetKey(key)?.remotePath, '/srv/app/src/index.ts')
  assert.equal(registry.resolveTargetKey('drw:missing:/x'), undefined)
})

test('shortHash is stable and length-bounded', () => {
  assert.equal(shortHash('value', 8), shortHash('value', 8))
  assert.equal(shortHash('value', 8).length, 8)
  assert.notEqual(shortHash('value', 8), shortHash('other', 8))
})
