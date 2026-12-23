import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanDate, cleanField, mapMoney } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const expensesRouter = Router()

expensesRouter.post('/expenses', requireRole('admin'), asyncHandler(async (req, res) => {
  const description = cleanField(req.body?.description, 500, 'Deskripsi pengeluaran')
  const date = cleanDate(req.body?.date, 'Tanggal pengeluaran')
  const amount = Number(req.body?.amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Data pengeluaran tidak lengkap.' })
  }
  const { rows } = await pool.query(
    `INSERT INTO expenses (id, description, expense_date, amount) VALUES ($1,$2,$3,$4)
     RETURNING id, description, to_char(expense_date, 'YYYY-MM-DD') AS date, amount`,
    [newId(), description, date, amount],
  )
  res.status(201).json({ ...rows[0], amount: mapMoney(rows[0].amount) })
}))

expensesRouter.put('/expenses/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const description = cleanField(req.body?.description, 500, 'Deskripsi pengeluaran')
  const date = cleanDate(req.body?.date, 'Tanggal pengeluaran')
  const amount = Number(req.body?.amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Data pengeluaran tidak lengkap.' })
  }
  const { rows } = await pool.query(
    `UPDATE expenses
     SET description = $2, expense_date = $3, amount = $4
     WHERE id = $1
     RETURNING id, description, to_char(expense_date, 'YYYY-MM-DD') AS date, amount`,
    [req.params.id, description, date, amount],
  )
  if (!rows[0]) return res.status(404).json({ message: 'Pengeluaran tidak ditemukan.' })
  res.json({ ...rows[0], amount: mapMoney(rows[0].amount) })
}))

expensesRouter.delete('/expenses/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM expenses WHERE id = $1', [req.params.id])
  if (!rowCount) return res.status(404).json({ message: 'Pengeluaran tidak ditemukan.' })
  res.json({ ok: true })
}))
