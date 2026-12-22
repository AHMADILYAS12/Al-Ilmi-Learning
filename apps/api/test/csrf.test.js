import assert from 'node:assert/strict'
import test from 'node:test'
import express from 'express'

process.env.TOKEN_SECRET ||= 'secret_uji_csrf_minimal_32_karakter_2026'

const { deriveCsrfToken, verifyCsrfToken } = await import('../src/lib/auth.js')
const { requireCsrfToken } = await import('../src/middleware/csrf.js')

function createApp() {
  const app = express()
  app.use(express.json())
  // Meniru middleware auth: sid diambil dari header Bearer untuk keperluan uji.
  app.use((req, _res, next) => {
    const header = req.get('Authorization') ?? ''
    req.user = header.startsWith('Bearer ') ? { id: 'user-1', sid: header.slice(7) } : null
    next()
  })
  app.use(requireCsrfToken)
  app.get('/api/portal', (_req, res) => res.json({ ok: true }))
  app.post('/api/notes', (_req, res) => res.json({ ok: true }))
  app.post('/api/auth/login', (_req, res) => res.json({ ok: true }))
  app.use((error, _req, res, _next) => res.status(error.status ?? 500).json({ message: error.message }))
  return app
}

const SID = 'sesi_uji_1234567890'
const CSRF = deriveCsrfToken(SID)

test('token CSRF terikat pada sesi dan tahan perbandingan invalid', () => {
  assert.notEqual(deriveCsrfToken(SID), deriveCsrfToken('sesi_lain_0987654321'))
  assert.equal(verifyCsrfToken(SID, CSRF), true)
  assert.equal(verifyCsrfToken(SID, deriveCsrfToken('sesi_lain_0987654321')), false)
  assert.equal(verifyCsrfToken(SID, ''), false)
  assert.equal(verifyCsrfToken(SID, undefined), false)
  assert.equal(verifyCsrfToken(SID, 'token-pendek'), false)
})

test('permintaan perubahan data ditolak tanpa token CSRF atau dengan token tidak valid', async () => {
  const server = createApp().listen(0)
  try {
    const { port } = server.address()
    const url = `http://127.0.0.1:${port}`

    const withoutToken = await fetch(`${url}/api/notes`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${SID}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '<script>alert(1)</script>' }),
    })
    assert.equal(withoutToken.status, 403)
    assert.match((await withoutToken.json()).message, /Token CSRF/)

    const wrongToken = await fetch(`${url}/api/notes`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${SID}`, 'X-CSRF-Token': deriveCsrfToken('sesi_lain_0987654321') },
      body: JSON.stringify({ text: 'catatan' }),
    })
    assert.equal(wrongToken.status, 403)

    const unauthenticated = await fetch(`${url}/api/notes`, {
      method: 'POST',
      headers: { 'X-CSRF-Token': CSRF },
      body: JSON.stringify({ text: 'catatan' }),
    })
    assert.equal(unauthenticated.status, 401)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})

test('permintaan dengan token CSRF sah, GET, dan bootstrap login diizinkan', async () => {
  const server = createApp().listen(0)
  try {
    const { port } = server.address()
    const url = `http://127.0.0.1:${port}`

    const valid = await fetch(`${url}/api/notes`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${SID}`, 'X-CSRF-Token': CSRF, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'catatan belajar' }),
    })
    assert.equal(valid.status, 200)
    assert.deepEqual(await valid.json(), { ok: true })

    const safe = await fetch(`${url}/api/portal`, { headers: { Authorization: `Bearer ${SID}` } })
    assert.equal(safe.status, 200)

    const bootstrap = await fetch(`${url}/api/auth/login`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${SID}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'uji@alilmi.test', password: 'rahasia123' }),
    })
    assert.equal(bootstrap.status, 200)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
