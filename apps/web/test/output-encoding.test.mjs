import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// Payload uji tidak berbahaya yang sama seperti pada pengujian API.
const HARMLESS_PAYLOADS = [
  '<img src=x onerror=alert(1)>',
  '<script>alert("xss")</script>',
  '"><svg onload=alert(1)>',
  '<iframe src="javascript:alert(1)"></iframe>',
]

test('React melakukan output encoding pada teks pesan, catatan, dan pengumuman', () => {
  for (const payload of HARMLESS_PAYLOADS) {
    // Meniru render {msg.body}, {note.text}, dan {notice.message} pada JSX.
    const html = renderToStaticMarkup(createElement('p', { className: 'whitespace-pre-wrap text-sm' }, payload))
    // Hanya satu pasang tag <p> yang boleh menjadi markup; seluruh isi harus berupa teks ter-escape.
    assert.equal((html.match(/</g) ?? []).length, 2, 'tidak boleh ada tag tambahan dari payload')
    assert.match(html, /^<p[^>]*>/)
    assert.ok(html.endsWith('</p>'))
    assert.ok(html.includes('&lt;') && html.includes('&gt;'), 'karakter < dan > harus di-escape')
    assert.ok(!html.includes('<img') && !html.includes('<script') && !html.includes('<svg') && !html.includes('<iframe'))
  }
})

test('React melakukan output encoding pada nilai formulir', () => {
  for (const payload of HARMLESS_PAYLOADS) {
    const html = renderToStaticMarkup(createElement('textarea', { defaultValue: payload }))
    assert.equal((html.match(/<textarea/g) ?? []).length, 1, 'tidak boleh ada tag tambahan dari payload')
    assert.equal((html.match(/</g) ?? []).length, 2, 'hanya tag pembuka dan penutup textarea')
    assert.ok(html.includes('&lt;') && html.includes('&gt;'))
  }
})
