import assert from 'node:assert/strict'
import test from 'node:test'

const store = new Map()
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
}

let capturedHeaders = {}
globalThis.fetch = async (_url, init) => {
  capturedHeaders = init?.headers ?? {}
  return { status: 200, ok: true, json: async () => ({ ok: true }) }
}

const { clearAuth, getCsrfToken, request, setAuth } = await import('../src/Services/client.ts')

test('setAuth menyimpan token CSRF dan request menyertakan header X-CSRF-Token', async () => {
  setAuth({ token: 'bearer-uji', csrfToken: 'csrf-uji', user: { name: 'Uji', email: 'uji@alilmi.test', username: 'uji', role: 'siswa' } })
  assert.equal(getCsrfToken(), 'csrf-uji')

  await request('/notes', { method: 'POST', body: JSON.stringify({ text: 'catatan' }) })
  assert.equal(capturedHeaders.Authorization, 'Bearer bearer-uji')
  assert.equal(capturedHeaders['X-CSRF-Token'], 'csrf-uji')

  clearAuth()
  assert.equal(getCsrfToken(), null)
  await request('/notes', { method: 'POST', body: JSON.stringify({ text: 'catatan' }) })
  assert.equal(capturedHeaders['X-CSRF-Token'], undefined)
  assert.equal(capturedHeaders.Authorization, undefined)
})
