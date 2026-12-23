import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanField, cleanText, cleanUsername, isEmail, isUsername } from '../lib/format.js'
import { hashPassword, newId } from '../lib/auth.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

export const tutorsRouter = Router()

tutorsRouter.get('/tutors', requireAuth, asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT t.id, u.full_name AS name, u.email, un.username
    FROM tutors t
    JOIN users u ON u.id = t.user_id
    LEFT JOIN user_usernames un ON un.user_id = u.id
    ORDER BY u.full_name
  `)
  res.json(rows)
}))

tutorsRouter.post('/tutors', requireRole('admin'), asyncHandler(async (req, res) => {
  const name = cleanField(req.body?.name, 150, 'Nama lengkap')
  const email = cleanText(req.body?.email).toLowerCase()
  const username = cleanUsername(req.body?.username)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!isEmail(email) || !isUsername(username) || password.length < 8) return res.status(400).json({ message: 'Nama, email, username, dan kata sandi minimal 8 karakter wajib diisi.' })

  const existing = await pool.query(
    `SELECT u.id FROM users u LEFT JOIN user_usernames un ON un.user_id = u.id
     WHERE lower(u.email) = $1 OR lower(un.username) = $2`,
    [email, username],
  )
  if (existing.rowCount) return res.status(409).json({ message: 'Email atau username tutor sudah terdaftar.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const user = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'tutor')
       RETURNING id, full_name, email`,
      [newId(), name, email, hashPassword(password)],
    )
    await client.query('INSERT INTO user_usernames (username, user_id) VALUES ($1,$2)', [username, user.rows[0].id])
    const tutor = await client.query(
      `INSERT INTO tutors (id, user_id) VALUES ($1,$2) RETURNING id`,
      [newId(), user.rows[0].id],
    )
    await client.query('COMMIT')
    res.status(201).json({ id: tutor.rows[0].id, name: user.rows[0].full_name, email: user.rows[0].email, username })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

tutorsRouter.delete('/tutors/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT t.id, t.user_id AS "userId", u.full_name AS name
     FROM tutors t
     JOIN users u ON u.id = t.user_id
     WHERE t.id = $1`,
    [req.params.id],
  )
  const tutor = rows[0]
  if (!tutor) return res.status(404).json({ message: 'Tutor tidak ditemukan.' })

  // Hapus akun user tutor; FK tutors.user_id ON DELETE CASCADE membersihkan baris tutor.
  await pool.query("DELETE FROM users WHERE id = $1 AND role = 'tutor'", [tutor.userId])
  res.status(204).end()
}))