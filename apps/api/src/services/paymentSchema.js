import { pool } from '../db.js'

export async function ensurePaymentSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS invoice_payment_details (
      invoice_id TEXT PRIMARY KEY,
      method VARCHAR(20) NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `)
  await pool.query(`ALTER TABLE invoice_payment_details ADD COLUMN IF NOT EXISTS proof_data TEXT`)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS invoice_billing_details (
      invoice_id TEXT PRIMARY KEY,
      billing_type VARCHAR(20) NOT NULL DEFAULT 'Bulanan',
      due_date DATE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS invoice_recurring_templates (
      id TEXT PRIMARY KEY,
      scope VARCHAR(10) NOT NULL CHECK (scope IN ('all', 'student')),
      student_id TEXT REFERENCES students(id) ON DELETE CASCADE,
      billing_type VARCHAR(20) NOT NULL CHECK (billing_type IN ('Harian', 'Mingguan', 'Bulanan')),
      amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
      anchor_date DATE NOT NULL,
      next_due_date DATE NOT NULL,
      active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_invoice_recurring_active ON invoice_recurring_templates(active, next_due_date)`)
}
