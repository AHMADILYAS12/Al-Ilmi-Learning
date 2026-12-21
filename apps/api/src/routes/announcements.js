import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const announcementsRouter = Router()

announcementsRouter.post('/announcements', requireRole('admin'), asyncHandler(async (req, res) => {
  const title = cleanText(req.body?.title)
  const message = cleanText(req.body?.message)
  const audience = cleanText(req.body?.audience)
  if (!title || !message || !['all', 'admin', 'tutor', 'siswa'].includes(audience)) {
    return res.status(400).json({ message: 'Data pengumuman tidak lengkap.' })
  }
  const { rows } = await pool.query(
    `INSERT INTO announcements (id, title, message, audience) VALUES ($1,$2,$3,$4)
     RETURNING id, title, message, to_char(published_at, 'YYYY-MM-DD') AS date, audience`,
    [newId(), title, message, audience],
  )
  res.status(201).json(rows[0])
}))
