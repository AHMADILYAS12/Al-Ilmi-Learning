import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanField, cleanText } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'
import { assertTutorScope } from '../services/tutorScope.js'

export const notesRouter = Router()

notesRouter.post('/notes', requireRole('tutor', 'admin'), asyncHandler(async (req, res) => {
  const learnerId = cleanText(req.body?.learnerId)
  const text = cleanField(req.body?.text, 3000, 'Catatan belajar')
  if (!learnerId) return res.status(400).json({ message: 'Siswa dan catatan wajib diisi.' })

  const tutorId = req.user.role === 'tutor' ? await assertTutorScope(req.user.id, { learnerId }) : null
  const { rows } = await pool.query(
    `INSERT INTO learning_notes (id, student_id, tutor_id, body) VALUES ($1,$2,$3,$4)
     RETURNING id, student_id AS "learnerId", to_char(note_date, 'YYYY-MM-DD') AS date, body AS text`,
    [newId(), learnerId, tutorId, text],
  )
  res.status(201).json(rows[0])
}))
