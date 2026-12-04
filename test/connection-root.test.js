import assert from 'node:assert/strict'
import { test } from 'node:test'

import { ConnectionService } from '../lib/features/connections.js'

const manager = {
  state: {
    connections: [{
      id: 'c1', name: 'server', host: 'example.com', port: 22, user: 'dev',
      auth: { type: 'agent' }, home: '/home/dev', rootPath: '/srv/workspaces',
    }],
  },
  transport: {},
}

test('remote browsing and mkdir refuse paths outside the connection root', async () => {
  const connections = new ConnectionService({ manager })
  await assert.rejects(() => connections.browse('c1', '/etc'), /outside the connection root/u)
  await assert.rejects(() => connections.mkdir('c1', '/tmp', 'project'), /outside the connection root/u)
  await assert.rejects(() => connections.browse('c1', '/srv/workspaces-other'), /outside the connection root/u)
})
