import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'

export const healthRouter = Router()

healthRouter.get('/health', asyncHandler(async (_req, res) => {
  const result = await pool.query('SELECT current_database() AS database, version() AS version')
  res.json({ status: 'ok', database: result.rows[0].database, postgres: result.rows[0].version })
}))
