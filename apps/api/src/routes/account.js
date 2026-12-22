import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { hashPassword, verifyPassword } from '../lib/auth.js'
import { requireAuth } from '../middleware/auth.js'

export const accountRouter = Router()

accountRouter.post('/auth/change-password', requireAuth, asyncHandler(async (req, res) => {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : ''
  const nextPassword = typeof req.body?.nextPassword === 'string' ? req.body.nextPassword : ''
  if (nextPassword.length < 8) return res.status(400).json({ message: 'Kata sandi baru minimal 8 karakter.' })

  const { rows } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id])
  if (!rows[0] || !verifyPassword(currentPassword, rows[0].password_hash)) {
    return res.status(400).json({ message: 'Kata sandi saat ini salah.' })
  }
  await pool.query('UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2', [hashPassword(nextPassword), req.user.id])
  await pool.query('UPDATE user_sessions SET revoked_at = now() WHERE user_id = $1 AND id <> $2', [req.user.id, req.user.sid])
  res.json({ ok: true })
}))
