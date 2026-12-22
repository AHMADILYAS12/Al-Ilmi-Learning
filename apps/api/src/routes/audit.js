import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText } from '../lib/format.js'
import { requireRole } from '../middleware/auth.js'

export const auditRouter = Router()

const mapLog = (row) => ({
  id: row.id,
  actorId: row.actor_id,
  actorName: row.actor_name,
  actorEmail: row.actor_email,
  actorRole: row.actor_role,
  action: row.action,
  targetType: row.target_type,
  targetId: row.target_id,
  status: row.status,
  detail: row.detail,
  occurredAt: row.occurred_at,
})

auditRouter.get('/audit-logs', requireRole('admin'), asyncHandler(async (req, res) => {
  const role = cleanText(req.query.role).slice(0, 20)
  const status = ['Berhasil', 'Gagal'].includes(cleanText(req.query.status)) ? cleanText(req.query.status) : ''
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 200)
  const offset = Math.max(Number(req.query.offset) || 0, 0)

  const conditions = []
  const values = []
  if (role) {
    values.push(role)
    conditions.push(`actor_role = $${values.length}`)
  }
  if (status) {
    values.push(status)
    conditions.push(`status = $${values.length}`)
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const [{ rows }, count] = await Promise.all([
    pool.query(
      `SELECT * FROM audit_logs ${where} ORDER BY occurred_at DESC, id DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, limit, offset],
    ),
    pool.query(`SELECT count(*)::int AS total FROM audit_logs ${where}`, values),
  ])
  res.json({ logs: rows.map(mapLog), total: count.rows[0].total })
}))

auditRouter.get('/audit-logs/summary', requireRole('admin'), asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT
      count(*)::int AS total,
      count(*) FILTER (WHERE status = 'Gagal')::int AS gagal,
      count(*) FILTER (WHERE action = 'Login' AND status = 'Gagal')::int AS login_gagal,
      count(*) FILTER (WHERE actor_role = 'admin')::int AS aktivitas_admin,
      count(*) FILTER (WHERE occurred_at >= now() - interval '24 hours')::int AS terakhir_24_jam
    FROM audit_logs
  `)
  const s = rows[0]
  res.json({
    total: s.total,
    gagal: s.gagal,
    loginGagal: s.login_gagal,
    aktivitasAdmin: s.aktivitas_admin,
    terakhir24Jam: s.terakhir_24_jam,
  })
}))
