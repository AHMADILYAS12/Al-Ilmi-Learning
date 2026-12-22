import { pool } from '../db.js'
import { deriveCsrfToken, hashToken, newId, signToken } from '../lib/auth.js'

export async function createSession(userId, session, client = pool) {
  const sid = newId(16)
  const token = signToken(session, sid)
  await client.query(
    `INSERT INTO user_sessions (id, user_id, token_hash, expires_at)
     VALUES ($1, $2, $3, now() + interval '7 days')`,
    [sid, userId, hashToken(token)],
  )
  return { token, csrfToken: deriveCsrfToken(sid) }
}
