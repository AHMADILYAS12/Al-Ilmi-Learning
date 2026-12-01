import { createContext, useContext, useState, type ReactNode } from 'react'
import { getSession } from '../../lib/Auth'
import { getPortalData, savePortalData, type PaymentMethod, type PortalData } from '../../lib/PortalData'

type StudentDataValue = {
  data: PortalData
  learner: PortalData['learners'][number] | undefined
  lessons: PortalData['lessons']
  attendance: PortalData['attendance']
  notes: PortalData['notes']
  grades: NonNullable<PortalData['grades']>
  invoices: PortalData['invoices']
  message: string
  confirmPayment: (invoiceId: string, paymentMethod: PaymentMethod) => void
}

const StudentDataContext = createContext<StudentDataValue | null>(null)

export function StudentDataProvider({ children }: { children: ReactNode }) {
  const session = getSession()
  const [data, setData] = useState<PortalData>(() => getPortalData(session))
  const [message, setMessage] = useState('')
  const learner = data.learners.find((item) => item.email === session?.email)
  const lessons = learner?.level === 'Belum dipilih'
    ? data.lessons
    : data.lessons.filter((lesson) => lesson.level === learner?.level)
  const lessonIds = new Set(lessons.map((lesson) => lesson.id))
  const attendance = data.attendance.filter((record) => record.learnerId === learner?.id && lessonIds.has(record.lessonId))
  const notes = data.notes.filter((note) => note.learnerId === learner?.id)
  const grades = (data.grades ?? []).filter((grade) => grade.learnerId === learner?.id)
  const invoices = data.invoices.filter((invoice) => invoice.learnerId === learner?.id)

  function confirmPayment(invoiceId: string, paymentMethod: PaymentMethod) {
    if (!invoices.some((invoice) => invoice.id === invoiceId && invoice.status === 'Menunggu')) return
    const next = {
      ...data,
      invoices: data.invoices.map((invoice) => invoice.id === invoiceId && invoice.status === 'Menunggu'
        ? { ...invoice, paymentMethod, status: 'Menunggu verifikasi' as const }
        : invoice),
    }
    setData(next)
    savePortalData(next)
    setMessage('Konfirmasi pembayaran dikirim. Admin akan memperbarui statusnya setelah pemeriksaan.')
  }

  return <StudentDataContext.Provider value={{ data, learner, lessons, attendance, notes, grades, invoices, message, confirmPayment }}>{children}</StudentDataContext.Provider>
}

export function useStudentData() {
  const context = useContext(StudentDataContext)
  if (!context) throw new Error('useStudentData harus dipakai di dalam StudentDataProvider.')
  return context
}
