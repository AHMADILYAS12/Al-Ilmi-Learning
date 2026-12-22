import { pool } from '../db.js'
import { hashToken, verifyToken } from '../lib/auth.js'

export async function auth(req, _res, next) {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  const payload = token ? verifyToken(token) : null
  if (!payload?.sid) {
    req.user = null
    return next()
  }
  const { rows } = await pool.query(
    `SELECT u.id, u.full_name, u.email, un.username, u.role
     FROM user_sessions s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN user_usernames un ON un.user_id = u.id
     WHERE s.id = $1 AND s.token_hash = $2 AND s.revoked_at IS NULL AND s.expires_at > now()`,
    [payload.sid, hashToken(token)],
  )
  req.user = rows[0]
    ? { id: rows[0].id, name: rows[0].full_name, email: rows[0].email, username: rows[0].username, role: rows[0].role, sid: payload.sid }
    : null
  next()
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Silakan masuk terlebih dahulu.' })
  next()
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Silakan masuk terlebih dahulu.' })
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Akses tidak diizinkan.' })
    next()
  }
}
