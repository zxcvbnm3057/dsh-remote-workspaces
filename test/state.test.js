import assert from 'node:assert/strict'
import { mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import {
  loadState,
  publicConnection,
  publicGitProvider,
  saveState,
  stateFilePath,
  transportConnection,
} from '../lib/core/state.js'

test('loadState tolerates a missing file and saveState writes private state', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'drw-state-'))
  try {
    assert.deepEqual(await loadState(dir), { version: 1, connections: [], workspaces: [], gitProviders: [] })
    const state = {
      version: 1,
      connections: [{ id: 'c1', name: 'server', host: 'example.com', port: 22, user: 'dev', auth: { type: 'key' } }],
      workspaces: [{ workspaceId: 'w1', connectionId: 'c1', remotePath: '/srv/app' }],
      gitProviders: [{ id: 'g1', host: 'github.com', username: 'tester', token: 'secret' }],
    }
    await saveState(dir, state)
    assert.deepEqual(await loadState(dir), state)
    const info = await stat(stateFilePath(dir))
    assert.equal(info.mode & 0o777, 0o600)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('loadState ignores malformed collection fields', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'drw-state-'))
  try {
    await saveState(dir, { version: 1, connections: 'bad', workspaces: null, gitProviders: 42 })
    assert.deepEqual(await loadState(dir), { version: 1, connections: [], workspaces: [], gitProviders: [] })
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('publicConnection and publicGitProvider never expose secrets', () => {
  const connection = {
    id: 'c1',
    name: 'server',
    host: 'example.com',
    port: 22,
    user: 'dev',
    auth: { type: 'password', secret: 'hunter2' },
    fingerprint: 'SHA256:abc',
  }
  const publicRecord = publicConnection(connection)
  assert.equal(publicRecord.authType, 'password')
  assert.equal(publicRecord.hasSecret, true)
  assert.equal('auth' in publicRecord, false)
  assert.equal('secret' in publicRecord, false)
  assert.equal(publicRecord.rootPath, undefined)
  assert.equal(publicConnection({ ...connection, home: '/home/dev' }).rootPath, '/home/dev')
  assert.equal(publicConnection({ ...connection, home: '/home/dev', rootPath: '/srv/workspaces' }).rootPath, '/srv/workspaces')
  assert.equal(publicConnection({ ...connection, rootPath: '/srv/workspaces' }).rootPathManual, true)
  assert.equal(publicConnection({ ...connection, rootPath: '/srv/workspaces', rootPathManual: false }).rootPathManual, false)

  assert.deepEqual(transportConnection(connection), {
    id: 'c1',
    name: 'server',
    host: 'example.com',
    port: 22,
    user: 'dev',
    auth: { type: 'password', secret: 'hunter2' },
    fingerprint: 'SHA256:abc',
  })

  const provider = { id: 'g1', name: 'GitHub', kind: 'github', host: 'github.com', username: 'tester', token: 'secret' }
  const publicProvider = publicGitProvider(provider)
  assert.equal(publicProvider.hasToken, true)
  assert.equal('token' in publicProvider, false)
})
