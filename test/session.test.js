import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { SessionService, isNfsSillyName } from '../lib/features/sessions.js'

test('SessionService.delete stops work, detaches accounting, and removes local files', async () => {
  const base = await mkdtemp(join(tmpdir(), 'drw-session-delete-'))
  try {
    const root = join(base, 'sessions')
    const sessionDir = join(root, 'project--x--', 'session-1')
    const log = join(sessionDir, 'session.v4.jsonl.zstd')
    await mkdir(sessionDir, { recursive: true })
    await writeFile(log, 'log')
    const calls = []
    const workspace = {
      sessionIds: ['session-1'],
      detachSession: async id => { calls.push(['detach', id]) },
    }
    const persistence = {
      config: { root },
      stat: async () => ({ location: { kind: 'jsonl', path: log } }),
    }
    const manager = {
      logger: { warn() {} },
      ctx: {
        workspaceRegistry: {
          list: () => [workspace],
          unpinSession: async id => { calls.push(['unpin', id]) },
          unarchiveSession: async id => { calls.push(['unarchive', id]) },
        },
        get: name => name === 'sessionPersistence' ? persistence : undefined,
        parallel: async (name, request) => { calls.push([name, request.sessionId]) },
      },
    }
    const sessions = new SessionService({ manager })
    assert.deepEqual(await sessions.delete('session-1'), { deleted: true, filesDeleted: true })
    assert.deepEqual(calls, [
      ['workspace/session-stop', 'session-1'],
      ['unpin', 'session-1'],
      ['unarchive', 'session-1'],
      ['detach', 'session-1'],
    ])
    await assert.rejects(() => stat(sessionDir), /ENOENT/u)
    await stat(root)
  } finally {
    await rm(base, { recursive: true, force: true })
  }
})

test('SessionService.deleteMany collects per-session failures', async () => {
  const sessions = new SessionService({ manager: { logger: {}, ctx: {} } })
  sessions.delete = async id => {
    if (id === 'bad') throw new Error('missing')
    return { deleted: true }
  }
  assert.deepEqual(await sessions.deleteMany(['ok', 'bad']), {
    deleted: 1,
    errors: [{ sessionId: 'bad', message: 'missing' }],
  })
})


test('NFS silly-rename placeholders are recognized as unlinked artifacts', () => {
  assert.equal(isNfsSillyName('.nfs0000000000018cc70000034c'), true)
  assert.equal(isNfsSillyName('session.v4.jsonl.zstd'), false)
  assert.equal(isNfsSillyName('.nfs'), true)
})
