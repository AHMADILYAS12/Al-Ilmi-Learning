import { pool } from '../db.js'
import { newId } from '../lib/auth.js'

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

function toIso(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())).toISOString().slice(0, 10)
}
function parseIso(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value))
  if (!m) return null
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  return toIso(d) === value ? d : null
}
function addDays(date, days) { const d = new Date(date); d.setUTCDate(d.getUTCDate() + days); return d }
function addMonths(date, months) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1))
  // keep day-of-month when possible, else clamp to month end
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(date.getUTCDate(), end))
  return d
}
function startOfWeekMonday(date) {
  const d = new Date(date)
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() - (day - 1))
  return d
}
function nextDate(date, billingType) {
  if (billingType === 'Harian') return addDays(date, 1)
  if (billingType === 'Mingguan') return addDays(date, 7)
  return addMonths(date, 1)
}
export function periodForDate(date, billingType) {
  if (billingType === 'Harian') return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
  if (billingType === 'Bulanan') return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
  const start = startOfWeekMonday(date)
  const end = addDays(start, 6)
  const sameMonth = start.getUTCMonth() === end.getUTCMonth()
  const startLabel = `${start.getUTCDate()}${sameMonth ? '' : ` ${MONTHS[start.getUTCMonth()]}`}`
  return `Minggu ${startLabel}-${end.getUTCDate()} ${MONTHS[end.getUTCMonth()]} ${end.getUTCFullYear()}`
}

async function invoiceExists(client, studentId, period, billingType) {
  const { rows } = await client.query(
    `SELECT i.id FROM invoices i LEFT JOIN invoice_billing_details b ON b.invoice_id = i.id
     WHERE i.student_id = $1 AND i.period = $2 AND COALESCE(b.billing_type,'Bulanan') = $3 LIMIT 1`,
    [studentId, period, billingType],
  )
  return Boolean(rows[0])
}

async function createInvoice(client, { studentId, period, amount, billingType, dueDate }) {
  if (await invoiceExists(client, studentId, period, billingType)) return false
  const id = newId()
  await client.query(`INSERT INTO invoices (id, student_id, period, amount, status) VALUES ($1,$2,$3,$4,'Menunggu')`, [id, studentId, period, amount])
  await client.query(
    `INSERT INTO invoice_billing_details (invoice_id, billing_type, due_date) VALUES ($1,$2,$3)
     ON CONFLICT (invoice_id) DO UPDATE SET billing_type = EXCLUDED.billing_type, due_date = EXCLUDED.due_date, updated_at = now()`,
    [id, billingType, dueDate],
  )
  return true
}

export async function generateRecurringInvoices(now = new Date()) {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const client = await pool.connect()
  let created = 0
  try {
    await client.query('BEGIN')
    const { rows: templates } = await client.query(`SELECT * FROM invoice_recurring_templates WHERE active = true AND next_due_date <= $1 ORDER BY created_at`, [toIso(today)])
    for (const tpl of templates) {
      let due = parseIso(tpl.next_due_date) || today
      let guard = 0
      while (due <= today && guard < 370) {
        const period = periodForDate(due, tpl.billing_type)
        const dueIso = toIso(due)
        const targets = tpl.scope === 'all'
          ? (await client.query(`SELECT id FROM students ORDER BY full_name`)).rows
          : [{ id: tpl.student_id }].filter((s) => s.id)
        const customIds = tpl.scope === 'all'
          ? new Set((await client.query(
              `SELECT student_id FROM invoice_recurring_templates WHERE scope='student' AND active=true AND student_id IS NOT NULL`
            )).rows.map((r) => r.student_id))
          : null
        for (const student of targets) {
          // Siswa dengan pengaturan tagihan otomatis per-siswa (pembayaran berbeda) tidak ditimpa tagihan massal.
          if (customIds?.has(student.id)) continue
          const made = await createInvoice(client, { studentId: student.id, period, amount: tpl.amount, billingType: tpl.billing_type, dueDate: dueIso })
          if (made) created += 1
        }
        due = nextDate(due, tpl.billing_type)
        guard += 1
      }
      await client.query(`UPDATE invoice_recurring_templates SET next_due_date = $2, updated_at = now() WHERE id = $1`, [tpl.id, toIso(due)])
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
  return { created }
}

export function startRecurringInvoiceScheduler() {
  const run = () => { void generateRecurringInvoices().catch((e) => console.error('Gagal membuat tagihan otomatis:', e.message)) }
  run()
  const timer = setInterval(run, 6 * 60 * 60 * 1000) // cek tiap 6 jam
  timer.unref?.()
}
