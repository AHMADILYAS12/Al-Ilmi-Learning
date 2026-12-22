import assert from 'node:assert/strict'
import test from 'node:test'
import { backupFileName, decryptDump, encryptDump, getBackupKey } from '../src/lib/backupCrypto.js'

const KEY = 'kunci_uji_backup_minimal_16_karakter'

test('enkripsi backup melindungi isi dan tahan terhadap kunci salah', () => {
  const payload = Buffer.from('PGDMP\x01 catatan sensitif siswa')
  const encrypted = encryptDump(payload, KEY)
  assert.ok(!encrypted.includes(Buffer.from('catatan sensitif')))
  assert.ok(encrypted.subarray(0, 10).toString('ascii') === 'ALILMI-BK1')
  assert.deepEqual(decryptDump(encrypted, KEY), payload)
  assert.throws(() => decryptDump(encrypted, 'kunci_lain_minimal_16_karakter'), /unable to authenticate|Gagal|decrypt/i)
})

test('enkripsi mendeteksi perubahan berkas (authenticated encryption)', () => {
  const encrypted = encryptDump(Buffer.from('isi backup asli'), KEY)
  const tampered = Buffer.from(encrypted)
  tampered[tampered.length - 1] ^= 0x01
  assert.throws(() => decryptDump(tampered, KEY), /unable to authenticate|Gagal|decrypt/i)
})

test('getBackupKey menolak kunci kosong atau terlalu pendek', () => {
  assert.throws(() => getBackupKey({}), /BACKUP_ENCRYPTION_KEY/)
  assert.throws(() => getBackupKey({ BACKUP_ENCRYPTION_KEY: 'pendek' }), /BACKUP_ENCRYPTION_KEY/)
  assert.equal(getBackupKey({ BACKUP_ENCRYPTION_KEY: KEY }), KEY)
})

test('nama berkas backup memuat timestamp dan nama database yang aman', () => {
  const name = backupFileName('alilmi_learning', new Date('2026-12-22T16:55:00.000Z'))
  assert.equal(name, '2026-12-22T16-55-00-000Z_alilmi_learning.dump.enc')
  assert.match(backupFileName('db/aneh'), /^[\dT:Z-]+_db_aneh\.dump\.enc$/)
})
