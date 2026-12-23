import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api } from '../../Services'
import { emptyPortalData, type Announcement, type PortalData } from '../../lib/PortalData'

export type NewLearner = { name: string; email: string; level: string }
export type NewLesson = { day: string; time: string; level: string; subject: string; tutorId: string }
export type NewInvoice = { learnerId: string; period: string; amount: number; billingType: 'Harian' | 'Mingguan' | 'Bulanan'; dueDate?: string; recurring?: boolean }
export type NewBulkInvoice = { scope: 'all'; period: string; amount: number; billingType: 'Harian' | 'Mingguan' | 'Bulanan'; dueDate?: string; recurring?: boolean }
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
  removeLearner: (id: string, name?: string) => Promise<void>
  deleteLearner: (id: string, name?: string) => Promise<void>
  addTutor: (tutor: NewTutor) => Promise<boolean>
  removeTutor: (id: string, name?: string) => Promise<void>
  deleteTutor: (id: string, name?: string) => Promise<void>
  addLesson: (lesson: NewLesson) => Promise<boolean>
  updateLesson: (id: string, lesson: NewLesson) => Promise<boolean>
  removeLesson: (id: string) => Promise<void>
  deleteLesson: (id: string) => Promise<void>
  toggleInvoice: (id: string) => Promise<void>
  addInvoice: (invoice: NewInvoice) => Promise<boolean>
  addInvoicesBulk: (invoice: NewBulkInvoice) => Promise<boolean>
  updateInvoice: (id: string, invoice: NewInvoice) => Promise<boolean>
  removeInvoice: (id: string) => Promise<void>
  addExpense: (expense: NewExpense) => Promise<boolean>
  updateExpense: (id: string, expense: NewExpense) => Promise<boolean>
  removeExpense: (id: string) => Promise<void>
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
      setData(portal)
      setTutors(tutorList)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal memuat data admin.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void refresh() }, [])

  async function run(action: () => Promise<void>, success: string | (() => string)) {
    setMessage('')
    try {
      await action()
      await refresh()
      setMessage(typeof success === 'function' ? success() : success)
      return true
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Terjadi kesalahan.')
      return false
    }
  }

  async function addLearner(learner: NewLearner) {
    if (!learner.name.trim() || !learner.email.trim() || !learner.level) {
      setMessage('Nama, email, dan jenjang siswa wajib diisi.')
      return false
    }
    let credential = ''
    return run(async () => {
      const created = await api.addStudent({ ...learner, name: learner.name.trim(), email: learner.email.trim() })
      credential = created.accountCreated && created.initialPassword
        ? ` Akun login otomatis: ${created.username ?? learner.email.trim()} / ${created.initialPassword} (kata sandi awal, bisa diganti setelah login).`
        : ' Akun login yang sudah ada tetap digunakan.'
    }, () => `Siswa "${learner.name.trim()}" berhasil ditambahkan.${credential}`)
  }

  async function updateLearnerLevel(id: string, level: string) {
    await run(() => api.updateStudentLevel(id, level).then(() => undefined), 'Jenjang siswa berhasil diperbarui.')
  }

  async function removeLearner(id: string, name?: string) {
    const label = name?.trim() ? `Hapus akun siswa "${name.trim()}"?` : 'Hapus siswa ini?'
    if (!window.confirm(label)) return
    await run(() => api.deleteStudent(id).then(() => undefined), name?.trim() ? `Siswa "${name.trim()}" berhasil dihapus.` : 'Siswa berhasil dihapus.')
  }

  async function addTutor(tutor: NewTutor) {
    if (!tutor.name.trim() || !tutor.email.trim() || !tutor.username.trim() || !tutor.password) {
      setMessage('Nama, email, username, dan password tutor wajib diisi.')
      return false
    }
    return run(() => api.addTutor({ name: tutor.name.trim(), email: tutor.email.trim(), username: tutor.username.trim(), password: tutor.password }).then(() => undefined), 'Akun tutor berhasil dibuat.')
  }

  async function removeTutor(id: string, name?: string) {
    const label = name?.trim() ? `Hapus akun tutor "${name.trim()}"?` : 'Hapus tutor ini?'
    if (!window.confirm(label)) return
    await run(() => api.deleteTutor(id).then(() => undefined), name?.trim() ? `Tutor "${name.trim()}" berhasil dihapus.` : 'Tutor berhasil dihapus.')
  }

  async function addLesson(lesson: NewLesson) {
    if (!lesson.time || !lesson.level || !lesson.subject.trim() || !lesson.tutorId) {
      setMessage('Lengkapi hari, jam mulai-selesai, jenjang, mapel, dan tutor.')
      return false
    }
    return run(() => api.addLesson({ ...lesson, subject: lesson.subject.trim() }).then(() => undefined), 'Jadwal kelas berhasil disimpan.')
  }

  async function updateLesson(id: string, lesson: NewLesson) {
    if (!lesson.time || !lesson.level || !lesson.subject.trim() || !lesson.tutorId) {
      setMessage('Lengkapi hari, jam mulai-selesai, jenjang, mapel, dan tutor.')
      return false
    }
    return run(() => api.updateLesson(id, { ...lesson, subject: lesson.subject.trim() }).then(() => undefined), 'Jadwal kelas berhasil diperbarui.')
  }

  async function removeLesson(id: string) {
    if (!window.confirm('Hapus jadwal ini?')) return
    await run(() => api.deleteLesson(id).then(() => undefined), 'Jadwal kelas berhasil dihapus.')
  }

  async function toggleInvoice(id: string) {
    await run(() => api.toggleInvoice(id).then(() => undefined), 'Status pembayaran diperbarui.')
  }

  async function addInvoice(invoice: NewInvoice) {
    if (!invoice.learnerId || !invoice.period.trim() || !invoice.amount || invoice.amount <= 0) {
      setMessage('Lengkapi data tagihan dengan benar.')
      return false
    }
    return run(() => api.addInvoice({ ...invoice, period: invoice.period.trim(), dueDate: invoice.dueDate?.trim() || undefined }).then(() => undefined), invoice.recurring === false ? 'Tagihan baru berhasil dibuat.' : 'Tagihan berhasil dibuat. Tagihan periode berikutnya akan dibuat otomatis.')
  }

  async function addInvoicesBulk(invoice: NewBulkInvoice) {
    if (!invoice.period.trim() || !invoice.amount || invoice.amount <= 0) {
      setMessage('Lengkapi periode dan nominal tagihan dengan benar.')
      return false
    }
    setMessage('')
    try {
      const result = await api.addInvoicesBulk({ ...invoice, period: invoice.period.trim(), dueDate: invoice.dueDate?.trim() || undefined })
      await refresh()
      const auto = invoice.recurring === false ? '' : ' Tagihan periode berikutnya akan dibuat otomatis.'
      const custom = result.skippedCustom ? ` ${result.skippedCustom} siswa punya aturan tagihan berbeda sehingga dilewati.` : ''
      setMessage(result.created > 0
        ? `Tagihan ${invoice.billingType.toLowerCase()} berhasil dibuat untuk ${result.created} siswa${result.skipped ? ` (${result.skipped} sudah ada, dilewati).` : '.'}${custom}${auto}`
        : `Tidak ada tagihan baru. ${result.skipped ? `${result.skipped} siswa sudah punya tagihan periode ini.` : ''}${custom || 'Semua siswa sudah memiliki tagihan periode ini.'}${invoice.recurring === false ? '' : ' Aturan otomatis tetap disimpan.'}`)
      return true
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Terjadi kesalahan.')
      return false
    }
  }

  async function updateInvoice(id: string, invoice: NewInvoice) {
    if (!invoice.learnerId || !invoice.period.trim() || !invoice.amount || invoice.amount <= 0) {
      setMessage('Lengkapi data tagihan dengan benar.')
      return false
    }
    return run(() => api.updateInvoice(id, { ...invoice, period: invoice.period.trim(), dueDate: invoice.dueDate?.trim() || undefined }).then(() => undefined), 'Tagihan berhasil diperbarui.')
  }

  async function removeInvoice(id: string) {
    if (!window.confirm('Hapus tagihan ini?')) return
    await run(() => api.deleteInvoice(id).then(() => undefined), 'Tagihan berhasil dihapus.')
  }

  async function addExpense(expense: NewExpense) {
    if (!expense.description.trim() || !expense.date || !expense.amount || expense.amount <= 0) {
      setMessage('Lengkapi data pengeluaran dengan benar.')
      return false
    }
    return run(() => api.addExpense({ ...expense, description: expense.description.trim() }).then(() => undefined), 'Pengeluaran berhasil dicatat.')
  }

  async function updateExpense(id: string, expense: NewExpense) {
    if (!expense.description.trim() || !expense.date || !expense.amount || expense.amount <= 0) {
      setMessage('Lengkapi data pengeluaran dengan benar.')
      return false
    }
    return run(() => api.updateExpense(id, { ...expense, description: expense.description.trim() }).then(() => undefined), 'Pengeluaran berhasil diperbarui.')
  }

  async function removeExpense(id: string) {
    if (!window.confirm('Hapus pengeluaran ini?')) return
    await run(() => api.deleteExpense(id).then(() => undefined), 'Pengeluaran berhasil dihapus.')
  }

  async function addAnnouncement(announcement: Pick<Announcement, 'title' | 'message' | 'audience'>) {
    if (!announcement.title.trim() || !announcement.message.trim()) {
      setMessage('Judul dan isi pengumuman wajib diisi.')
      return false
    }
    return run(() => api.addAnnouncement({ ...announcement, title: announcement.title.trim(), message: announcement.message.trim() }).then(() => undefined), 'Pengumuman berhasil dipublikasikan.')
  }

  async function resetDemoData() {
    if (!window.confirm('Reset semua data demo? Data akan kembali ke kondisi awal.')) return
    await run(() => api.resetDemoData().then(() => undefined), 'Data demo berhasil direset.')
  }

  return (
    <AdminDataContext.Provider value={{
      data, tutors, message, loading, setMessage, refresh,
      addLearner, updateLearnerLevel, removeLearner, deleteLearner: removeLearner,
      addTutor, removeTutor, deleteTutor: removeTutor, addLesson, updateLesson, removeLesson, deleteLesson: removeLesson,
      toggleInvoice, addInvoice, addInvoicesBulk, updateInvoice, removeInvoice,
      addExpense, updateExpense, removeExpense, addAnnouncement, resetDemoData,
    }}>
      {children}
    </AdminDataContext.Provider>
  )
}

export function useAdminData() {
  const value = useContext(AdminDataContext)
  if (!value) throw new Error('useAdminData must be used inside AdminDataProvider')
  return value
}

export function useSelectValue(submit: (value: string) => Promise<void> | void) {
  return async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('value') ?? '')
    await submit(value)
  }
}
