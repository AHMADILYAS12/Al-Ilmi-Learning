import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, mapMoney } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'
import { assertTutorScope } from '../services/tutorScope.js'

export const gradesRouter = Router()

gradesRouter.post('/grades', requireRole('tutor', 'admin'), asyncHandler(async (req, res) => {
  const learnerId = cleanText(req.body?.learnerId)
  const lessonId = cleanText(req.body?.lessonId)
  const assessment = cleanText(req.body?.assessment)
  const score = Number(req.body?.score)
  const date = cleanText(req.body?.date)
  if (!learnerId || !lessonId || !assessment || !Number.isFinite(score) || score < 0 || score > 100 || !date) {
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
