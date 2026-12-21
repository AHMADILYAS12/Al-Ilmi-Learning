import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, mapMoney } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const invoicesRouter = Router()
const PAYMENT_METHODS = ['Cash', 'Transfer rekening', 'E-wallet']

invoicesRouter.post('/invoices', requireRole('admin'), asyncHandler(async (req, res) => {
  const learnerId = cleanText(req.body?.learnerId)
  const period = cleanText(req.body?.period)
  const amount = Number(req.body?.amount)
  if (!learnerId || !period || !Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({ message: 'Data tagihan tidak lengkap.' })
  }
  const { rows } = await pool.query(
    `INSERT INTO invoices (id, student_id, period, amount, status)
     VALUES ($1,$2,$3,$4,'Menunggu')
     RETURNING id, student_id AS "learnerId", period, amount, status, payment_method AS "paymentMethod"`,
    [newId(), learnerId, period, amount],
  )
  res.status(201).json({ ...rows[0], amount: mapMoney(rows[0].amount), paymentMethod: rows[0].paymentMethod ?? undefined })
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
  if (rows[0].status === 'Lunas') {
    await pool.query('DELETE FROM invoice_payment_details WHERE invoice_id = $1', [req.params.id])
  }
  res.json({ ...rows[0], amount: mapMoney(rows[0].amount), paymentMethod: rows[0].paymentMethod ?? undefined })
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
    res.json({ ...rows[0], amount: mapMoney(rows[0].amount), paymentMethod })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))
