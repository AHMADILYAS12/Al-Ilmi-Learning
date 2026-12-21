import { verifyToken } from '../lib/auth.js'

export function auth(req, _res, next) {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  req.user = token ? verifyToken(token) : null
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
