import crypto from 'node:crypto'
import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanField, cleanText, cleanUsername, isEmail, isUsername } from '../lib/format.js'
import { deriveCsrfToken, hashPassword, newId, publicUser, verifyPassword } from '../lib/auth.js'
import { requireAuth } from '../middleware/auth.js'
import { createSession } from '../services/sessionService.js'
import { actorFromUser } from '../services/auditLog.js'
import { assertLoginAllowed, clearLoginAttempts, normalizeIdentifier, recordFailedLogin } from '../services/loginGuard.js'

export const authRouter = Router()

async function verifyGoogleCredential(credential) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  if (!clientId) {
    const error = new Error('Login Google belum dikonfigurasi.')
    error.status = 503
    throw error
  }
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`)
  if (!response.ok) {
    const error = new Error('Token Google tidak valid.')
    error.status = 401
    throw error
  }
  const payload = await response.json()
  const email = cleanText(payload.email).toLowerCase()
  const emailVerified = payload.email_verified === true || payload.email_verified === 'true'
  const audOk = payload.aud === clientId
  const issOk = payload.iss === 'accounts.google.com' || payload.iss === 'https://accounts.google.com'
  const expOk = Number(payload.exp) > Math.floor(Date.now() / 1000)
  if (!audOk || !issOk || !expOk || !emailVerified || !isEmail(email)) {
    const error = new Error('Token Google tidak valid.')
    error.status = 401
    throw error
  }
  return { email, name: cleanText(payload.name) || email.split('@')[0] }
}

async function uniqueUsername(client, source) {
  const cleaned = cleanUsername(source).replace(/[^a-z0-9_.-]/g, '') || 'siswa'
  const base = cleaned.length < 3 ? `siswa${cleaned}` : cleaned
  for (let n = 1; n < 1000; n += 1) {
    const suffix = n === 1 ? '' : `_${n}`
    const candidate = `${base.slice(0, 30 - suffix.length)}${suffix}`
    const { rowCount } = await client.query('SELECT 1 FROM user_usernames WHERE lower(username) = $1', [candidate])
    if (!rowCount) return candidate
  }
  const error = new Error('Username tidak tersedia.')
  error.status = 409
  throw error
}

authRouter.post('/auth/register', asyncHandler(async (req, res) => {
  const name = cleanField(req.body?.name, 150, 'Nama lengkap')
  const email = cleanText(req.body?.email).toLowerCase()
  const username = cleanUsername(req.body?.username)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!isEmail(email) || !isUsername(username) || password.length < 8) {
    return res.status(400).json({ message: 'Nama, email, username, dan kata sandi minimal 8 karakter wajib diisi.' })
  }
  const existing = await pool.query(
    `SELECT u.id FROM users u LEFT JOIN user_usernames un ON un.user_id = u.id
     WHERE lower(u.email) = $1 OR lower(un.username) = $2`,
    [email, username],
  )
  if (existing.rowCount) return res.status(409).json({ message: 'Email atau username sudah terdaftar.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const user = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'siswa')
       RETURNING id, full_name, email, role`,
      [newId(), name, email, hashPassword(password)],
    )
    await client.query('INSERT INTO user_usernames (username, user_id) VALUES ($1,$2)', [username, user.rows[0].id])
    await client.query(
      `INSERT INTO students (id, user_id, full_name, email, level) VALUES ($1,$2,$3,$4,'Belum dipilih')
       ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id, full_name = EXCLUDED.full_name`,
      [newId(), user.rows[0].id, name, email],
    )
    const session = publicUser({ ...user.rows[0], username })
    res.locals.auditActor = actorFromUser(session)
    const credentials = await createSession(user.rows[0].id, session, client)
    await client.query('COMMIT')
    res.status(201).json({ ...credentials, user: session })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

authRouter.post('/auth/login', asyncHandler(async (req, res) => {
  const identifier = normalizeIdentifier(req.body?.identifier ?? req.body?.email ?? req.body?.username)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!identifier || (!isEmail(identifier) && !isUsername(identifier))) {
    return res.status(400).json({ message: 'Email atau username tidak valid.' })
  }
  if (!password) return res.status(400).json({ message: 'Kata sandi wajib diisi.' })
  await assertLoginAllowed(identifier)

  const { rows } = await pool.query(
    `SELECT u.id, u.full_name, u.email, un.username, u.role, u.password_hash
     FROM users u LEFT JOIN user_usernames un ON un.user_id = u.id
     WHERE lower(u.email) = $1 OR lower(un.username) = $1`,
    [identifier],
  )
  const user = rows[0]
  if (!user || !verifyPassword(password, user.password_hash)) {
    await recordFailedLogin(identifier)
    return res.status(401).json({ message: 'Email, username, atau kata sandi tidak sesuai.' })
  }
  await clearLoginAttempts(identifier)
  const session = publicUser(user)
  res.locals.auditActor = actorFromUser(session)
  const credentials = await createSession(user.id, session)
  res.json({ ...credentials, user: session })
}))

authRouter.post('/auth/google', asyncHandler(async (req, res) => {
  const credential = typeof req.body?.credential === 'string' ? req.body.credential : ''
  if (!credential) return res.status(400).json({ message: 'Kredensial Google tidak ditemukan.' })
  const google = await verifyGoogleCredential(credential)

  const existing = await pool.query(
    `SELECT u.id, u.full_name, u.email, un.username, u.role
     FROM users u LEFT JOIN user_usernames un ON un.user_id = u.id
     WHERE lower(u.email) = $1`,
    [google.email],
  )
  if (existing.rows[0]) {
    const session = publicUser(existing.rows[0])
    res.locals.auditActor = actorFromUser(session)
    const credentials = await createSession(existing.rows[0].id, session)
    return res.json({ ...credentials, user: session })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const username = await uniqueUsername(client, google.email.split('@')[0])
    const user = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'siswa')
       RETURNING id, full_name, email, role`,
      [newId(), google.name, google.email, hashPassword(crypto.randomBytes(24).toString('hex'))],
    )
    await client.query('INSERT INTO user_usernames (username, user_id) VALUES ($1,$2)', [username, user.rows[0].id])
    await client.query(
      `INSERT INTO students (id, user_id, full_name, email, level) VALUES ($1,$2,$3,$4,'Belum dipilih')
       ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id, full_name = EXCLUDED.full_name`,
      [newId(), user.rows[0].id, google.name, google.email],
    )
    const session = publicUser({ ...user.rows[0], username })
    res.locals.auditActor = actorFromUser(session)
    const credentials = await createSession(user.rows[0].id, session, client)
    await client.query('COMMIT')
    res.status(201).json({ ...credentials, user: session })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

authRouter.get('/auth/csrf', requireAuth, asyncHandler(async (req, res) => {
  res.json({ csrfToken: deriveCsrfToken(req.user.sid) })
}))

authRouter.get('/auth/me', requireAuth, asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT u.id, u.full_name, u.email, un.username, u.role
     FROM users u LEFT JOIN user_usernames un ON un.user_id = u.id
     WHERE u.id = $1`,
    [req.user.id],
  )
  if (!rows[0]) return res.status(401).json({ message: 'Sesi tidak valid.' })
  res.json(publicUser(rows[0]))
}))

authRouter.post('/auth/logout', requireAuth, asyncHandler(async (req, res) => {
  await pool.query('UPDATE user_sessions SET revoked_at = now() WHERE id = $1 AND user_id = $2', [req.user.sid, req.user.id])
  res.json({ ok: true })
}))
