import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanDate, cleanField, cleanText, mapMoney } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireRole } from '../middleware/auth.js'
import { generateRecurringInvoices } from '../services/recurringInvoices.js'

export const invoicesRouter = Router()
const PAYMENT_METHODS = ['Cash', 'Transfer rekening', 'E-wallet']
const BILLING_TYPES = ['Harian', 'Mingguan', 'Bulanan']
const PROOF_PREFIXES = ['data:image/jpeg;base64,', 'data:image/png;base64,', 'data:image/webp;base64,']

function cleanBillingType(value) {
  const billingType = cleanText(value)
  return BILLING_TYPES.includes(billingType) ? billingType : ''
}

function cleanDueDate(value) {
  const dueDate = cleanText(value)
  return dueDate ? cleanDate(dueDate, 'Tanggal jatuh tempo') : null
}

function cleanPaymentProof(value, required) {
  const proof = cleanText(value)
  if (!proof) {
    if (required) throw Object.assign(new Error('Bukti pembayaran wajib diunggah untuk transfer rekening/e-wallet.'), { status: 400 })
    return null
  }
  if (!PROOF_PREFIXES.some((prefix) => proof.startsWith(prefix))) {
    throw Object.assign(new Error('Format bukti pembayaran tidak didukung.'), { status: 400 })
  }
  // Batas aman untuk payload JSON base64 (sekitar <= 2 MB file asli).
  if (proof.length > 3_000_000) {
    throw Object.assign(new Error('Ukuran bukti pembayaran terlalu besar.'), { status: 400 })
  }
  return proof
}

function mapInvoice(row) {
  return {
    ...row,
    amount: mapMoney(row.amount),
    paymentMethod: row.paymentMethod ?? undefined,
    paymentProof: row.paymentProof ?? undefined,
    billingType: row.billingType ?? 'Bulanan',
    dueDate: row.dueDate ?? undefined,
  }
}

function toIso(date) { return date.toISOString().slice(0, 10) }
function parseIso(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''))
  if (!m) return null
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
}
function addDays(date, days) { const d = new Date(date); d.setUTCDate(d.getUTCDate() + days); return d }
function addMonths(date, months) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1))
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(date.getUTCDate(), end))
  return d
}
function nextDate(date, billingType) {
  if (billingType === 'Harian') return addDays(date, 1)
  if (billingType === 'Mingguan') return addDays(date, 7)
  return addMonths(date, 1)
}
function anchorFrom(billingType, dueDate) {
  return parseIso(dueDate) || new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()))
}

async function upsertRecurringTemplate(client, { scope, studentId = null, billingType, amount, dueDate }) {
  const anchor = anchorFrom(billingType, dueDate)
  const nextDue = nextDate(anchor, billingType)
  const anchorIso = toIso(anchor)
  const nextIso = toIso(nextDue)
  const { rows: existing } = await client.query(
    `SELECT id FROM invoice_recurring_templates WHERE scope = $1 AND billing_type = $2 AND (($1 = 'all' AND student_id IS NULL) OR student_id = $3) LIMIT 1`,
    [scope, billingType, studentId],
  )
  if (existing[0]) {
    await client.query(
      `UPDATE invoice_recurring_templates SET amount=$2, anchor_date=$3, next_due_date=$4, active=true, updated_at=now() WHERE id=$1`,
      [existing[0].id, amount, anchorIso, nextIso],
    )
    return existing[0].id
  }
  const id = newId()
  await client.query(
    `INSERT INTO invoice_recurring_templates (id, scope, student_id, billing_type, amount, anchor_date, next_due_date, active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,true)`,
    [id, scope, studentId, billingType, amount, anchorIso, nextIso],
  )
  return id
}

invoicesRouter.post('/invoices', requireRole('admin'), asyncHandler(async (req, res) => {
  const learnerId = cleanText(req.body?.learnerId)
  const period = cleanField(req.body?.period, 40, 'Periode tagihan')
  const billingType = cleanBillingType(req.body?.billingType) || 'Bulanan'
  const dueDate = cleanDueDate(req.body?.dueDate)
  const amount = Number(req.body?.amount)
  const recurring = req.body?.recurring !== false
  if (!learnerId || !billingType || !Number.isFinite(amount) || amount < 0) {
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
    if (recurring) await upsertRecurringTemplate(client, { scope: 'student', studentId: learnerId, billingType, amount, dueDate })
    await client.query('COMMIT')
    res.status(201).json(mapInvoice({ ...rows[0], billingType, dueDate }))
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

invoicesRouter.post('/invoices/bulk', requireRole('admin'), asyncHandler(async (req, res) => {
  const scope = cleanText(req.body?.scope)
  const period = cleanField(req.body?.period, 40, 'Periode tagihan')
  const billingType = cleanBillingType(req.body?.billingType) || 'Bulanan'
  const dueDate = cleanDueDate(req.body?.dueDate)
  const amount = Number(req.body?.amount)
  const recurring = req.body?.recurring !== false
  if (scope !== 'all' || !billingType || !Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({ message: 'Data tagihan tidak lengkap.' })
  }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const students = await client.query(`SELECT id FROM students ORDER BY full_name`)
    // Siswa yang punya aturan per-siswa aktif (nominal/aturan berbeda) tidak ikut tagihan massal.
    const custom = await client.query(
      `SELECT student_id FROM invoice_recurring_templates WHERE scope='student' AND billing_type=$1 AND active=true AND student_id IS NOT NULL`,
      [billingType],
    )
    const customIds = new Set(custom.rows.map((r) => r.student_id))
    let created = 0
    let skipped = 0
    let skippedCustom = 0
    for (const student of students.rows) {
      if (customIds.has(student.id)) {
        skippedCustom += 1
        continue
      }
      const exists = await client.query(
        `SELECT i.id
         FROM invoices i
         LEFT JOIN invoice_billing_details b ON b.invoice_id = i.id
         WHERE i.student_id = $1 AND i.period = $2 AND COALESCE(b.billing_type, 'Bulanan') = $3
         LIMIT 1`,
        [student.id, period, billingType],
      )
      if (exists.rows[0]) {
        skipped += 1
        continue
      }
      const id = newId()
      await client.query(
        `INSERT INTO invoices (id, student_id, period, amount, status) VALUES ($1,$2,$3,$4,'Menunggu')`,
        [id, student.id, period, amount],
      )
      await client.query(
        `INSERT INTO invoice_billing_details (invoice_id, billing_type, due_date)
         VALUES ($1,$2,$3)
         ON CONFLICT (invoice_id) DO UPDATE SET billing_type = EXCLUDED.billing_type, due_date = EXCLUDED.due_date, updated_at = now()`,
        [id, billingType, dueDate],
      )
      created += 1
    }
    if (recurring) await upsertRecurringTemplate(client, { scope: 'all', billingType, amount, dueDate })
    await client.query('COMMIT')
    res.status(201).json({ created, skipped, skippedCustom, totalStudents: students.rows.length, recurring })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

invoicesRouter.get('/invoices/recurring', requireRole('admin'), asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT t.id, t.scope, t.student_id AS "studentId", s.full_name AS "studentName", t.billing_type AS "billingType",
           t.amount, to_char(t.anchor_date,'YYYY-MM-DD') AS "anchorDate", to_char(t.next_due_date,'YYYY-MM-DD') AS "nextDueDate", t.active
    FROM invoice_recurring_templates t
    LEFT JOIN students s ON s.id = t.student_id
    ORDER BY t.active DESC, t.billing_type, s.full_name NULLS FIRST`)
  res.json(rows.map((r) => ({ ...r, amount: mapMoney(r.amount) })))
}))

invoicesRouter.patch('/invoices/recurring/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const active = req.body?.active === true
  const { rowCount } = await pool.query(`UPDATE invoice_recurring_templates SET active=$2, updated_at=now() WHERE id=$1`, [req.params.id, active])
  if (!rowCount) return res.status(404).json({ message: 'Pengaturan tagihan otomatis tidak ditemukan.' })
  res.json({ ok: true })
}))

invoicesRouter.post('/invoices/recurring/run', requireRole('admin'), asyncHandler(async (_req, res) => {
  const result = await generateRecurringInvoices(new Date())
  res.json(result)
}))

invoicesRouter.put('/invoices/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const learnerId = cleanText(req.body?.learnerId)
  const period = cleanField(req.body?.period, 40, 'Periode tagihan')
  const billingType = cleanBillingType(req.body?.billingType) || 'Bulanan'
  const dueDate = cleanDueDate(req.body?.dueDate)
  const amount = Number(req.body?.amount)
  if (!learnerId || !billingType || !Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({ message: 'Data tagihan tidak lengkap.' })
  }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(
      `UPDATE invoices
       SET student_id = $2, period = $3, amount = $4
       WHERE id = $1
       RETURNING id, student_id AS "learnerId", period, amount, status, payment_method AS "paymentMethod"`,
      [req.params.id, learnerId, period, amount],
    )
    if (!rows[0]) {
      await client.query('ROLLBACK')
      return res.status(404).json({ message: 'Tagihan tidak ditemukan.' })
    }
    await client.query(
      `INSERT INTO invoice_billing_details (invoice_id, billing_type, due_date)
       VALUES ($1,$2,$3)
       ON CONFLICT (invoice_id) DO UPDATE SET billing_type = EXCLUDED.billing_type, due_date = EXCLUDED.due_date, updated_at = now()`,
      [req.params.id, billingType, dueDate],
    )
    const detail = await client.query(`SELECT proof_data AS \"paymentProof\" FROM invoice_payment_details WHERE invoice_id = $1`, [req.params.id])
    await client.query('COMMIT')
    res.json(mapInvoice({ ...rows[0], billingType, dueDate, paymentProof: detail.rows[0]?.paymentProof ?? null }))
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

invoicesRouter.delete('/invoices/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('DELETE FROM invoice_billing_details WHERE invoice_id = $1', [req.params.id])
    await client.query('DELETE FROM invoice_payment_details WHERE invoice_id = $1', [req.params.id])
    const { rowCount } = await client.query('DELETE FROM invoices WHERE id = $1', [req.params.id])
    await client.query('COMMIT')
    if (!rowCount) return res.status(404).json({ message: 'Tagihan tidak ditemukan.' })
    res.json({ ok: true })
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
  if (rows[0].status !== 'Lunas') {
    await pool.query('DELETE FROM invoice_payment_details WHERE invoice_id = $1', [req.params.id])
  }
  const detail = await pool.query(`SELECT proof_data AS "paymentProof" FROM invoice_payment_details WHERE invoice_id = $1`, [req.params.id])
  res.json(mapInvoice({ ...rows[0], ...billing.rows[0], paymentProof: detail.rows[0]?.paymentProof ?? null }))
}))

invoicesRouter.post('/invoices/:id/confirm-payment', requireRole('siswa'), asyncHandler(async (req, res) => {
  const paymentMethod = cleanText(req.body?.paymentMethod)
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ message: 'Metode pembayaran tidak valid.' })
  }
  // Kompatibilitas DB lama: constraint invoices.payment_method bisa masih versi lama.
  // Metode asli disimpan di invoice_payment_details.method (tanpa CHECK ketat) dan dibaca via COALESCE.
  const legacyStoredMethod = paymentMethod === 'Cash' ? 'Cash' : 'Transfer'
  const proof = cleanPaymentProof(req.body?.paymentProof, paymentMethod !== 'Cash')

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(`
      UPDATE invoices i
      SET status = 'Menunggu verifikasi', payment_method = $3
      FROM students s
      WHERE i.id = $1 AND i.student_id = s.id AND lower(s.email) = $2
      RETURNING i.id, i.student_id AS "learnerId", i.period, i.amount, i.status, i.payment_method AS "paymentMethod"
    `, [req.params.id, req.user.email.toLowerCase(), legacyStoredMethod])
    if (!rows[0]) {
      await client.query('ROLLBACK')
      return res.status(404).json({ message: 'Tagihan tidak ditemukan.' })
    }
    const billing = await client.query(
      `SELECT billing_type AS "billingType", to_char(due_date, 'YYYY-MM-DD') AS "dueDate" FROM invoice_billing_details WHERE invoice_id = $1`,
      [req.params.id],
    )
    const row = { ...rows[0], ...billing.rows[0], paymentMethod, paymentProof: proof }
    if (paymentMethod === 'Cash') {
      await client.query('DELETE FROM invoice_payment_details WHERE invoice_id = $1', [req.params.id])
    } else {
      await client.query(`
        INSERT INTO invoice_payment_details (invoice_id, method, proof_data)
        VALUES ($1, $2, $3)
        ON CONFLICT (invoice_id) DO UPDATE SET method = EXCLUDED.method, proof_data = EXCLUDED.proof_data, updated_at = now()
      `, [req.params.id, paymentMethod, proof])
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
