import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { test } from 'node:test'

import { createCredentialFile, gitCredentialEnv, gitCredentialPayload } from '../lib/transport/credentials.js'

test('createCredentialFile falls back to a writable temporary directory', () => {
  const credential = createCredentialFile([{ host: 'github.com', username: 'tester', token: 'secret' }])
  try {
    const info = statSync(credential.file)
    assert.equal(info.mode & 0o777, 0o600)
    assert.deepEqual(gitCredentialEnv(credential.file).DSH_GIT_CREDENTIAL_FILE, credential.file)
  } finally {
    credential.cleanup()
  }
  assert.throws(() => statSync(credential.file), /ENOENT/u)
})

test('credential payload separates rows with the helper unit separator', () => {
  assert.equal(
    gitCredentialPayload([
      { host: 'github.com', username: 'tester', token: 'secret' },
      { host: 'gitlab.com', username: 'tester', token: 'other' },
    ]),
    'github.com\ttester\tsecret\x1fgitlab.com\ttester\tother',
  )
})
