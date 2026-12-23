import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { auth } from './middleware/auth.js'
import { rateLimit } from './middleware/rateLimit.js'
import { securityHeaders } from './middleware/security.js'
import { requireCsrfToken } from './middleware/csrf.js'
import { auditMiddleware, authAuditMiddleware } from './middleware/audit.js'
import { ensureAuditSchema } from './services/auditSchema.js'
import { ensureDemoSeed } from './services/demoSeed.js'
import { ensureChatSchema } from './services/chatSchema.js'
import { ensurePaymentSchema } from './services/paymentSchema.js'
import { ensureAuthSchema } from './services/authSchema.js'
import { startRecurringInvoiceScheduler } from './services/recurringInvoices.js'
import { healthRouter } from './routes/health.js'
import { authRouter } from './routes/auth.js'
import { accountRouter } from './routes/account.js'
import { portalRouter } from './routes/portal.js'
import { studentsRouter } from './routes/students.js'
import { tutorsRouter } from './routes/tutors.js'
import { lessonsRouter } from './routes/lessons.js'
import { invoicesRouter } from './routes/invoices.js'
import { expensesRouter } from './routes/expenses.js'
import { announcementsRouter } from './routes/announcements.js'
import { adminRouter } from './routes/admin.js'
import { attendanceRouter } from './routes/attendance.js'
import { notesRouter } from './routes/notes.js'
import { gradesRouter } from './routes/grades.js'
import { chatRouter } from './routes/chat.js'
import { auditRouter } from './routes/audit.js'

const app = express()
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 })
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }))
app.use(securityHeaders)
app.use(express.json({ limit: '4mb' }))
app.use(auth)
app.use(requireCsrfToken)
app.use(auditMiddleware)
app.use(authAuditMiddleware)
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)
app.use('/api/auth/google', authLimiter)
app.use('/api/auth/change-password', authLimiter)

app.use('/api', healthRouter)
app.use('/api', authRouter)
app.use('/api', accountRouter)
app.use('/api', portalRouter)
app.use('/api', studentsRouter)
app.use('/api', tutorsRouter)
app.use('/api', lessonsRouter)
app.use('/api', invoicesRouter)
app.use('/api', expensesRouter)
app.use('/api', announcementsRouter)
app.use('/api', adminRouter)
app.use('/api', attendanceRouter)
app.use('/api', notesRouter)
app.use('/api', gradesRouter)
app.use('/api', chatRouter)
app.use('/api', auditRouter)

app.use((error, _request, response, _next) => {
  if (error?.code === '23505') return response.status(409).json({ message: 'Data duplikat atau sudah ada.' })
  if (error?.code === '23514' || error?.code === '23503') return response.status(400).json({ message: 'Data tidak sesuai dengan aturan database.' })
  if (error?.retryAfter) response.set('Retry-After', String(error.retryAfter))
  if (error?.status) return response.status(error.status).json({ message: error.message })
  console.error(error)
  response.status(500).json({ message: 'Terjadi kesalahan pada server.' })
})

const port = Number(process.env.PORT ?? 3000)
Promise.resolve()
  .then(() => ensureAuthSchema())
  .then(() => ensureChatSchema())
  .then(() => ensurePaymentSchema())
  .then(() => ensureAuditSchema())
  .then(() => ensureDemoSeed())
  .then(() => startRecurringInvoiceScheduler())
  .catch((error) => console.error('Gagal menyiapkan data awal:', error.message))
  .finally(() => {
    app.listen(port, () => console.log(`API Al-Ilmi berjalan di http://localhost:${port}`))
  })
