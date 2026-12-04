import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { RemoteWorkspaceManager } from '../lib/manager.js'
import { runtime } from '../lib/core/runtime.js'

function fakeContext() {
  return { get: () => undefined, logger: { warn() {}, error() {}, info() {} } }
}

test('manager persists Git providers and exposes only sanitized descriptors', async () => {
  const stateDir = await mkdtemp(join(tmpdir(), 'drw-manager-'))
  try {
    const manager = new RemoteWorkspaceManager({ ctx: fakeContext(), config: { stateDir } })
    const saved = await manager.git.saveProvider({ name: 'GitHub', kind: 'github', username: 'tester', token: 'secret' })
    assert.equal(saved.hasToken, true)
    assert.equal('token' in saved, false)
    assert.deepEqual(manager.git.credentials(), [{ host: 'github.com', username: 'tester', token: 'secret' }])

    const descriptors = manager.descriptors()
    assert.equal(descriptors.gitProviders.length, 1)
    assert.equal('token' in descriptors.gitProviders[0], false)
    assert.ok(descriptors.images.length > 0)

    await manager.git.removeProvider(saved.id)
    assert.deepEqual(manager.descriptors().gitProviders, [])
  } finally {
    await rm(stateDir, { recursive: true, force: true })
  }
})

test('manager lookups fail with the documented errors', async () => {
  const stateDir = await mkdtemp(join(tmpdir(), 'drw-manager-'))
  try {
    const manager = new RemoteWorkspaceManager({ ctx: fakeContext(), config: { stateDir } })
    assert.throws(() => manager.connection('missing'), /unknown remote connection/u)
    assert.throws(() => manager.record('missing'), /unknown remote workspace/u)
  } finally {
    await rm(stateDir, { recursive: true, force: true })
  }
})

test('runtime points at the most recently constructed manager', async () => {
  const stateDir = await mkdtemp(join(tmpdir(), 'drw-manager-'))
  try {
    const manager = new RemoteWorkspaceManager({ ctx: fakeContext(), config: { stateDir } })
    assert.equal(runtime.manager, manager)
    assert.equal(runtime.transport, manager.transport)
  } finally {
    await rm(stateDir, { recursive: true, force: true })
  }
})
