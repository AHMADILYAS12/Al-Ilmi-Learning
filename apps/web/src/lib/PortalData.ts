import type { Session } from './Auth'

export type Learner = {
  id: string
  name: string
  email: string
  level: string
}

export type Lesson = {
  id: string
  day: string
  time: string
  level: string
  subject: string
  tutor: string
}

export type Attendance = {
  lessonId: string
  learnerId: string
  date?: string
  status: 'Hadir' | 'Izin' | 'Tidak hadir' | 'Belum diisi'
}

export type LearningNote = {
  id: string
  learnerId: string
  date: string
  text: string
}

export type StudentGrade = {
  id: string
  learnerId: string
  lessonId: string
  assessment: string
  score: number
  date: string
}

export type Announcement = {
  id: string
  title: string
  message: string
  date: string
  audience: 'all' | 'admin' | 'tutor' | 'siswa'
}

export type PaymentMethod = 'Cash' | 'Transfer'

export type Invoice = {
  id: string
  learnerId: string
  period: string
  amount: number
  status: 'Lunas' | 'Menunggu' | 'Menunggu verifikasi'
  paymentMethod?: PaymentMethod
}

export type Expense = {
  id: string
  description: string
  date: string
  amount: number
}

export type PortalData = {
  learners: Learner[]
  lessons: Lesson[]
  attendance: Attendance[]
  notes: LearningNote[]
  grades?: StudentGrade[]
  announcements?: Announcement[]
  invoices: Invoice[]
  expenses: Expense[]
}

const STORAGE_KEY = 'alilmi-portal-data'

const knownDemoLearners: Learner[] = [
  { id: 'learner-1', name: 'Nadia Putri', email: 'nadia@example.test', level: 'SD kelas 5' },
  { id: 'learner-2', name: 'Dimas Arya', email: 'dimas@example.test', level: 'SD kelas 5' },
  { id: 'learner-3', name: 'Alya Safitri', email: 'alya@example.test', level: 'SD kelas 6' },
  { id: 'learner-4', name: 'Siti Rahma', email: 'siti@example.test', level: 'SD kelas 6' },
  { id: 'learner-5', name: 'Farhan Akbar', email: 'farhan@example.test', level: 'SMP kelas 7' },
  { id: 'learner-6', name: 'Salsabila Putri', email: 'salsa@example.test', level: 'SMP kelas 7' },
  { id: 'learner-7', name: 'Rafi Pratama', email: 'rafi@example.test', level: 'SMP kelas 8' },
  { id: 'learner-8', name: 'Kirana Aulia', email: 'kirana@example.test', level: 'SMP kelas 8' },
  { id: 'learner-9', name: 'Aditya Ramadhan', email: 'aditya@example.test', level: 'SMP kelas 9' },
  { id: 'learner-10', name: 'Nabila Zahra', email: 'nabila@example.test', level: 'SMP kelas 9' },
  { id: 'learner-11', name: 'Yusuf Maulana', email: 'yusuf@example.test', level: 'SMP kelas 9' },
  { id: 'learner-12', name: 'Zahra Amalia', email: 'zahra@example.test', level: 'SMP kelas 9' },
]

const demoClassGroups = [
  { level: 'TK', count: 13, day: 'Senin', time: '09.00-10.00', subject: 'Calistung' },
  { level: 'SD kelas 1', count: 16, day: 'Senin', time: '10.30-11.30', subject: 'Matematika Dasar' },
  { level: 'SD kelas 2', count: 18, day: 'Senin', time: '13.00-14.00', subject: 'Bahasa Indonesia' },
  { level: 'SD kelas 3', count: 19, day: 'Selasa', time: '09.00-10.00', subject: 'Matematika' },
  { level: 'SD kelas 4', count: 21, day: 'Selasa', time: '13.00-14.00', subject: 'IPA' },
  { level: 'SD kelas 5', count: 23, day: 'Rabu', time: '13.00-14.00', subject: 'Matematika' },
  { level: 'SD kelas 6', count: 25, day: 'Rabu', time: '15.00-16.00', subject: 'Bahasa Indonesia' },
  { level: 'SMP kelas 7', count: 23, day: 'Kamis', time: '13.00-14.00', subject: 'Matematika' },
  { level: 'SMP kelas 8', count: 21, day: 'Kamis', time: '15.00-16.00', subject: 'IPA' },
  { level: 'SMP kelas 9', count: 21, day: 'Jumat', time: '13.00-14.00', subject: 'Bahasa Inggris' },
]

const generatedFirstNames = ['Aisyah', 'Bima', 'Citra', 'Dewi', 'Eka', 'Fajar', 'Galih', 'Hana', 'Indra', 'Jihan', 'Kevin', 'Laila', 'Mahesa', 'Nadine', 'Oki', 'Putra', 'Qori', 'Rendra', 'Salma', 'Tegar', 'Umi', 'Vania', 'Wira', 'Xaver', 'Yuni', 'Zaki']
const generatedLastNames = ['Ananda', 'Baskara', 'Cahyani', 'Damara', 'Effendi', 'Firmansyah', 'Gunawan', 'Halim', 'Iskandar', 'Jatmiko', 'Kusuma', 'Lesmana', 'Mahardika', 'Nugraha', 'Permana', 'Prasetyo', 'Qadri', 'Ramadhan', 'Saputra', 'Setiawan', 'Utami', 'Wijaya', 'Yulianto', 'Zulfikar']
let generatedLearnerNumber = 13

const demoLearners: Learner[] = demoClassGroups.flatMap((group) => {
  const knownInGroup = knownDemoLearners.filter((learner) => learner.level === group.level)
  const generated = Array.from({ length: group.count - knownInGroup.length }, () => {
    const number = generatedLearnerNumber++
    const nameIndex = number - 13
    const name = `${generatedFirstNames[nameIndex % generatedFirstNames.length]} ${generatedLastNames[Math.floor(nameIndex / generatedFirstNames.length) % generatedLastNames.length]}`
    return {
      id: `learner-${number}`,
      name,
      email: `murid${String(number).padStart(3, '0')}@example.test`,
      level: group.level,
    }
  })
  return [...knownInGroup, ...generated]
})

const demoLessons: Lesson[] = demoClassGroups.map((group, index) => ({
  id: `lesson-${index + 1}`,
  day: group.day,
  time: group.time,
  level: group.level,
  subject: group.subject,
  tutor: 'Tutor Demo',
}))

const demoMonths = [
  { key: '2026-08', period: 'Agustus 2026', dates: ['05', '12', '19', '26'] },
  { key: '2026-09', period: 'September 2026', dates: ['02', '09', '16', '23'] },
  { key: '2026-10', period: 'Oktober 2026', dates: ['07', '14', '21', '28'] },
  { key: '2026-11', period: 'November 2026', dates: ['04', '11', '18', '25'] },
  { key: '2026-12', period: 'Desember 2026', dates: [] },
]

const demoAttendance: Attendance[] = demoLearners.flatMap((learner, learnerIndex) => {
  const lesson = demoLessons.find((item) => item.level === learner.level)!
  return demoMonths.slice(0, 4).map((month, monthIndex) => ({
    lessonId: lesson.id,
    learnerId: learner.id,
    date: `${month.key}-${month.dates[(learnerIndex + monthIndex) % month.dates.length]}`,
    status: (learnerIndex + monthIndex) % 11 === 0 ? 'Izin' as const : 'Hadir' as const,
  }))
})

const demoInvoices: Invoice[] = [...demoLearners.flatMap((learner, learnerIndex) => demoMonths.map((month, monthIndex) => {
  const baseAmount = learner.level.startsWith('SD') ? 350000 : learner.level.startsWith('SMP') ? 400000 : 450000
  const status: Invoice['status'] = monthIndex === 4
    ? learnerIndex % 4 === 0 ? 'Menunggu verifikasi' : learnerIndex % 3 === 0 ? 'Lunas' : 'Menunggu'
    : monthIndex === 3 && learnerIndex % 4 === 0 ? 'Menunggu' : 'Lunas'
  return {
    id: `invoice-${learner.id}-${month.key}`,
    learnerId: learner.id,
    period: month.period,
    amount: baseAmount,
    status,
  }
})), {
  id: 'invoice-nadia-2027-01',
  learnerId: 'learner-1',
  period: 'Januari 2027',
  amount: 350000,
  status: 'Menunggu',
}]

const demoExpenses: Expense[] = [
  { id: 'expense-aug-1', description: 'Modul belajar SD', date: '2026-08-03', amount: 420000 },
  { id: 'expense-aug-2', description: 'Internet kelas online', date: '2026-08-15', amount: 350000 },
  { id: 'expense-aug-3', description: 'Alat tulis dan papan belajar', date: '2026-08-24', amount: 275000 },
  { id: 'expense-sep-1', description: 'Modul belajar SMP', date: '2026-09-04', amount: 510000 },
  { id: 'expense-sep-2', description: 'Internet kelas online', date: '2026-09-15', amount: 350000 },
  { id: 'expense-sep-3', description: 'Perawatan ruang belajar', date: '2026-09-26', amount: 600000 },
  { id: 'expense-oct-1', description: 'Buku latihan SMP', date: '2026-10-05', amount: 680000 },
  { id: 'expense-oct-2', description: 'Internet kelas online', date: '2026-10-15', amount: 350000 },
  { id: 'expense-oct-3', description: 'Perlengkapan kelas', date: '2026-10-25', amount: 325000 },
  { id: 'expense-nov-1', description: 'Cetak evaluasi belajar', date: '2026-11-03', amount: 390000 },
  { id: 'expense-nov-2', description: 'Internet kelas online', date: '2026-11-15', amount: 350000 },
  { id: 'expense-nov-3', description: 'Perawatan ruang belajar', date: '2026-11-24', amount: 450000 },
  { id: 'expense-dec-1', description: 'Paket modul Desember', date: '2026-12-01', amount: 540000 },
  { id: 'expense-dec-2', description: 'Internet kelas online', date: '2026-12-01', amount: 350000 },
]

const demoGrades: StudentGrade[] = demoLearners.flatMap((learner, index) => {
  const lesson = demoLessons.find((item) => item.level === learner.level)
  if (!lesson) return []
  return [{
    id: `demo-grade-${learner.id}`,
    learnerId: learner.id,
    lessonId: lesson.id,
    assessment: `Evaluasi materi ${lesson.subject}`,
    score: 65 + ((index * 7) % 36),
    date: `2026-11-${String(1 + (index % 28)).padStart(2, '0')}`,
  }]
})

const demoAnnouncements: Announcement[] = [{ id: 'announcement-demo-start', title: 'Selamat datang di portal Al-Ilmi', message: 'Periksa jadwal, nilai, tagihan, dan catatan belajar secara berkala melalui akun Anda.', date: '2026-12-01', audience: 'all' }]

const sampleData: PortalData = {
  learners: demoLearners,
  lessons: demoLessons,
  attendance: demoAttendance,
  notes: demoLearners.map((learner, index) => ({
    id: `note-${learner.id}`,
    learnerId: learner.id,
    date: `2026-11-${String(24 - (index % 12)).padStart(2, '0')}`,
    text: `Perkembangan ${learner.name.split(' ')[0]} baik. Materi ${learner.level} sudah dipelajari dan latihan berikutnya akan dibahas pada pertemuan mendatang.`,
  })),
  grades: demoGrades,
  announcements: demoAnnouncements,
  invoices: demoInvoices,
  expenses: demoExpenses,
}

function isPortalData(value: unknown): value is PortalData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<PortalData>
  return Array.isArray(data.learners) && Array.isArray(data.lessons) && Array.isArray(data.attendance)
    && Array.isArray(data.notes) && Array.isArray(data.invoices)
}

function isOriginalSeed(data: PortalData) {
  return data.learners.length === 2
    && data.learners.some((learner) => learner.id === 'learner-1' && learner.email === 'nadia@example.test')
    && data.learners.some((learner) => learner.id === 'learner-2' && learner.email === 'rafi@example.test')
    && data.lessons.length === 3
    && data.lessons.some((lesson) => lesson.id === 'lesson-1')
    && data.attendance.length === 0
    && data.notes.length === 0
    && data.invoices.length === 2
    && (!data.expenses || data.expenses.length === 0)
}

function isPreviousDemoSeed(data: PortalData) {
  const previousLessonLevels = ['SD kelas 5', 'SD kelas 6', 'SMP kelas 7', 'SMP kelas 8', 'SMA kelas 10', 'SMA kelas 11']
  const learnersAreUntouched = data.learners.length === knownDemoLearners.length
    && knownDemoLearners.every((expected) => data.learners.some((learner) =>
      learner.id === expected.id && learner.name === expected.name && learner.email === expected.email && learner.level === expected.level,
    ))
  const lessonsAreUntouched = data.lessons.length === previousLessonLevels.length
    && previousLessonLevels.every((level, index) => data.lessons.some((lesson) => lesson.id === `lesson-${index + 1}` && lesson.level === level))
  const invoicesAreUntouched = knownDemoLearners.every((learner, learnerIndex) => demoMonths.every((month, monthIndex) => {
    const invoice = data.invoices.find((item) => item.id === `invoice-${learner.id}-${month.key}`)
    const amount = learner.level.startsWith('SD') ? 350000 : learner.level.startsWith('SMP') ? 400000 : 450000
    const status: Invoice['status'] = monthIndex === 4
      ? learnerIndex % 4 === 0 ? 'Menunggu verifikasi' : learnerIndex % 3 === 0 ? 'Lunas' : 'Menunggu'
      : monthIndex === 3 && learnerIndex % 4 === 0 ? 'Menunggu' : 'Lunas'
    return invoice?.learnerId === learner.id && invoice.period === month.period && invoice.amount === amount && invoice.status === status
  }))

  return learnersAreUntouched && lessonsAreUntouched && invoicesAreUntouched
    && data.attendance.length === 192 && data.notes.length === 12 && data.invoices.length === 60
    && data.expenses?.length === 14
}

export function getPortalData(session?: Session | null): PortalData {
  let data = sampleData
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (isPortalData(stored)) {
      data = { ...stored, expenses: Array.isArray(stored.expenses) ? stored.expenses : [], grades: Array.isArray(stored.grades) ? stored.grades : [], announcements: Array.isArray(stored.announcements) ? stored.announcements : [] }
      if (isOriginalSeed(data) || isPreviousDemoSeed(data)) {
        data = sampleData
        savePortalData(data)
      }
    }
  } catch {
    // Data rusak akan diganti dengan data demo yang dapat dipakai.
  }

  const hasOutOfRangeLevels = data.learners.some((learner) => learner.level.startsWith('SMA'))
    || data.lessons.some((lesson) => lesson.level.startsWith('SMA'))
  if (hasOutOfRangeLevels) {
    data = {
      ...data,
      learners: data.learners.map((learner) => learner.level.startsWith('SMA') ? { ...learner, level: 'SMP kelas 9' } : learner),
      lessons: data.lessons.map((lesson) => lesson.level.startsWith('SMA') ? { ...lesson, level: 'SMP kelas 9' } : lesson),
    }
    savePortalData(data)
  }

  if (!data.grades?.length && data.learners.length) {
    const demoIds = new Set(demoLearners.map((learner) => learner.id))
    const grades = data.learners.flatMap((learner, index) => {
      if (!demoIds.has(learner.id)) return []
      const lesson = data.lessons.find((item) => item.level === learner.level)
      if (!lesson) return []
      return [{
        id: `demo-grade-${learner.id}`,
        learnerId: learner.id,
        lessonId: lesson.id,
        assessment: `Evaluasi materi ${lesson.subject}`,
        score: 65 + ((index * 7) % 36),
        date: `2026-11-${String(1 + (index % 28)).padStart(2, '0')}`,
      }]
    })
    data = { ...data, grades }
    savePortalData(data)
  }

  if (!data.announcements?.length) {
    data = { ...data, announcements: demoAnnouncements }
    savePortalData(data)
  }

  const nadia = data.learners.find((learner) => learner.email.toLowerCase() === 'nadia@example.test')
  if (nadia && !data.invoices.some((invoice) => invoice.learnerId === nadia.id && invoice.period === 'Januari 2027')) {
    data = {
      ...data,
      invoices: [...data.invoices, {
        id: 'invoice-nadia-2027-01',
        learnerId: nadia.id,
        period: 'Januari 2027',
        amount: 350000,
        status: 'Menunggu',
      }],
    }
    savePortalData(data)
  }

  if (session?.role === 'siswa' && !data.learners.some((learner) => learner.email === session.email)) {
    data = {
      ...data,
      learners: [...data.learners, {
        id: `learner-${Date.now()}`,
        name: session.name,
        email: session.email,
        level: 'Belum dipilih',
      }],
    }
    savePortalData(data)
  }
  return data
}

export function savePortalData(data: PortalData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resetPortalData(): PortalData {
  localStorage.removeItem(STORAGE_KEY)
  return JSON.parse(JSON.stringify(sampleData)) as PortalData
}

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)
}
