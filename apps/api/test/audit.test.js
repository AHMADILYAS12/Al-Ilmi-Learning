import assert from 'node:assert/strict'
import test from 'node:test'
import express from 'express'
import { actorFromIdentifier, actorFromUser, recordAudit, sanitizeDetail } from '../src/services/auditLog.js'
import { createAuditMiddleware, createAuthAuditMiddleware, describeRequest } from '../src/middleware/audit.js'

const SECRET = 'rahasia_uji_jangan_tercatat_1234567890'
const TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJzaWQiOiJ1amkifQ.signature_uji_panjang'

test('sanitizeDetail menghapus password, token, credential, dan header Bearer', () => {
  const raw = `password=${SECRET} token=${TOKEN} Authorization: Bearer ${TOKEN} credential="${SECRET}" catatan biasa`
  const clean = sanitizeDetail(raw)
  assert.ok(!clean.includes(SECRET))
  assert.ok(!clean.includes(TOKEN))
  assert.ok(!clean.includes('signature_uji_panjang'))
  assert.ok(clean.includes('[REDACTED]'))
  assert.ok(clean.includes('catatan biasa'))
})

test('actorFromIdentifier hanya memakai email/username, bukan kata sandi', () => {
  const byEmail = actorFromIdentifier('UJI@AlIlmi.Test')
  assert.equal(byEmail.actorEmail ?? byEmail.email, 'uji@alilmi.test')
  assert.equal(byEmail.role, 'Pengunjung')
  const byUsername = actorFromIdentifier('guru_uji')
  assert.equal(byUsername.name, 'guru_uji')
  assert.equal(byUsername.email, null)
})

test('describeRequest mencatat aksi, identitas, status, dan waktu tanpa isi formulir', () => {
  const req = {
    method: 'POST',
    path: '/api/notes',
    user: { id: 'u-admin-123456', name: 'Admin Uji', email: 'admin@alilmi.test', role: 'admin' },
  }
  const entry = describeRequest(req, 201)
  assert.equal(entry.action, 'Tulis catatan belajar')
  assert.equal(entry.targetType, 'notes')
  assert.equal(entry.status, 'Berhasil')
  assert.equal(entry.actor.role, 'admin')
  assert.equal(entry.actor.email, 'admin@alilmi.test')
  assert.equal(entry.detail, 'HTTP 201 • POST /api/notes')
  assert.equal(describeRequest(req, 403).status, 'Gagal')
  assert.equal(
    describeRequest({ method: 'POST', path: '/api/auth/change-password', user: req.user }, 400).action,
    'Ubah kata sandi',
  )
})

test('recordAudit menyimpan identitas dan detail yang sudah disanitasi ke audit_logs', async () => {
  let queryText = ''
  let params = []
  const stubClient = {
    query: async (sql, values) => {
      queryText = sql
      params = values
      return { rows: [] }
    },
  }
  await recordAudit(
    {
      actor: actorFromUser({ id: 'u1', name: 'Tutor Uji', email: 'tutor@alilmi.test', role: 'tutor' }),
      action: 'Tulis catatan belajar',
      targetType: 'notes',
      status: 'Berhasil',
      detail: `password=${SECRET} Bearer ${TOKEN}`,
    },
    stubClient,
  )
  assert.match(queryText, /INSERT INTO audit_logs/)
  assert.match(queryText, /occurred_at TIMESTAMPTZ|VALUES/)
  assert.ok(!queryText.toLowerCase().includes('password_hash'))
  assert.ok(params.includes('tutor@alilmi.test'))
  assert.ok(params.includes('tutor'))
  assert.ok(!params.some((v) => typeof v === 'string' && v.includes(SECRET)))
  assert.ok(!params.some((v) => typeof v === 'string' && v.includes(TOKEN)))
  assert.ok(params.some((v) => typeof v === 'string' && v.includes('[REDACTED]')))
})

test('middleware mencatat login gagal/berhasil dan perubahan data tanpa rahasia', async () => {
  const entries = []
  const record = async (entry) => {
    entries.push(entry)
  }
  const app = express()
  app.use(express.json())
  app.use((req, _res, next) => {
    const header = req.get('Authorization') ?? ''
    req.user = header.startsWith('Bearer ')
      ? { id: 'u-admin-123456', name: 'Admin Uji', email: 'admin@alilmi.test', role: 'admin' }
      : null
    next()
  })
  app.use(createAuditMiddleware(record))
  app.use(createAuthAuditMiddleware(record))
  app.post('/api/notes', (_req, res) => res.status(201).json({ ok: true }))
  app.post('/api/auth/login', (req, res) => {
    if (req.body?.password === 'benar') {
      res.locals.auditActor = actorFromUser({ id: 'u-siswa-123456', name: 'Siswa Uji', email: 'uji@alilmi.test', role: 'siswa' })
      return res.json({ ok: true })
    }
    res.status(401).json({ message: 'Kata sandi salah.' })
  })
  app.get('/api/portal', (_req, res) => res.json({ ok: true }))

  const server = app.listen(0)
  try {
    const { port } = server.address()
    const url = `http://127.0.0.1:${port}`

    await fetch(`${url}/api/notes`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'catatan', password: SECRET, token: TOKEN }),
    })
    assert.equal(entries.length, 1)
    assert.equal(entries[0].action, 'Tulis catatan belajar')
    assert.equal(entries[0].actor.role, 'admin')
    assert.equal(entries[0].status, 'Berhasil')
    assert.ok(!JSON.stringify(entries[0]).includes(SECRET))
    assert.ok(!JSON.stringify(entries[0]).includes(TOKEN))

    await fetch(`${url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'uji@alilmi.test', password: SECRET }),
    })
    assert.equal(entries.length, 2)
    assert.equal(entries[1].action, 'Login')
    assert.equal(entries[1].status, 'Gagal')
    assert.equal(entries[1].actor.email, 'uji@alilmi.test')
    assert.ok(!JSON.stringify(entries[1]).includes(SECRET))

    await fetch(`${url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'uji@alilmi.test', password: 'benar' }),
    })
    assert.equal(entries.length, 3)
    assert.equal(entries[2].status, 'Berhasil')
    assert.equal(entries[2].actor.role, 'siswa')
    assert.equal(entries[2].actor.id, 'u-siswa-123456')

    await fetch(`${url}/api/portal`, { headers: { Authorization: `Bearer ${TOKEN}` } })
    assert.equal(entries.length, 3, 'permintaan GET tidak perlu dicatat sebagai perubahan data')
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})

test('audit memakai snapshot path sebelum router mengubah req.path saat handler async', async () => {
  const entries = []
  const app = express()
  app.use((req, _res, next) => {
    req.user = { id: 'u-admin-123456', name: 'Admin Uji', email: 'admin@alilmi.test', role: 'admin' }
    next()
  })
  app.use(createAuditMiddleware(async (entry) => { entries.push(entry) }))
  const router = express.Router()
  router.post('/notes', async (_req, res) => {
    await new Promise((resolve) => setImmediate(resolve))
    res.status(201).json({ ok: true })
  })
  app.use('/api', router)

  const server = app.listen(0)
  try {
    const { port } = server.address()
    const response = await fetch(`http://127.0.0.1:${port}/api/notes`, { method: 'POST' })
    assert.equal(response.status, 201)
    assert.equal(entries.length, 1)
    assert.equal(entries[0].action, 'Tulis catatan belajar')
    assert.equal(entries[0].detail, 'HTTP 201 • POST /api/notes')
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
