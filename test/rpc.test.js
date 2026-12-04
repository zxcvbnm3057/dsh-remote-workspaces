import assert from 'node:assert/strict'
import { test } from 'node:test'

import { dispatch, registerRpcRoute } from '../lib/api/rpc.js'

function recorder() {
  const calls = []
  return {
    calls,
    service(name) {
      return new Proxy({}, {
        get(_target, method) {
          return (...args) => {
            calls.push({ service: name, method, args })
            return { service: name, method, args }
          }
        },
      })
    },
  }
}

function fakeManager() {
  const rec = recorder()
  return {
    calls: rec.calls,
    descriptors: () => ({ descriptors: true }),
    connections: rec.service('connections'),
    workspaces: rec.service('workspaces'),
    files: rec.service('files'),
    search: rec.service('search'),
    git: rec.service('git'),
    sessions: rec.service('sessions'),
    conversion: rec.service('conversion'),
    selftest: rec.service('selftest'),
  }
}

test('workspace.create and workspace.entry.create stay distinct', async () => {
  const manager = fakeManager()
  await dispatch(manager, 'workspace.create', { connectionId: 'c', remotePath: '/srv/app' })
  await dispatch(manager, 'workspace.entry.create', { path: '/srv/app/new.txt', type: 'file' })
  assert.deepEqual(manager.calls.map(call => [call.service, call.method]), [
    ['workspaces', 'create'],
    ['files', 'createEntry'],
  ])
})

test('dispatch routes chat, git, file, and conversion endpoints to their services', async () => {
  const manager = fakeManager()
  const routes = [
    ['git.info', { path: '/srv/app' }, 'git', 'info'],
    ['git.intercept', {}, 'git', 'interception'],
    ['git.intercept', { enabled: true }, 'git', 'setInterception'],
    ['workspace.readFile', { path: '/srv/app/a.txt' }, 'files', 'read'],
    ['workspace.writeFile', { path: '/srv/app/a.txt', text: 'x', version: 1 }, 'files', 'write'],
    ['workspace.search', { path: '/srv/app', query: 'x' }, 'search', 'search'],
    ['workspace.replace', { path: '/srv/app', query: 'x', replacement: 'y' }, 'search', 'replace'],
    ['workspace.convert', { sourceWorkspaceId: 'w1' }, 'conversion', 'convert'],
    ['workspace.selftest', { workspaceId: 'w1' }, 'selftest', 'run'],
    ['session.describe', { sessionId: 's1' }, 'sessions', 'describe'],
    ['session.delete', { sessionId: 's1' }, 'sessions', 'delete'],
    ['containers', { connectionId: 'c1' }, 'workspaces', 'containers'],
  ]
  for (const [endpoint, payload, service, method] of routes) {
    await dispatch(manager, endpoint, payload)
    const call = manager.calls.at(-1)
    assert.equal(call.service, service, endpoint)
    assert.equal(call.method, method, endpoint)
  }
})

test('workspace removal forwards its destructive options', async () => {
  const manager = fakeManager()
  await dispatch(manager, 'workspace.remove', {
    workspaceId: 'w1',
    removeContainer: true,
    deleteSessions: true,
    deleteDirectory: true,
  })
  assert.deepEqual(manager.calls.at(-1).args, ['w1', {
    removeContainer: true,
    deleteSessions: true,
    deleteDirectory: true,
  }])
})

test('unknown endpoints fail with the RPC error code', async () => {
  await assert.rejects(
    () => dispatch(fakeManager(), 'workspace.nope', {}),
    error => error.code === 'REMOTE_UNKNOWN_ENDPOINT' && /unknown endpoint/u.test(error.message),
  )
})


test('same-origin file route reads through the file service', async () => {
  const routes = []
  const ctx = { connection: { fetch: { register: spec => { routes.push(spec); return () => {} } } } }
  const reads = []
  const manager = {
    files: {
      readBytes: async (path, signal) => { reads.push([path, signal]); return Buffer.from('hello') },
    },
  }
  registerRpcRoute(ctx, manager)
  const route = routes.find(entry => entry.path === '/api/dsh-remote-workspaces/file')
  const response = await route.fetch({
    url: 'http://localhost/api/dsh-remote-workspaces/file?path=%2Fsrv%2Fhello.txt',
    method: 'GET',
    signal: undefined,
  })
  assert.equal(await response.text(), 'hello')
  assert.deepEqual(reads, [['/srv/hello.txt', undefined]])
})
