import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'

async function clientEndpoints() {
  const endpoints = new Set()
  const walk = async dir => {
    for (const name of await readdir(dir)) {
      const path = join(dir, name)
      if ((await readdir(path).catch(() => null)) !== null) {
        await walk(path)
        continue
      }
      if (!/\.(jsx?|mjs)$/u.test(name)) continue
      const text = await readFile(path, 'utf8')
      for (const match of text.matchAll(/\brpc\(\s*['"]([^'"]+)['"]/gu)) endpoints.add(match[1])
    }
  }
  await walk('src/client')
  return endpoints
}

async function dispatchEndpoints() {
  const text = await readFile('lib/api/rpc.js', 'utf8')
  return [...text.matchAll(/\bcase\s+['"]([^'"]+)['"]\s*:/gu)].map(match => match[1])
}

test('RPC dispatch has no duplicate endpoint cases', async () => {
  const endpoints = await dispatchEndpoints()
  const seen = new Set()
  for (const endpoint of endpoints) {
    assert.equal(seen.has(endpoint), false, `duplicate RPC case: ${endpoint}`)
    seen.add(endpoint)
  }
})

test('every client RPC call has a dispatch case', async () => {
  const dispatched = new Set(await dispatchEndpoints())
  const missing = [...await clientEndpoints()].filter(endpoint => !dispatched.has(endpoint))
  assert.deepEqual(missing, [])
})
