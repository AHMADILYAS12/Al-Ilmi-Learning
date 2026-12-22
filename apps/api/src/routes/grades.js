import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanDate, cleanField, cleanText, mapMoney } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'
import { assertTutorScope } from '../services/tutorScope.js'

export const gradesRouter = Router()

gradesRouter.post('/grades', requireRole('tutor', 'admin'), asyncHandler(async (req, res) => {
  const learnerId = cleanText(req.body?.learnerId)
  const lessonId = cleanText(req.body?.lessonId)
  const assessment = cleanField(req.body?.assessment, 180, 'Nama penilaian')
  const score = Number(req.body?.score)
  const date = cleanDate(req.body?.date, 'Tanggal penilaian')
  if (!learnerId || !lessonId || !Number.isFinite(score) || score < 0 || score > 100) {
    return res.status(400).json({ message: 'Data nilai tidak lengkap.' })
  }
  if (req.user.role === 'tutor') await assertTutorScope(req.user.id, { lessonId, learnerId })
  const { rows } = await pool.query(
    `INSERT INTO grades (id, student_id, lesson_id, assessment, score, assessed_on)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, student_id AS "learnerId", lesson_id AS "lessonId", assessment, score, to_char(assessed_on, 'YYYY-MM-DD') AS date`,
    [newId(), learnerId, lessonId, assessment, score, date],
  )
  res.status(201).json({ ...rows[0], score: mapMoney(rows[0].score) })
}))
