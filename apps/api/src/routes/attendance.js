import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanDate, cleanText } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'
import { assertTutorScope } from '../services/tutorScope.js'

export const attendanceRouter = Router()

attendanceRouter.post('/attendance', requireRole('tutor', 'admin'), asyncHandler(async (req, res) => {
  const lessonId = cleanText(req.body?.lessonId)
  const date = cleanDate(req.body?.date, 'Tanggal absensi')
  const records = Array.isArray(req.body?.records) ? req.body.records : []
  if (!lessonId || records.length === 0) return res.status(400).json({ message: 'Data absensi tidak lengkap.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    if (req.user.role === 'tutor') await assertTutorScope(req.user.id, { lessonId }, client)
    for (const record of records) {
      const learnerId = cleanText(record?.learnerId)
      const status = cleanText(record?.status)
      if (!learnerId || !['Hadir', 'Tidak hadir', 'Izin', 'Belum diisi'].includes(status)) {
        throw Object.assign(new Error('Data absensi tidak valid.'), { status: 400 })
      }
      if (req.user.role === 'tutor') await assertTutorScope(req.user.id, { lessonId, learnerId }, client)
      await client.query(
        `INSERT INTO attendance (id, student_id, lesson_id, attendance_date, status)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (student_id, lesson_id, attendance_date)
         DO UPDATE SET status = EXCLUDED.status`,
        [newId(), learnerId, lessonId, date, status],
      )
    }
    await client.query('COMMIT')
    res.json({ ok: true })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))
