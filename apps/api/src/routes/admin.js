import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText } from '../lib/format.js'
import { requireRole } from '../middleware/auth.js'
import { ensureDemoSeed } from '../services/demoSeed.js'

export const adminRouter = Router()

adminRouter.post('/admin/reset-demo', requireRole('admin'), asyncHandler(async (_req, res) => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(`
      TRUNCATE TABLE
        audit_logs,
        messages,
        conversation_participants,
        conversations,
        attendance,
        learning_notes,
        grades,
        invoice_payment_details,
        invoices,
        expenses,
        announcements,
        enrollments,
        lessons,
        students,
        tutors,
        user_usernames,
        user_sessions,
        login_attempts,
        users
      RESTART IDENTITY CASCADE
    `)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
  await ensureDemoSeed()
  res.json({ ok: true })
}))
