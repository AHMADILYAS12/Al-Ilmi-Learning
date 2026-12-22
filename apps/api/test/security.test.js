import assert from 'node:assert/strict'
import test from 'node:test'
import express from 'express'
import { cleanDate, cleanField } from '../src/lib/format.js'
import { securityHeaders } from '../src/middleware/security.js'

// Payload uji tidak berbahaya: hanya berupa teks markup yang memicu alert(1) bila dieksekusi.
const HARMLESS_PAYLOADS = [
  '<img src=x onerror=alert(1)>',
  '<script>alert("xss")</script>',
  '"><svg onload=alert(1)>',
  '<iframe src="javascript:alert(1)"></iframe>',
]

test('cleanField menerima payload teks uji apa adanya tanpa menghapus markup', () => {
  for (const payload of HARMLESS_PAYLOADS) {
    assert.equal(cleanField(`  ${payload}  `, 2000, 'Pesan'), payload)
  }
})

test('cleanField menolak isian kosong, karakter kontrol, dan melebihi batas panjang', () => {
  assert.throws(() => cleanField('   ', 100, 'Pesan'), /wajib diisi/)
  assert.throws(() => cleanField('abc\u0000def', 100, 'Pesan'), /karakter tidak diizinkan/)
  assert.throws(() => cleanField('a'.repeat(101), 100, 'Pesan'), /maksimal 100 karakter/)
  assert.equal(cleanField('Catatan\nbaris dua', 100, 'Catatan'), 'Catatan\nbaris dua')
})

test('cleanDate hanya menerima tanggal kalender yang valid', () => {
  assert.equal(cleanDate('2026-12-22', 'Tanggal'), '2026-12-22')
  for (const invalid of ['2026-02-31', '22-12-2026', '<script>alert(1)</script>', '']) {
    assert.throws(() => cleanDate(invalid, 'Tanggal'), /tidak valid/)
  }
})

test('respons API membawa header keamanan dan menyampaikan payload sebagai JSON', async () => {
  const app = express()
  app.use(securityHeaders)
  app.use(express.json())
  app.post('/echo', (req, res, next) => {
    try {
      res.json({ body: cleanField(req.body?.message, 2000, 'Pesan') })
    } catch (error) {
      next(error)
    }
  })
  app.use((error, _req, res, _next) => {
    res.status(error.status ?? 500).json({ message: error.message })
  })

  const server = app.listen(0)
  try {
    const { port } = server.address()
    for (const payload of HARMLESS_PAYLOADS) {
      const response = await fetch(`http://127.0.0.1:${port}/echo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: payload }),
      })
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-security-policy') ?? '', /default-src 'none'/)
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
      assert.equal(response.headers.get('x-frame-options'), 'DENY')
      assert.equal(response.headers.get('referrer-policy'), 'no-referrer')
      assert.equal(response.headers.get('content-type'), 'application/json; charset=utf-8')
      const data = await response.json()
      assert.equal(data.body, payload)
    }

    const tooLong = await fetch(`http://127.0.0.1:${port}/echo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'a'.repeat(2001) }),
    })
    assert.equal(tooLong.status, 400)
    assert.match((await tooLong.json()).message, /maksimal 2000 karakter/)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
