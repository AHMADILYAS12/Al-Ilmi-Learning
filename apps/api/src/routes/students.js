import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, isEmail } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const studentsRouter = Router()

studentsRouter.post('/students', requireRole('admin'), asyncHandler(async (req, res) => {
  const name = cleanText(req.body?.name)
  const level = cleanText(req.body?.level)
  const email = cleanText(req.body?.email).toLowerCase()
  if (!name || !level || !isEmail(email)) return res.status(400).json({ message: 'Nama, jenjang, dan email siswa yang valid wajib diisi.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(
      `INSERT INTO students (id, full_name, email, level) VALUES ($1,$2,$3,$4)
       RETURNING id, full_name AS name, level, email`,
      [newId(), name, email, level],
    )
    await client.query(`UPDATE students SET user_id = (SELECT id FROM users WHERE lower(email) = $1) WHERE id = $2`, [email, rows[0].id])
    await client.query('COMMIT')
    res.status(201).json(rows[0])
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

studentsRouter.patch('/students/me', requireRole('siswa'), asyncHandler(async (req, res) => {
  const level = cleanText(req.body?.level)
  if (!level || level === 'Belum dipilih') return res.status(400).json({ message: 'Jenjang wajib dipilih.' })
  const { rows } = await pool.query(
    `UPDATE students SET level = $1 WHERE user_id = $2 RETURNING id, full_name AS name, level, email`,
    [level, req.user.id],
  )
  if (!rows[0]) return res.status(404).json({ message: 'Data siswa tidak ditemukan.' })
  res.json(rows[0])
}))

studentsRouter.patch('/students/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const level = cleanText(req.body?.level)
  if (!level) return res.status(400).json({ message: 'Jenjang wajib diisi.' })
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
