import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanField, cleanText, cleanUsername, isEmail, isUsername } from '../lib/format.js'
import { hashPassword, newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'
import { uniqueUsername } from '../services/usernameService.js'

export const studentsRouter = Router()
export const INITIAL_STUDENT_PASSWORD = 'siswa123'

studentsRouter.post('/students', requireRole('admin'), asyncHandler(async (req, res) => {
  const name = cleanField(req.body?.name, 150, 'Nama siswa')
  const level = cleanField(req.body?.level, 80, 'Jenjang')
  const email = cleanText(req.body?.email).toLowerCase()
  const requestedUsername = cleanUsername(req.body?.username)
  if (!isEmail(email)) return res.status(400).json({ message: 'Nama, jenjang, dan email siswa yang valid wajib diisi.' })
  if (requestedUsername && !isUsername(requestedUsername)) {
    return res.status(400).json({ message: 'Username tidak valid.' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const existingStudent = await client.query('SELECT id, user_id FROM students WHERE lower(email) = $1', [email])
    const linkedId = existingStudent.rows[0]?.user_id
    const existingUser = await client.query(
      `SELECT u.id, u.role, un.username
       FROM users u LEFT JOIN user_usernames un ON un.user_id = u.id
       WHERE ${linkedId ? 'u.id = $1' : 'lower(u.email) = $1'}`,
      [linkedId ?? email],
    )
    if (existingUser.rows[0] && existingUser.rows[0].role !== 'siswa') {
      await client.query('ROLLBACK')
      return res.status(409).json({ message: 'Email ini sudah terdaftar sebagai akun admin atau tutor.' })
    }

    let userId = existingUser.rows[0]?.id ?? null
    let username = existingUser.rows[0]?.username ?? null
    let initialPassword = null

    if (!userId) {
      if (requestedUsername) {
        const taken = await client.query('SELECT 1 FROM user_usernames WHERE lower(username) = $1', [requestedUsername])
        if (taken.rowCount) {
          await client.query('ROLLBACK')
          return res.status(409).json({ message: 'Username sudah digunakan.' })
        }
        username = requestedUsername
      } else {
        username = await uniqueUsername(client, email.split('@')[0])
      }
      initialPassword = INITIAL_STUDENT_PASSWORD
      const created = await client.query(
        `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'siswa') RETURNING id`,
        [newId(), name, email, hashPassword(initialPassword)],
      )
      userId = created.rows[0].id
      await client.query('INSERT INTO user_usernames (username, user_id) VALUES ($1,$2)', [username, userId])
    }

    const { rows } = await client.query(
      `INSERT INTO students (id, user_id, full_name, email, level) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id, full_name = EXCLUDED.full_name, level = EXCLUDED.level
       RETURNING id, full_name AS name, level, email`,
      [newId(), userId, name, email, level],
    )
    await client.query('COMMIT')
    res.status(201).json({ ...rows[0], username, initialPassword, accountCreated: Boolean(initialPassword) })
  } catch (error) {
    await client.query('ROLLBACK')
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Email atau username sudah terdaftar.' })
    }
    throw error
  } finally {
    client.release()
  }
}))

studentsRouter.patch('/students/me', requireRole('siswa'), asyncHandler(async (req, res) => {
  const level = cleanField(req.body?.level, 80, 'Jenjang')
  if (level === 'Belum dipilih') return res.status(400).json({ message: 'Jenjang wajib dipilih.' })
  const { rows } = await pool.query(
    `UPDATE students SET level = $1 WHERE user_id = $2 RETURNING id, full_name AS name, level, email`,
    [level, req.user.id],
  )
  if (!rows[0]) return res.status(404).json({ message: 'Data siswa tidak ditemukan.' })
  res.json(rows[0])
}))

studentsRouter.patch('/students/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const level = cleanField(req.body?.level, 80, 'Jenjang')
  const { rows } = await pool.query(
    `UPDATE students SET level = $2 WHERE id = $1 RETURNING id, full_name AS name, level, email`,
    [req.params.id, level],
  )
  if (!rows[0]) return res.status(404).json({ message: 'Siswa tidak ditemukan.' })
  res.json(rows[0])
}))

studentsRouter.delete('/students/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const result = await pool.query('DELETE FROM students WHERE id = $1', [req.params.id])
  if (!result.rowCount) return res.status(404).json({ message: 'Siswa tidak ditemukan.' })
  res.status(204).end()
}))
