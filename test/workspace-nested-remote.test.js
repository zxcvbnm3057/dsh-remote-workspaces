import assert from 'node:assert/strict'
import { test } from 'node:test'

import { WorkspaceService } from '../lib/features/workspaces.js'

function fixture(nestedConnectionId) {
  const calls = []
  const target = { workspaceId: 'outer', connectionId: 'c1', remotePath: '/srv/outer', title: 'Outer', docker: null }
  const connection = {
    id: 'c1', name: 'server', host: 'example.com', port: 22, user: 'dev',
    auth: { type: 'agent' }, home: '/home/dev', rootPath: '/srv',
  }
  const manager = {
    state: { connections: [connection], workspaces: [target] },
    sessions: { deleteMany: async () => ({ deleted: 0, errors: [] }) },
    transport: {
      run: async () => ({ code: 0, stdout: Buffer.from('ABSENT\n'), stderr: Buffer.alloc(0) }),
    },
    connection: id => { if (id !== 'c1') throw new Error('unknown connection'); return connection },
    registry: {
      findRemote: path => path === '/srv/outer/inner'
        ? { record: { workspaceId: 'inner', connectionId: nestedConnectionId, remotePath: '/srv/outer/inner' } }
        : undefined,
    },
    mutate: async () => {},
    logger: {},
    ctx: {
      workspaceRegistry: {
        get: id => id === 'outer' ? { id: 'outer', path: '/srv/outer', sessionIds: [] } : undefined,
        list: () => [
          { id: 'outer', path: '/srv/outer', title: 'Outer', sessionIds: [] },
          { id: 'inner', path: '/srv/outer/inner', title: 'Inner', sessionIds: [] },
        ],
        delete: async id => { calls.push(id) },
      },
    },
  }
  return { service: new WorkspaceService({ manager }), calls }
}

test('remote file deletion blocks a nested workspace on the same SSH connection', async () => {
  const { service, calls } = fixture('c1')
  await assert.rejects(() => service.remove('outer', { deleteDirectory: true }), /nested workspace/u)
  assert.deepEqual(calls, [])
})

test('remote file deletion ignores the same path on another SSH connection', async () => {
  const { service, calls } = fixture('c2')
  const result = await service.remove('outer', { deleteDirectory: true })
  assert.equal(result.directoryDeleted, false)
  assert.deepEqual(calls, ['outer'])
})
