import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { WorkspaceService } from '../lib/features/workspaces.js'

function serviceFor(workspace, calls) {
  const manager = {
    state: { workspaces: [] },
    sessions: { deleteMany: async ids => { calls.push(['sessions', ids]); return { deleted: ids.length, errors: [] } } },
    logger: {},
    ctx: {
      workspaceRegistry: {
        get: id => id === workspace.id ? workspace : undefined,
        list: () => [workspace],
        delete: async id => { calls.push(['delete', id]) },
      },
    },
  }
  return new WorkspaceService({ manager })
}

test('local workspace delete removes files only when opted in', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'drw-local-delete-'))
  const calls = []
  const workspace = { id: 'w1', path: dir, sessionIds: ['s1'] }
  try {
    const service = serviceFor(workspace, calls)
    await service.remove('w1', { deleteDirectory: false, deleteSessions: false })
    await stat(dir)
    assert.deepEqual(calls, [['delete', 'w1']])
  } finally {
    await rm(dir, { recursive: true, force: true })
  }

  const second = await mkdtemp(join(tmpdir(), 'drw-local-delete-'))
  const secondCalls = []
  const secondWorkspace = { id: 'w2', path: second, sessionIds: ['s2'] }
  try {
    const service = serviceFor(secondWorkspace, secondCalls)
    await service.remove('w2', { deleteDirectory: true, deleteSessions: true })
    await assert.rejects(() => stat(second), /ENOENT/u)
    assert.deepEqual(secondCalls, [['sessions', ['s2']], ['delete', 'w2']])
  } finally {
    await rm(second, { recursive: true, force: true })
  }
})


test('local workspace file deletion is blocked by a nested tracked workspace', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'drw-local-nested-'))
  const nested = join(dir, 'nested')
  await mkdir(nested)
  const calls = []
  const workspace = { id: 'outer', path: dir, sessionIds: [] }
  const manager = {
    state: { workspaces: [] },
    sessions: { deleteMany: async () => ({ deleted: 0, errors: [] }) },
    logger: {},
    ctx: {
      workspaceRegistry: {
        get: id => id === workspace.id ? workspace : undefined,
        list: () => [workspace, { id: 'inner', path: nested, title: 'Nested', sessionIds: [] }],
        delete: async id => { calls.push(id) },
      },
    },
  }
  try {
    const service = new WorkspaceService({ manager })
    await assert.rejects(
      () => service.remove('outer', { deleteDirectory: true }),
      /nested workspace/u,
    )
    await stat(nested)
    assert.deepEqual(calls, [])
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
