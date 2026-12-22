import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, mapMoney } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const invoicesRouter = Router()
const PAYMENT_METHODS = ['Cash', 'Transfer rekening', 'E-wallet']
const BILLING_TYPES = ['Harian', 'Mingguan', 'Bulanan']

function cleanBillingType(value) {
  const billingType = cleanText(value)
  return BILLING_TYPES.includes(billingType) ? billingType : ''
}

function cleanDueDate(value) {
  const dueDate = cleanText(value)
  if (!dueDate) return null
  return /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? dueDate : ''
}

function mapInvoice(row) {
  return {
    ...row,
    amount: mapMoney(row.amount),
    paymentMethod: row.paymentMethod ?? undefined,
    billingType: row.billingType ?? 'Bulanan',
    dueDate: row.dueDate ?? undefined,
  }
}

invoicesRouter.post('/invoices', requireRole('admin'), asyncHandler(async (req, res) => {
  const learnerId = cleanText(req.body?.learnerId)
  const period = cleanText(req.body?.period)
  const billingType = cleanBillingType(req.body?.billingType) || 'Bulanan'
  const dueDate = cleanDueDate(req.body?.dueDate)
  const amount = Number(req.body?.amount)
  if (!learnerId || !period || !billingType || dueDate === '' || !Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({ message: 'Data tagihan tidak lengkap.' })
  }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(
      `INSERT INTO invoices (id, student_id, period, amount, status)
       VALUES ($1,$2,$3,$4,'Menunggu')
       RETURNING id, student_id AS "learnerId", period, amount, status, payment_method AS "paymentMethod"`,
      [newId(), learnerId, period, amount],
    )
    await client.query(
      `INSERT INTO invoice_billing_details (invoice_id, billing_type, due_date)
       VALUES ($1,$2,$3)
       ON CONFLICT (invoice_id) DO UPDATE SET billing_type = EXCLUDED.billing_type, due_date = EXCLUDED.due_date, updated_at = now()`,
      [rows[0].id, billingType, dueDate],
    )
    await client.query('COMMIT')
    res.status(201).json(mapInvoice({ ...rows[0], billingType, dueDate }))
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

invoicesRouter.patch('/invoices/:id/toggle', requireRole('admin'), asyncHandler(async (req, res) => {
  const { rows } = await pool.query(`
    UPDATE invoices
    SET status = CASE WHEN status = 'Lunas' THEN 'Menunggu' ELSE 'Lunas' END,
        payment_method = CASE WHEN status = 'Lunas' THEN NULL ELSE payment_method END
    WHERE id = $1
    RETURNING id, student_id AS "learnerId", period, amount, status, payment_method AS "paymentMethod"
  `, [req.params.id])
  if (!rows[0]) return res.status(404).json({ message: 'Tagihan tidak ditemukan.' })
  const billing = await pool.query(
    `SELECT billing_type AS "billingType", to_char(due_date, 'YYYY-MM-DD') AS "dueDate" FROM invoice_billing_details WHERE invoice_id = $1`,
    [req.params.id],
  )
  if (rows[0].status === 'Lunas') {
    await pool.query('DELETE FROM invoice_payment_details WHERE invoice_id = $1', [req.params.id])
  }
  res.json(mapInvoice({ ...rows[0], ...billing.rows[0] }))
}))

invoicesRouter.post('/invoices/:id/confirm-payment', requireRole('siswa'), asyncHandler(async (req, res) => {
  const paymentMethod = cleanText(req.body?.paymentMethod)
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ message: 'Metode pembayaran tidak valid.' })
  }
  const storedMethod = paymentMethod === 'Cash' ? 'Cash' : 'Transfer'

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(`
      UPDATE invoices i
      SET status = 'Menunggu verifikasi', payment_method = $3
      FROM students s
      WHERE i.id = $1 AND i.student_id = s.id AND lower(s.email) = $2
      RETURNING i.id, i.student_id AS "learnerId", i.period, i.amount, i.status, i.payment_method AS "paymentMethod"
    `, [req.params.id, req.user.email.toLowerCase(), storedMethod])
    if (!rows[0]) {
      await client.query('ROLLBACK')
      return res.status(404).json({ message: 'Tagihan tidak ditemukan.' })
    }
    const billing = await client.query(
      `SELECT billing_type AS "billingType", to_char(due_date, 'YYYY-MM-DD') AS "dueDate" FROM invoice_billing_details WHERE invoice_id = $1`,
      [req.params.id],
    )
    const row = { ...rows[0], ...billing.rows[0] }
    if (paymentMethod === 'Cash') {
      await client.query('DELETE FROM invoice_payment_details WHERE invoice_id = $1', [req.params.id])
    } else {
      await client.query(`
        INSERT INTO invoice_payment_details (invoice_id, method)
        VALUES ($1, $2)
        ON CONFLICT (invoice_id) DO UPDATE SET method = EXCLUDED.method, updated_at = now()
      `, [req.params.id, paymentMethod])
    }
    await client.query('COMMIT')
    res.json(mapInvoice(row))
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))
