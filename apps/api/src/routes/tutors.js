import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, isEmail } from '../lib/format.js'
import { hashPassword, newId } from '../lib/auth.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

export const tutorsRouter = Router()

tutorsRouter.get('/tutors', requireAuth, asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT t.id, u.full_name AS name, u.email
    FROM tutors t JOIN users u ON u.id = t.user_id
    ORDER BY u.full_name
  `)
  res.json(rows)
}))

tutorsRouter.post('/tutors', requireRole('admin'), asyncHandler(async (req, res) => {
  const name = cleanText(req.body?.name)
  const email = cleanText(req.body?.email).toLowerCase()
  if (!name || !isEmail(email)) return res.status(400).json({ message: 'Nama dan email tutor wajib diisi.' })

  const existing = await pool.query('SELECT id FROM users WHERE lower(email) = $1', [email])
  if (existing.rowCount) return res.status(409).json({ message: 'Email tutor sudah terdaftar.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const user = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'tutor')
       RETURNING id, full_name, email`,
      [newId(), name, email, hashPassword('tutor123')],
    )
    const tutor = await client.query(
      `INSERT INTO tutors (id, user_id) VALUES ($1,$2) RETURNING id`,
      [newId(), user.rows[0].id],
    )
    await client.query('COMMIT')
    res.status(201).json({ id: tutor.rows[0].id, name: user.rows[0].full_name, email: user.rows[0].email })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))
