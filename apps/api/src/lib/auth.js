import crypto from 'node:crypto'

const TOKEN_SECRET = process.env.TOKEN_SECRET
if (!TOKEN_SECRET || TOKEN_SECRET.length < 32) {
  throw new Error('TOKEN_SECRET wajib diisi dan minimal 32 karakter.')
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `scrypt:${salt}:${hash}`
}

export function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false
  const [scheme, salt, hash] = stored.split(':')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex')
  const a = Buffer.from(hash, 'hex')
  const b = Buffer.from(candidate, 'hex')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

const ID_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
export function newId(size = 12) {
  const bytes = crypto.randomBytes(size)
  let out = ''
  for (let i = 0; i < size; i += 1) out += ID_CHARS[bytes[i] % ID_CHARS.length]
  return out
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function signToken(payload, sid = newId(16)) {
  const data = Buffer.from(JSON.stringify({ ...payload, sid, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString('base64url')
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url')
  return `${data}.${sig}`
}

export function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null
  const [data, sig] = token.split('.')
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'))
    if (!payload.exp || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

/** Token CSRF diturunkan dari sid sesi aktif memakai kunci server, sehingga
 *  tidak dapat ditebak lintas sesi dan tidak memerlukan kolom database baru. */
export function deriveCsrfToken(sid) {
  if (typeof sid !== 'string' || !sid) throw new Error('Sesi tidak valid.')
  return crypto.createHmac('sha256', TOKEN_SECRET).update(`csrf:${sid}`).digest('base64url')
}

export function verifyCsrfToken(sid, candidate) {
  if (typeof sid !== 'string' || !sid || typeof candidate !== 'string' || !candidate) return false
  const expected = deriveCsrfToken(sid)
  const a = Buffer.from(candidate)
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function publicUser(row) {
  return { id: row.id, name: row.full_name, email: row.email, username: row.username, role: row.role }
}
