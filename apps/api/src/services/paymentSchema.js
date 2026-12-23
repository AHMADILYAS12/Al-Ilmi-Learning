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

  // Migrasi aman untuk DB lama: samakan constraint metode pembayaran/nominal dengan skema aplikasi.
  // Best-effort: pada DB lokal yang owner tabelnya berbeda, route sudah punya fallback kompatibilitas.
  try {
    await pool.query(`UPDATE invoices SET payment_method = 'Transfer rekening' WHERE payment_method = 'Transfer'`)
    await pool.query(`ALTER TABLE invoices DROP CONSTRAINT IF EXISTS invoices_payment_method_check`)
    await pool.query(`
      ALTER TABLE invoices
      ADD CONSTRAINT invoices_payment_method_check
      CHECK (payment_method IN ('Cash', 'Transfer rekening', 'E-wallet'))
    `)
    await pool.query(`ALTER TABLE invoices DROP CONSTRAINT IF EXISTS invoices_amount_check`)
    await pool.query(`
      ALTER TABLE invoices
      ADD CONSTRAINT invoices_amount_check
      CHECK (amount >= 0)
    `)
  } catch (error) {
    console.warn('Lewati migrasi constraint invoices (butuh owner DB):', error.message)
  }
}
