import { pool } from '../db.js'

export async function ensurePaymentSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS invoice_payment_details (
      invoice_id TEXT PRIMARY KEY,
      method VARCHAR(20) NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `)
}
