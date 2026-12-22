import { pool } from '../db.js'
import { cleanText } from '../lib/format.js'

export function normalizeIdentifier(value) {
  return cleanText(value).toLowerCase()
}

export async function assertLoginAllowed(identifier) {
  const { rows } = await pool.query('SELECT locked_until FROM login_attempts WHERE identifier = $1', [identifier])
  const lockedUntil = rows[0]?.locked_until
  if (!lockedUntil) return
  const remaining = new Date(lockedUntil).getTime() - Date.now()
  if (remaining <= 0) return
  const error = new Error('Akun dinonaktifkan sementara karena terlalu banyak percobaan masuk. Coba lagi nanti.')
  error.status = 429
  error.retryAfter = Math.ceil(remaining / 1000)
  throw error
}

export async function recordFailedLogin(identifier) {
  await pool.query(
    `     WITH counted AS (
       SELECT identifier, CASE WHEN locked_until IS NOT NULL AND locked_until <= now() THEN 1 ELSE attempts + 1 END AS next_attempts
       FROM login_attempts WHERE identifier = $1
     )
     UPDATE login_attempts la
     SET attempts = counted.next_attempts,
         locked_until = CASE WHEN counted.next_attempts >= 5 THEN now() + interval '15 minutes' ELSE NULL END,
         updated_at = now()
     FROM counted WHERE la.identifier = counted.identifier`,
    [identifier],
  )
  await pool.query(
    `INSERT INTO login_attempts (identifier, attempts, updated_at)
     SELECT $1, 1, now() WHERE NOT EXISTS (SELECT 1 FROM login_attempts WHERE identifier = $1)`,
    [identifier],
  )
}

export async function clearLoginAttempts(identifier) {
  await pool.query('DELETE FROM login_attempts WHERE identifier = $1', [identifier])
}
