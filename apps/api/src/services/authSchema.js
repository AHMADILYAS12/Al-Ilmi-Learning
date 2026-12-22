import { pool } from '../db.js'

export async function ensureAuthSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_usernames (
      username VARCHAR(30) PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    INSERT INTO user_usernames (username, user_id)
    SELECT lower(substring(split_part(email, '@', 1) from 1 for 16)) || '_' || lower(id), id
    FROM users
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO user_usernames (username, user_id)
    SELECT 'admin', id FROM users WHERE lower(email) = 'admin@alilmi.test'
    ON CONFLICT (user_id) DO UPDATE SET username = EXCLUDED.username;

    INSERT INTO user_usernames (username, user_id)
    SELECT 'tutor', id FROM users WHERE lower(email) = 'tutor@alilmi.test'
    ON CONFLICT (user_id) DO UPDATE SET username = EXCLUDED.username;

    INSERT INTO user_usernames (username, user_id)
    SELECT 'nadia', id FROM users WHERE lower(email) = 'nadia@example.test'
    ON CONFLICT (user_id) DO UPDATE SET username = EXCLUDED.username;

    CREATE TABLE IF NOT EXISTS user_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      expires_at TIMESTAMPTZ NOT NULL,
      revoked_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_active ON user_sessions(id, token_hash) WHERE revoked_at IS NULL;

    CREATE TABLE IF NOT EXISTS login_attempts (
      identifier TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `)
}
