import assert from 'node:assert/strict'
import { test } from 'node:test'

import { WorkspaceService } from '../lib/features/workspaces.js'

const connection = {
  id: 'c1', name: 'server', host: 'example.com', port: 22, user: 'dev',
  auth: { type: 'agent' }, home: '/home/dev', rootPath: '/srv/workspaces',
}

function managerWithRun(run) {
  const state = { connections: [connection], workspaces: [] }
  return {
    state,
    transport: { run, ensureRipgrep: async () => true },
    connection: id => {
      if (id !== connection.id) throw new Error('unknown connection')
      return connection
    },
    registry: {},
    mutate: async () => {},
    logger: {},
    ctx: {
      get: name => name === 'workspaceRegistry'
        ? { createCanonical: async () => { throw new Error('registry must not be reached') } }
        : undefined,
    },
  }
}

test('remote creation refuses a target outside the connection root', async () => {
  const service = new WorkspaceService({ manager: managerWithRun(async () => { throw new Error('transport must not be reached') }) })
  await assert.rejects(
    () => service.create({ connectionId: 'c1', remotePath: '/etc/project' }),
    /under the connection root/u,
  )
})

test('remote creation refuses a non-empty target directory', async () => {
  const service = new WorkspaceService({
    manager: managerWithRun(async (connection, script) => {
      if (script.includes('stat ')) return { code: 0, stdout: Buffer.from('41ed\t0\t0\tThu Jan 1 00:00:00 2026\n'), stderr: Buffer.alloc(0) }
      if (script.includes('find ')) return { code: 0, stdout: Buffer.from(['child', 'd', 'd', '0', '0', ''].join('\0')), stderr: Buffer.alloc(0) }
      throw new Error(`unexpected remote command: ${script}`)
    }),
  })
  await assert.rejects(
    () => service.create({ connectionId: 'c1', remotePath: '/srv/workspaces/project' }),
    /not empty/u,
  )
})
