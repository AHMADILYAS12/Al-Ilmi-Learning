import { createContext, useContext, type ReactNode } from 'react'
import { api } from '../../Services'
import { getSession } from '../../lib/Auth'
import { usePortalData } from '../../lib/usePortalData'
import type { PaymentMethod, PortalData } from '../../lib/PortalData'

type StudentDataValue = {
  data: PortalData
  learner: PortalData['learners'][number] | undefined
  lessons: PortalData['lessons']
  attendance: PortalData['attendance']
  notes: PortalData['notes']
  grades: NonNullable<PortalData['grades']>
  invoices: PortalData['invoices']
  message: string
  loading: boolean
  refresh: () => Promise<void>
  confirmPayment: (invoiceId: string, paymentMethod: PaymentMethod, paymentProof?: string) => Promise<void>
}

const StudentDataContext = createContext<StudentDataValue | null>(null)

export function StudentDataProvider({ children }: { children: ReactNode }) {
  const session = getSession()
  const { data, message, loading, refresh, submit } = usePortalData('Gagal memuat data siswa.')

  const learner = data.learners.find((item) => item.email === session?.email) ?? data.learners[0]
  const lessons = learner?.level === 'Belum dipilih' ? data.lessons : data.lessons.filter((lesson) => lesson.level === learner?.level)
  const lessonIds = new Set(lessons.map((lesson) => lesson.id))
  const attendance = data.attendance.filter((record) => record.learnerId === learner?.id && lessonIds.has(record.lessonId))
  const notes = data.notes.filter((note) => note.learnerId === learner?.id)
  const grades = (data.grades ?? []).filter((grade) => grade.learnerId === learner?.id)
  const invoices = data.invoices.filter((invoice) => invoice.learnerId === learner?.id)

  async function confirmPayment(invoiceId: string, paymentMethod: PaymentMethod, paymentProof?: string) {
    await submit(
      () => api.confirmPayment(invoiceId, paymentMethod, paymentProof),
      'Konfirmasi pembayaran dikirim. Admin akan memperbarui statusnya setelah pemeriksaan.',
      'Gagal mengirim konfirmasi pembayaran.',
    )
  }

  return <StudentDataContext.Provider value={{ data, learner, lessons, attendance, notes, grades, invoices, message, loading, refresh, confirmPayment }}>{children}</StudentDataContext.Provider>
}

export function useStudentData() {
  const context = useContext(StudentDataContext)
  if (!context) throw new Error('useStudentData harus dipakai di dalam StudentDataProvider.')
  return context
}
