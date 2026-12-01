import { createContext, useContext, useState, type FormEvent, type ReactNode } from 'react'
import { createTutorAccount, getSession, getTutorAccounts, type Session } from '../../lib/Auth'
import { getPortalData, resetPortalData, savePortalData, type PortalData } from '../../lib/PortalData'
import type { Announcement } from '../../lib/PortalData'

export type NewLearner = { name: string; email: string; level: string }
export type NewLesson = { day: string; time: string; level: string; subject: string; tutor: string }
export type NewInvoice = { learnerId: string; period: string; amount: number }
export type NewExpense = { description: string; date: string; amount: number }
export type NewTutor = { name: string; email: string; password: string }

type AdminDataValue = {
  data: PortalData
  tutors: Session[]
  message: string
  setMessage: (message: string) => void
  addLearner: (learner: NewLearner) => boolean
  updateLearnerLevel: (id: string, level: string) => void
  deleteLearner: (id: string) => void
  addTutor: (tutor: NewTutor) => boolean
  addLesson: (lesson: NewLesson) => boolean
  deleteLesson: (id: string) => void
  toggleInvoice: (id: string) => void
  addInvoice: (invoice: NewInvoice) => boolean
  addExpense: (expense: NewExpense) => boolean
  addAnnouncement: (announcement: Pick<Announcement, 'title' | 'message' | 'audience'>) => boolean
  resetDemoData: () => void
}

const AdminDataContext = createContext<AdminDataValue | null>(null)

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortalData>(() => getPortalData(getSession()))
  const [tutors, setTutors] = useState<Session[]>(() => getTutorAccounts())
  const [message, setMessage] = useState('')

  function commit(next: PortalData) {
    setData(next)
    savePortalData(next)
  }

  function addLearner(learner: NewLearner) {
    const name = learner.name.trim()
    const email = learner.email.trim().toLowerCase()
    if (!name || !email || !learner.level || data.learners.some((item) => item.email.toLowerCase() === email)) {
      setMessage('Isi data siswa dengan benar. Email tidak boleh duplikat.')
      return false
    }
    commit({ ...data, learners: [...data.learners, { id: `learner-${Date.now()}`, name, email, level: learner.level }] })
    setMessage(`${name} ditambahkan ke daftar siswa.`)
    return true
  }

  function updateLearnerLevel(id: string, level: string) {
    commit({ ...data, learners: data.learners.map((learner) => learner.id === id ? { ...learner, level } : learner) })
    setMessage('Jenjang siswa diperbarui.')
  }

  function deleteLearner(id: string) {
    const learner = data.learners.find((item) => item.id === id)
    if (!learner || !window.confirm(`Hapus ${learner.name} beserta catatan, absensi, dan tagihannya?`)) return
    commit({
      ...data,
      learners: data.learners.filter((item) => item.id !== id),
      attendance: data.attendance.filter((item) => item.learnerId !== id),
      notes: data.notes.filter((item) => item.learnerId !== id),
      grades: (data.grades ?? []).filter((item) => item.learnerId !== id),
      invoices: data.invoices.filter((item) => item.learnerId !== id),
    })
    setMessage(`${learner.name} dan data terkait dihapus.`)
  }

  function addTutor(tutor: NewTutor) {
    const result = createTutorAccount(tutor.name, tutor.email, tutor.password)
    if (!result.ok) {
      setMessage(result.error)
      return false
    }
    setTutors(getTutorAccounts())
    setMessage('Akun tutor dibuat. Bagikan email dan kata sandi awal secara langsung kepada tutor.')
    return true
  }

  function addLesson(lesson: NewLesson) {
    const normalized = { ...lesson, subject: lesson.subject.trim(), tutor: lesson.tutor.trim() }
    if (Object.values(normalized).some((value) => !value)) {
      setMessage('Lengkapi semua data jadwal.')
      return false
    }
    if (!tutors.some((tutor) => tutor.name === normalized.tutor)) {
      setMessage('Pilih tutor yang sudah memiliki akun.')
      return false
    }
    commit({ ...data, lessons: [...data.lessons, { id: `lesson-${Date.now()}`, ...normalized }] })
    setMessage('Jadwal kelas berhasil ditambahkan.')
    return true
  }

  function deleteLesson(id: string) {
    const lesson = data.lessons.find((item) => item.id === id)
    if (!lesson || !window.confirm(`Hapus jadwal ${lesson.subject} (${lesson.level})? Catatan absensinya ikut dihapus.`)) return
    commit({
      ...data,
      lessons: data.lessons.filter((item) => item.id !== id),
      attendance: data.attendance.filter((item) => item.lessonId !== id),
    })
    setMessage('Jadwal kelas dan absensinya dihapus.')
  }

  function toggleInvoice(id: string) {
    commit({ ...data, invoices: data.invoices.map((invoice) => invoice.id === id
      ? { ...invoice, status: invoice.status === 'Lunas' ? 'Menunggu' : 'Lunas' }
      : invoice) })
    setMessage('Status pembayaran diperbarui.')
  }

  function addInvoice(invoice: NewInvoice) {
    if (!data.learners.some((learner) => learner.id === invoice.learnerId) || !invoice.period.trim() || !Number.isFinite(invoice.amount) || invoice.amount <= 0) {
      setMessage('Periksa siswa, periode, dan nominal tagihan.')
      return false
    }
    commit({ ...data, invoices: [...data.invoices, { id: `invoice-${Date.now()}`, ...invoice, status: 'Menunggu' }] })
    setMessage('Tagihan baru berhasil dibuat.')
    return true
  }

  function addExpense(expense: NewExpense) {
    if (!expense.description.trim() || !expense.date || !Number.isFinite(expense.amount) || expense.amount <= 0) {
      setMessage('Periksa keperluan, tanggal, dan nominal pengeluaran.')
      return false
    }
    commit({ ...data, expenses: [...(data.expenses ?? []), { ...expense, id: `expense-${Date.now()}`, description: expense.description.trim() }] })
    setMessage('Pengeluaran berhasil dicatat.')
    return true
  }

  function addAnnouncement(announcement: Pick<Announcement, 'title' | 'message' | 'audience'>) {
    const title = announcement.title.trim()
    const message = announcement.message.trim()
    if (!title || !message || !['all', 'admin', 'tutor', 'siswa'].includes(announcement.audience)) {
      setMessage('Isi judul, isi pengumuman, dan penerima pengumuman.')
      return false
    }
    const today = new Date()
    const date = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    commit({ ...data, announcements: [{ id: `announcement-${Date.now()}`, title, message, date, audience: announcement.audience }, ...(data.announcements ?? [])] })
    setMessage('Pengumuman berhasil dikirim ke pusat notifikasi penerima.')
    return true
  }

  function resetDemoData() {
    if (!window.confirm('Kembalikan data siswa, jadwal, absensi, catatan, tagihan, dan pengeluaran ke data contoh?')) return
    const next = resetPortalData()
    setData(next)
    setMessage('Data portal dikembalikan ke data contoh. Akun masuk tidak berubah.')
  }

  const value: AdminDataValue = {
    data, tutors, message, setMessage, addLearner, updateLearnerLevel, deleteLearner,
    addTutor, addLesson, deleteLesson, toggleInvoice, addInvoice, addExpense, addAnnouncement, resetDemoData,
  }

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}

export function useAdminData() {
  const context = useContext(AdminDataContext)
  if (!context) throw new Error('useAdminData harus dipakai di dalam AdminDataProvider.')
  return context
}

export function formValues<T extends HTMLFormElement>(event: FormEvent<T>) {
  event.preventDefault()
  const form = event.currentTarget
  const data = new FormData(form)
  return { form, data }
}
