import { actorFromIdentifier, actorFromUser, recordAudit } from '../services/auditLog.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
const AUTH_EVENT_PATHS = new Set(['/api/auth/login', '/api/auth/register', '/api/auth/google'])

const ACTION_LABELS = {
  'POST /api/auth/change-password': 'Ubah kata sandi',
  'POST /api/auth/logout': 'Keluar dari akun',
  'POST /api/students': 'Tambah siswa',
  'PATCH /api/students/me': 'Lengkapi biodata siswa',
  'PATCH /api/students/:id': 'Ubah jenjang siswa',
  'DELETE /api/students/:id': 'Hapus siswa',
  'POST /api/tutors': 'Buat akun tutor',
  'DELETE /api/tutors/:id': 'Hapus akun tutor',
  'POST /api/lessons': 'Tambah jadwal kelas',
  'PUT /api/lessons/:id': 'Ubah jadwal kelas',
  'DELETE /api/lessons/:id': 'Hapus jadwal kelas',
  'POST /api/attendance': 'Isi absensi',
  'POST /api/notes': 'Tulis catatan belajar',
  'POST /api/grades': 'Catat nilai latihan',
  'POST /api/invoices': 'Buat tagihan',
  'POST /api/invoices/bulk': 'Buat tagihan massal',
  'GET /api/invoices/recurring': 'Lihat tagihan otomatis',
  'POST /api/invoices/recurring/run': 'Jalankan tagihan otomatis',
  'PATCH /api/invoices/recurring/:id': 'Ubah status tagihan otomatis',
  'PUT /api/invoices/:id': 'Ubah tagihan',
  'DELETE /api/invoices/:id': 'Hapus tagihan',
  'PATCH /api/invoices/:id/toggle': 'Verifikasi tagihan',
  'POST /api/invoices/:id/confirm-payment': 'Konfirmasi pembayaran',
  'POST /api/expenses': 'Catat pengeluaran',
  'PUT /api/expenses/:id': 'Ubah pengeluaran',
  'DELETE /api/expenses/:id': 'Hapus pengeluaran',
  'POST /api/announcements': 'Terbitkan pengumuman',
  'POST /api/chat/conversations': 'Mulai percakapan / kirim pesan',
  'POST /api/chat/conversations/:id/messages': 'Kirim pesan',
  'POST /api/admin/reset-demo': 'Reset data contoh',
}

/** Menyusun ringkasan audit tanpa menyentuh body, header, atau query string. */
export function describeRequest(req, statusCode) {
  const parts = req.path.split('/').filter(Boolean)
  let targetId = null
  const normalized = parts.map((part, index) => {
    // ID hasil newId() minimal 12 karakter alfanumerik tanpa tanda hubung, atau angka.
    if (index > 1 && /^(?:[A-Za-z0-9]{12,}|\d+)$/.test(part)) {
      targetId = part
      return ':id'
    }
    return part
  })
  const route = `/${normalized.join('/')}`
  const action = ACTION_LABELS[`${req.method} ${route}`] ?? `${req.method} ${route}`

  return {
    actor: actorFromUser(req.user),
    action,
    targetType: parts[0] === 'api' && parts[1] ? parts[1].slice(0, 60) : null,
    targetId,
    status: statusCode < 400 ? 'Berhasil' : 'Gagal',
    detail: `HTTP ${statusCode} · ${req.method} ${req.path}`,
  }
}

export function createAuditMiddleware(record = recordAudit) {
  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method) || AUTH_EVENT_PATHS.has(req.path)) return next()
    // Express mengubah req.url/req.path saat masuk router; ambil snapshot sebelum handler.
    const snapshot = { method: req.method, path: req.path, user: req.user }
    res.on('finish', () => {
      void record(describeRequest(snapshot, res.statusCode))
    })
    next()
  }
}

/** Mencatat hasil login, registrasi, dan login Google beserta identitasnya.
 *  Hanya membaca identifier (email/username), tidak pernah password atau credential. */
export function createAuthAuditMiddleware(record = recordAudit) {
  return (req, res, next) => {
    if (!AUTH_EVENT_PATHS.has(req.path)) return next()
    const path = req.path
    res.on('finish', () => {
      const action = path === '/api/auth/register'
        ? 'Registrasi akun'
        : path === '/api/auth/google'
          ? 'Login Google'
          : 'Login'
      const identifier = req.body?.identifier ?? req.body?.email ?? req.body?.username ?? ''
      void record({
        actor: res.locals.auditActor ?? actorFromIdentifier(identifier),
        action,
        targetType: 'auth',
        status: res.statusCode < 400 ? 'Berhasil' : 'Gagal',
        detail: res.locals.auditDetail ?? `HTTP ${res.statusCode} · ${action}`,
      })
    })
    next()
  }
}

export const auditMiddleware = createAuditMiddleware()
export const authAuditMiddleware = createAuthAuditMiddleware()
