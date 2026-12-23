import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { mapLesson, mapMoney } from '../lib/format.js'
import { requireAuth } from '../middleware/auth.js'

export const portalRouter = Router()

async function loadPortalData() {
  const [learners, lessons, attendance, notes, grades, invoices, expenses, announcements] = await Promise.all([
    pool.query(`SELECT id, full_name AS name, email, level FROM students ORDER BY level, full_name`),
    pool.query(`
      SELECT l.id, l.day, l.start_time, l.end_time, l.level, l.subject, u.full_name AS tutor_name
      FROM lessons l LEFT JOIN tutors t ON t.id = l.tutor_id LEFT JOIN users u ON u.id = t.user_id
      ORDER BY CASE l.day WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 ELSE 9 END, l.start_time, l.level
    `),
    pool.query(`SELECT lesson_id AS "lessonId", student_id AS "learnerId", to_char(attendance_date, 'YYYY-MM-DD') AS date, status FROM attendance`),
    pool.query(`SELECT id, student_id AS "learnerId", to_char(note_date, 'YYYY-MM-DD') AS date, body AS text FROM learning_notes ORDER BY note_date DESC, created_at DESC`),
    pool.query(`SELECT id, student_id AS "learnerId", lesson_id AS "lessonId", assessment, score, to_char(assessed_on, 'YYYY-MM-DD') AS date FROM grades ORDER BY assessed_on DESC, created_at DESC`),
    pool.query(`SELECT i.id, i.student_id AS "learnerId", i.period, i.amount, i.status, COALESCE(pd.method, i.payment_method) AS "paymentMethod", pd.proof_data AS "paymentProof", COALESCE(bd.billing_type, 'Bulanan') AS "billingType", to_char(bd.due_date, 'YYYY-MM-DD') AS "dueDate" FROM invoices i LEFT JOIN invoice_payment_details pd ON pd.invoice_id = i.id LEFT JOIN invoice_billing_details bd ON bd.invoice_id = i.id ORDER BY i.created_at DESC`),
    pool.query(`SELECT id, description, to_char(expense_date, 'YYYY-MM-DD') AS date, amount FROM expenses ORDER BY expense_date DESC, created_at DESC`),
    pool.query(`SELECT id, title, message, to_char(published_at, 'YYYY-MM-DD') AS date, audience FROM announcements ORDER BY published_at DESC`),
  ])

  return {
    learners: learners.rows,
    lessons: lessons.rows.map(mapLesson),
    attendance: attendance.rows,
    notes: notes.rows,
    grades: grades.rows.map((g) => ({ ...g, score: mapMoney(g.score) })),
    invoices: invoices.rows.map((i) => ({ ...i, amount: mapMoney(i.amount), paymentMethod: i.paymentMethod ?? undefined, paymentProof: i.paymentProof ?? undefined })),
    expenses: expenses.rows.map((e) => ({ ...e, amount: mapMoney(e.amount) })),
    announcements: announcements.rows,
  }
}

portalRouter.get('/portal', requireAuth, asyncHandler(async (req, res) => {
  const data = await loadPortalData()
  const role = req.user.role
  if (role === 'admin') return res.json(data)

  if (role === 'tutor') {
    const tutorRes = await pool.query('SELECT full_name FROM users WHERE id = $1', [req.user.id])
    const tutorName = tutorRes.rows[0]?.full_name
    const lessons = data.lessons.filter((l) => l.tutor === tutorName)
    const levels = new Set(lessons.map((l) => l.level))
    const learners = data.learners.filter((l) => levels.has(l.level) || l.level === 'Belum dipilih')
    const learnerIds = new Set(learners.map((l) => l.id))
    const lessonIds = new Set(lessons.map((l) => l.id))
    return res.json({
      ...data,
      lessons,
      learners,
      attendance: data.attendance.filter((a) => lessonIds.has(a.lessonId)),
      notes: data.notes.filter((n) => learnerIds.has(n.learnerId)),
      grades: data.grades.filter((g) => learnerIds.has(g.learnerId)),
      invoices: [],
      expenses: [],
      announcements: data.announcements.filter((a) => a.audience === 'all' || a.audience === 'tutor'),
    })
  }

  const studentRes = await pool.query('SELECT id, level FROM students WHERE user_id = $1', [req.user.id])
  const student = studentRes.rows[0]
  if (!student) {
    return res.json({ ...data, learners: [], lessons: [], attendance: [], notes: [], grades: [], invoices: [], expenses: [], announcements: data.announcements.filter((a) => a.audience === 'all' || a.audience === 'siswa') })
  }
  const lessons = data.lessons.filter((l) => student.level === 'Belum dipilih' || l.level === student.level)
  const lessonIds = new Set(lessons.map((l) => l.id))
  return res.json({
    ...data,
    learners: data.learners.filter((l) => l.id === student.id),
    lessons,
    attendance: data.attendance.filter((a) => a.learnerId === student.id && lessonIds.has(a.lessonId)),
    notes: data.notes.filter((n) => n.learnerId === student.id),
    grades: data.grades.filter((g) => g.learnerId === student.id),
    invoices: data.invoices.filter((i) => i.learnerId === student.id),
    expenses: [],
    announcements: data.announcements.filter((a) => a.audience === 'all' || a.audience === 'siswa'),
  })
}))
