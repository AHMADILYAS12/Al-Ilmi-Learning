import { pool } from '../db.js'

export async function ensureAuditSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      actor_name VARCHAR(150),
      actor_email VARCHAR(255),
      actor_role VARCHAR(20),
      action VARCHAR(80) NOT NULL,
      target_type VARCHAR(60),
      target_id TEXT,
      status VARCHAR(20) NOT NULL CHECK (status IN ('Berhasil', 'Gagal')),
      detail TEXT,
      occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS idx_audit_logs_occurred_at ON audit_logs(occurred_at DESC);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id, occurred_at DESC);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_role_status ON audit_logs(actor_role, status, occurred_at DESC);
  `)
}
