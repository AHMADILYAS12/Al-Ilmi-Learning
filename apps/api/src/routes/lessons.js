import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanField, cleanText, mapLesson, parseTimeRange } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const lessonsRouter = Router()

async function resolveTutorId(tutorIdValue, tutorNameValue) {
  const tutorId = cleanText(tutorIdValue)
  if (tutorId) {
    const found = await pool.query('SELECT id FROM tutors WHERE id = $1', [tutorId])
    return found.rows[0]?.id ?? null
  }
  const tutorName = cleanText(tutorNameValue)
  if (!tutorName) return null
  const found = await pool.query(
    `SELECT t.id FROM tutors t JOIN users u ON u.id = t.user_id WHERE u.full_name = $1 LIMIT 1`,
    [tutorName],
  )
  return found.rows[0]?.id ?? null
}

async function loadLesson(id) {
  const detail = await pool.query(`
    SELECT l.id, l.day, l.start_time, l.end_time, l.level, l.subject, u.full_name AS tutor_name
    FROM lessons l LEFT JOIN tutors t ON t.id = l.tutor_id LEFT JOIN users u ON u.id = t.user_id
    WHERE l.id = $1
  `, [id])
  return detail.rows[0] ? mapLesson(detail.rows[0]) : null
}

function lessonPayload(body) {
  const day = cleanField(body?.day, 20, 'Hari')
  const time = cleanText(body?.time)
  const level = cleanField(body?.level, 80, 'Jenjang')
  const subject = cleanField(body?.subject, 120, 'Mata pelajaran')
  const range = parseTimeRange(time)
  if (!range) return null
  return { day, level, subject, start: range.start, end: range.end }
}

lessonsRouter.post('/lessons', requireRole('admin'), asyncHandler(async (req, res) => {
  const payload = lessonPayload(req.body)
  if (!payload) return res.status(400).json({ message: 'Hari, jam, jenjang, dan mapel wajib diisi dengan format jam yang benar.' })
  const tutorId = await resolveTutorId(req.body?.tutorId, req.body?.tutor)
  const { rows } = await pool.query(
    `INSERT INTO lessons (id, day, start_time, end_time, level, subject, tutor_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id`,
    [newId(), payload.day, payload.start, payload.end, payload.level, payload.subject, tutorId],
  )
  res.status(201).json(await loadLesson(rows[0].id))
}))

lessonsRouter.put('/lessons/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const payload = lessonPayload(req.body)
  if (!payload) return res.status(400).json({ message: 'Hari, jam, jenjang, dan mapel wajib diisi dengan format jam yang benar.' })
  const tutorId = await resolveTutorId(req.body?.tutorId, req.body?.tutor)
  const result = await pool.query(
    `UPDATE lessons SET day = $2, start_time = $3, end_time = $4, level = $5, subject = $6, tutor_id = $7
     WHERE id = $1 RETURNING id`,
    [req.params.id, payload.day, payload.start, payload.end, payload.level, payload.subject, tutorId],
  )
  if (!result.rowCount) return res.status(404).json({ message: 'Jadwal tidak ditemukan.' })
  res.json(await loadLesson(req.params.id))
}))

lessonsRouter.delete('/lessons/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const result = await pool.query('DELETE FROM lessons WHERE id = $1', [req.params.id])
  if (!result.rowCount) return res.status(404).json({ message: 'Jadwal tidak ditemukan.' })
  res.status(204).end()
}))
