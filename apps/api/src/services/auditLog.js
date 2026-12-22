import { pool } from '../db.js'
import { isEmail } from '../lib/format.js'
import { newId } from '../lib/auth.js'

const SECRET_VALUE = /((?:password|passwd|token|credential|authorization|secret|otp)\s*[:=]\s*)("[^"]*"|'[^']*'|\S+)/gi
const BEARER_VALUE = /(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi
const JWT_LIKE = /\b[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g
const LONG_SECRET = /\b[A-Za-z0-9_-]{40,}\b/g

/** Pengaman terakhir agar rahasia tidak pernah masuk ke kolom detail. */
export function sanitizeDetail(value) {
  if (typeof value !== 'string') return ''
  return value
    .replace(SECRET_VALUE, '$1[REDACTED]')
    .replace(BEARER_VALUE, '$1[REDACTED]')
    .replace(JWT_LIKE, '[REDACTED]')
    .replace(LONG_SECRET, '[REDACTED]')
    .slice(0, 300)
}

/** Identitas dari sesi; untuk percobaan login gagal memakai identifier yang
 *  diberikan pengguna (email/username), bukan kata sandi. */
export function actorFromUser(user) {
  if (!user) return { id: null, name: null, email: null, role: 'Pengunjung' }
  return {
    id: user.id ?? null,
    name: user.name ?? null,
    email: user.email ?? null,
    role: user.role ?? 'Pengunjung',
  }
}

export function actorFromIdentifier(identifier) {
  const text = typeof identifier === 'string' ? identifier.trim().slice(0, 255) : ''
  if (!text) return actorFromUser(null)
  return {
    id: null,
    name: isEmail(text) ? null : text.slice(0, 150),
    email: isEmail(text) ? text.toLowerCase() : null,
    role: 'Pengunjung',
  }
}

export async function recordAudit(entry, client = pool) {
  const actor = entry.actor ?? actorFromUser(null)
  try {
    await client.query(
      `INSERT INTO audit_logs
         (id, actor_id, actor_name, actor_email, actor_role, action, target_type, target_id, status, detail)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        newId(),
        actor.id ?? null,
        actor.name ? String(actor.name).slice(0, 150) : null,
        actor.email ? String(actor.email).slice(0, 255) : null,
        String(actor.role ?? 'Pengunjung').slice(0, 20),
        String(entry.action ?? 'Aktivitas').slice(0, 80),
        entry.targetType ? String(entry.targetType).slice(0, 60) : null,
        entry.targetId ? String(entry.targetId).slice(0, 100) : null,
        entry.status === 'Gagal' ? 'Gagal' : 'Berhasil',
        sanitizeDetail(entry.detail ?? ''),
      ],
    )
  } catch (error) {
    // Kegagalan pencatatan tidak boleh menggagalkan operasi utama.
    console.error('Gagal mencatat audit log:', error.message)
  }
}
