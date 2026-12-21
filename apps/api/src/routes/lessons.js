import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, mapLesson, parseTimeRange } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const lessonsRouter = Router()

lessonsRouter.post('/lessons', requireRole('admin'), asyncHandler(async (req, res) => {
  const day = cleanText(req.body?.day)
  const time = cleanText(req.body?.time)
  const level = cleanText(req.body?.level)
  const subject = cleanText(req.body?.subject)
  const tutorId = cleanText(req.body?.tutorId) || null
  const range = parseTimeRange(time)
  if (!day || !range || !level || !subject) {
    return res.status(400).json({ message: 'Hari, jam, jenjang, dan mapel wajib diisi dengan format jam yang benar.' })
  }
  const { rows } = await pool.query(
    `INSERT INTO lessons (id, day, start_time, end_time, level, subject, tutor_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id`,
    [newId(), day, range.start, range.end, level, subject, tutorId],
  )
  const detail = await pool.query(`
    SELECT l.id, l.day, l.start_time, l.end_time, l.level, l.subject, u.full_name AS tutor_name
    FROM lessons l LEFT JOIN tutors t ON t.id = l.tutor_id LEFT JOIN users u ON u.id = t.user_id
    WHERE l.id = $1
  `, [rows[0].id])
  res.status(201).json(mapLesson(detail.rows[0]))
}))

lessonsRouter.delete('/lessons/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const result = await pool.query('DELETE FROM lessons WHERE id = $1', [req.params.id])
  if (!result.rowCount) return res.status(404).json({ message: 'Jadwal tidak ditemukan.' })
  res.status(204).end()
}))
