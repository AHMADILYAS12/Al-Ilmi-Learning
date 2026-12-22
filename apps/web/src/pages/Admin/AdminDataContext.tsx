import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api } from '../../Services'
import { emptyPortalData, type Announcement, type PortalData } from '../../lib/PortalData'

export type NewLearner = { name: string; email: string; level: string }
export type NewLesson = { day: string; time: string; level: string; subject: string; tutorId: string }
export type NewInvoice = { learnerId: string; period: string; amount: number; billingType: 'Harian' | 'Mingguan' | 'Bulanan'; dueDate?: string }
export type NewExpense = { description: string; date: string; amount: number }
export type NewTutor = { name: string; email: string; username: string; password: string }
export type TutorOption = { id: string; name: string; email: string; username: string }

type AdminDataValue = {
  data: PortalData
  tutors: TutorOption[]
  message: string
  loading: boolean
  setMessage: (message: string) => void
  refresh: () => Promise<void>
  addLearner: (learner: NewLearner) => Promise<boolean>
  updateLearnerLevel: (id: string, level: string) => Promise<void>
  deleteLearner: (id: string) => Promise<void>
  addTutor: (tutor: NewTutor) => Promise<boolean>
  addLesson: (lesson: NewLesson) => Promise<boolean>
  updateLesson: (id: string, lesson: NewLesson) => Promise<boolean>
  deleteLesson: (id: string) => Promise<void>
  toggleInvoice: (id: string) => Promise<void>
  addInvoice: (invoice: NewInvoice) => Promise<boolean>
  addExpense: (expense: NewExpense) => Promise<boolean>
  addAnnouncement: (announcement: Pick<Announcement, 'title' | 'message' | 'audience'>) => Promise<boolean>
  resetDemoData: () => Promise<void>
}

const AdminDataContext = createContext<AdminDataValue | null>(null)

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortalData>(emptyPortalData)
  const [tutors, setTutors] = useState<TutorOption[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    try {
      const [portal, tutorList] = await Promise.all([api.portal(), api.tutors()])
      setData({ ...emptyPortalData, ...portal })
      setTutors(tutorList.map((tutor) => ({ id: tutor.id, name: tutor.name, email: tutor.email, username: tutor.username })))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal memuat data admin.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void refresh() }, [])

  async function run(action: () => Promise<void>, success: string) {
    try {
      await action()
      await refresh()
      setMessage(success)
      return true
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Operasi gagal.')
      return false
    }
  }

  async function addLearner(learner: NewLearner) {
    if (!learner.name.trim() || !learner.email.trim() || !learner.level) {
      setMessage('Isi data siswa dengan benar.')
      return false
    }
    return run(() => api.addStudent({ name: learner.name.trim(), email: learner.email.trim(), level: learner.level }).then(() => undefined), `${learner.name} ditambahkan ke daftar siswa.`)
  }

  async function updateLearnerLevel(id: string, level: string) {
    await run(() => api.updateStudentLevel(id, level).then(() => undefined), 'Jenjang siswa diperbarui.')
  }

  async function deleteLearner(id: string) {
    const learner = data.learners.find((item) => item.id === id)
    if (!learner || !window.confirm(`Hapus ${learner.name} beserta data terkaitnya?`)) return
    await run(() => api.deleteStudent(id).then(() => undefined), `${learner.name} dan data terkait dihapus.`)
  }

  async function addTutor(tutor: NewTutor) {
    return run(() => api.addTutor(tutor).then(() => undefined), 'Akun tutor dibuat. Bagikan email dan kata sandi awal secara langsung kepada tutor.')
  }

  async function addLesson(lesson: NewLesson) {
    if (Object.values(lesson).some((value) => !String(value).trim())) {
      setMessage('Lengkapi semua data jadwal.')
      return false
    }
    return run(() => api.addLesson(lesson).then(() => undefined), 'Jadwal kelas berhasil ditambahkan.')
  }

  async function updateLesson(id: string, lesson: NewLesson) {
    if (Object.values(lesson).some((value) => !String(value).trim())) {
      setMessage('Lengkapi semua data jadwal.')
      return false
    }
    return run(() => api.updateLesson(id, lesson).then(() => undefined), 'Jadwal kelas diperbarui.')
  }

  async function deleteLesson(id: string) {
    const lesson = data.lessons.find((item) => item.id === id)
    if (!lesson || !window.confirm(`Hapus jadwal ${lesson.subject} (${lesson.level})?`)) return
    await run(() => api.deleteLesson(id).then(() => undefined), 'Jadwal kelas dihapus.')
  }

  async function toggleInvoice(id: string) {
    await run(() => api.toggleInvoice(id).then(() => undefined), 'Status pembayaran diperbarui.')
  }

  async function addInvoice(invoice: NewInvoice) {
    if (!invoice.learnerId || !invoice.period.trim() || !Number.isFinite(invoice.amount) || invoice.amount <= 0 || !invoice.billingType) {
      setMessage('Periksa siswa, periode, jenis tagihan, dan nominal.')
      return false
    }
    return run(() => api.addInvoice({ ...invoice, period: invoice.period.trim(), dueDate: invoice.dueDate?.trim() || undefined }).then(() => undefined), 'Tagihan baru berhasil dibuat.')
  }

  async function addExpense(expense: NewExpense) {
    if (!expense.description.trim() || !expense.date || !Number.isFinite(expense.amount) || expense.amount <= 0) {
      setMessage('Periksa keperluan, tanggal, dan nominal pengeluaran.')
      return false
    }
    return run(() => api.addExpense({ ...expense, description: expense.description.trim() }).then(() => undefined), 'Pengeluaran berhasil dicatat.')
  }

  async function addAnnouncement(announcement: Pick<Announcement, 'title' | 'message' | 'audience'>) {
    if (!announcement.title.trim() || !announcement.message.trim()) {
      setMessage('Isi judul, isi pengumuman, dan penerima pengumuman.')
      return false
    }
    return run(() => api.addAnnouncement(announcement).then(() => undefined), 'Pengumuman berhasil dikirim ke pusat notifikasi penerima.')
  }

  async function resetDemoData() {
    if (!window.confirm('Kembalikan data demo ke kondisi awal? Data saat ini akan diganti.')) return
    await run(() => api.resetDemoData().then(() => undefined), 'Data demo berhasil dikembalikan.')
  }

  const value: AdminDataValue = {
    data, tutors, message, loading, setMessage, refresh, addLearner, updateLearnerLevel, deleteLearner,
    addTutor, addLesson, updateLesson, deleteLesson, toggleInvoice, addInvoice, addExpense, addAnnouncement, resetDemoData,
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
