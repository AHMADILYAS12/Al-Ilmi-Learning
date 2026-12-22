import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText, mapMoney } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'

export const expensesRouter = Router()

expensesRouter.post('/expenses', requireRole('admin'), asyncHandler(async (req, res) => {
  const description = cleanText(req.body?.description)
  const date = cleanText(req.body?.date)
  const amount = Number(req.body?.amount)
  if (!description || !date || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Data pengeluaran tidak lengkap.' })
  }
  const { rows } = await pool.query(
    `INSERT INTO expenses (id, description, expense_date, amount) VALUES ($1,$2,$3,$4)
     RETURNING id, description, to_char(expense_date, 'YYYY-MM-DD') AS date, amount`,
    [newId(), description, date, amount],
  )
  res.status(201).json({ ...rows[0], amount: mapMoney(rows[0].amount) })
}))
