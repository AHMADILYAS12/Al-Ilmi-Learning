import crypto from 'node:crypto'

const MAGIC = Buffer.from('ALILMI-BK1', 'ascii')
const SALT_BYTES = 16
const IV_BYTES = 12
const TAG_BYTES = 16

/** Kunci enkripsi backup wajib disetel terpisah dan tidak boleh ikut ke repositori. */
export function getBackupKey(env = process.env) {
  const key = env.BACKUP_ENCRYPTION_KEY
  if (typeof key !== 'string' || key.length < 16) {
    throw new Error('BACKUP_ENCRYPTION_KEY wajib diisi minimal 16 karakter untuk mengenkripsi backup.')
  }
  return key
}

function deriveKey(key, salt) {
  return crypto.scryptSync(key, salt, 32, { N: 16384, r: 8, p: 1 })
}

/** Menghasilkan berkas terenkripsi: MAGIC | salt | iv | tag | ciphertext (AES-256-GCM). */
export function encryptDump(plaintext, key) {
  if (!Buffer.isBuffer(plaintext)) throw new Error('Isi backup harus berupa Buffer.')
  const salt = crypto.randomBytes(SALT_BYTES)
  const iv = crypto.randomBytes(IV_BYTES)
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(key, salt), iv)
  cipher.setAAD(MAGIC)
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([MAGIC, salt, iv, tag, ciphertext])
}

export function decryptDump(payload, key) {
  if (!Buffer.isBuffer(payload)) throw new Error('Berkas backup harus berupa Buffer.')
  const headerSize = MAGIC.length + SALT_BYTES + IV_BYTES + TAG_BYTES
  if (payload.length < headerSize || !payload.subarray(0, MAGIC.length).equals(MAGIC)) {
    throw new Error('Format berkas backup tidak dikenali.')
  }
  let offset = MAGIC.length
  const salt = payload.subarray(offset, offset + SALT_BYTES)
  offset += SALT_BYTES
  const iv = payload.subarray(offset, offset + IV_BYTES)
  offset += IV_BYTES
  const tag = payload.subarray(offset, offset + TAG_BYTES)
  offset += TAG_BYTES
  const ciphertext = payload.subarray(offset)

  const decipher = crypto.createDecipheriv('aes-256-gcm', deriveKey(key, salt), iv)
  decipher.setAAD(MAGIC)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(ciphertext), decipher.final()])
}

export function backupFileName(database, date = new Date()) {
  const stamp = date.toISOString().replace(/[:.]/g, '-')
  const safeDb = String(database).replace(/[^a-zA-Z0-9_-]/g, '_')
  return `${stamp}_${safeDb}.dump.enc`
}
