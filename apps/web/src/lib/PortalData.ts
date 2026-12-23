export type Learner = { id: string; name: string; email: string; level: string }
export type Lesson = { id: string; day: string; time: string; level: string; subject: string; tutor: string }
export type Attendance = { lessonId: string; learnerId: string; date?: string; status: 'Hadir' | 'Izin' | 'Tidak hadir' | 'Belum diisi' }
export type LearningNote = { id: string; learnerId: string; date: string; text: string }
export type StudentGrade = { id: string; learnerId: string; lessonId: string; assessment: string; score: number; date: string }
export type Announcement = { id: string; title: string; message: string; date: string; audience: 'all' | 'admin' | 'tutor' | 'siswa' }
export type PaymentMethod = 'Cash' | 'Transfer rekening' | 'E-wallet'
export type BillingType = 'Harian' | 'Mingguan' | 'Bulanan'
export type Invoice = { id: string; learnerId: string; period: string; amount: number; status: 'Lunas' | 'Menunggu' | 'Menunggu verifikasi'; paymentMethod?: PaymentMethod; billingType?: BillingType; dueDate?: string; paymentProof?: string }
export type Expense = { id: string; description: string; date: string; amount: number }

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

export const emptyPortalData: PortalData = {
  learners: [],
  lessons: [],
  attendance: [],
  notes: [],
  grades: [],
  announcements: [],
  invoices: [],
  expenses: [],
}

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)
}
