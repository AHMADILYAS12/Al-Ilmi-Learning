import crypto from 'node:crypto'
import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, isEmail } from '../lib/format.js'
import { hashPassword, newId, publicUser, signToken, verifyPassword } from '../lib/auth.js'
import { requireAuth } from '../middleware/auth.js'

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

authRouter.post('/auth/register', asyncHandler(async (req, res) => {
  const name = cleanText(req.body?.name)
  const email = cleanText(req.body?.email).toLowerCase()
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!name || !isEmail(email) || password.length < 6) {
    return res.status(400).json({ message: 'Nama, email valid, dan kata sandi minimal 6 karakter wajib diisi.' })
  }
  const existing = await pool.query('SELECT id FROM users WHERE lower(email) = $1', [email])
  if (existing.rowCount) return res.status(409).json({ message: 'Email ini sudah terdaftar.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const user = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'siswa')
       RETURNING id, full_name, email, role`,
      [newId(), name, email, hashPassword(password)],
    )
    await client.query(
      `INSERT INTO students (id, user_id, full_name, email, level) VALUES ($1,$2,$3,$4,'Belum dipilih')
       ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id, full_name = EXCLUDED.full_name`,
      [newId(), user.rows[0].id, name, email],
    )
    await client.query('COMMIT')
    const session = publicUser(user.rows[0])
    res.status(201).json({ token: signToken(session), user: session })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

authRouter.post('/auth/login', asyncHandler(async (req, res) => {
  const email = cleanText(req.body?.email).toLowerCase()
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  const { rows } = await pool.query('SELECT id, full_name, email, role, password_hash FROM users WHERE lower(email) = $1', [email])
  const user = rows[0]
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ message: 'Email atau kata sandi tidak sesuai.' })
  }
  const session = publicUser(user)
  res.json({ token: signToken(session), user: session })
}))

authRouter.post('/auth/google', asyncHandler(async (req, res) => {
  const credential = typeof req.body?.credential === 'string' ? req.body.credential : ''
  if (!credential) return res.status(400).json({ message: 'Kredensial Google tidak ditemukan.' })
  const google = await verifyGoogleCredential(credential)

  const existing = await pool.query('SELECT id, full_name, email, role FROM users WHERE lower(email) = $1', [google.email])
  if (existing.rows[0]) {
    const session = publicUser(existing.rows[0])
    return res.json({ token: signToken(session), user: session })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const user = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'siswa')
       RETURNING id, full_name, email, role`,
      [newId(), google.name, google.email, hashPassword(crypto.randomBytes(24).toString('hex'))],
    )
    await client.query(
      `INSERT INTO students (id, user_id, full_name, email, level) VALUES ($1,$2,$3,$4,'Belum dipilih')
       ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id, full_name = EXCLUDED.full_name`,
      [newId(), user.rows[0].id, google.name, google.email],
    )
    await client.query('COMMIT')
    const session = publicUser(user.rows[0])
    res.status(201).json({ token: signToken(session), user: session })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

authRouter.get('/auth/me', requireAuth, asyncHandler(async (req, res) => {
  const { rows } = await pool.query('SELECT id, full_name, email, role FROM users WHERE id = $1', [req.user.id])
  if (!rows[0]) return res.status(401).json({ message: 'Sesi tidak valid.' })
  res.json(publicUser(rows[0]))
}))
