import { verifyCsrfToken } from '../lib/auth.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
// Endpoint ini berjalan sebelum sesi terbentuk, sehingga belum memiliki sid.
const SESSION_BOOTSTRAP_PATHS = new Set(['/api/auth/login', '/api/auth/register', '/api/auth/google'])

/** Menolak permintaan perubahan data bila header X-CSRF-Token tidak sesuai
 *  dengan sesi yang terautentikasi. */
export function requireCsrfToken(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next()
  if (SESSION_BOOTSTRAP_PATHS.has(req.path)) return next()
  if (!req.user) return res.status(401).json({ message: 'Silakan masuk terlebih dahulu.' })
  const token = req.get('X-CSRF-Token')
  if (!verifyCsrfToken(req.user.sid, token)) {
    return res.status(403).json({ message: 'Token CSRF tidak valid atau tidak ditemukan.' })
  }
  next()
}
