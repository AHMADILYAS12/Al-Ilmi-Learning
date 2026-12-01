import type { Role } from './Auth'
import type { PortalData } from './PortalData'
import { formatRupiah } from './PortalData'

export type Notice = { id: string; category: string; title: string; message: string; date: string; href: string; sortAt: number }

const weekDayIndexes: Record<string, number> = { Minggu: 0, Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6 }

function nextClassDate(day: string, time: string) {
  const targetDay = weekDayIndexes[day]
  const date = new Date()
  if (targetDay === undefined) return date
  const [, hour = '0', minute = '0'] = time.match(/(\d{1,2})[.:](\d{2})/) ?? []
  date.setHours(Number(hour), Number(minute), 0, 0)
  let offset = (targetDay - date.getDay() + 7) % 7
  if (offset === 0 && date.getTime() <= Date.now()) offset = 7
  date.setDate(date.getDate() + offset)
  return date
}

export function dateLabel(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(`${value}T00:00:00`))
}

export function buildNotices(role: Role, data: PortalData, email: string, tutorName?: string): Notice[] {
  const notices: Notice[] = []
  const learner = data.learners.find((item) => item.email.toLowerCase() === email.toLowerCase())
  const learnerId = learner?.id
  const lessons = data.lessons.filter((lesson) => role === 'admin'
    || (role === 'tutor' && lesson.tutor === tutorName)
    || (role === 'siswa' && lesson.level === learner?.level))

  if (role === 'siswa' && learnerId) {
    data.invoices.filter((invoice) => invoice.learnerId === learnerId && invoice.status !== 'Lunas').forEach((invoice) => {
      const waitingVerification = invoice.status === 'Menunggu verifikasi'
      notices.push({ id: `invoice-${invoice.id}`, category: 'Tagihan', title: waitingVerification ? 'Pembayaran menunggu verifikasi' : 'Pengingat tagihan', message: `${invoice.period} · ${formatRupiah(invoice.amount)}${waitingVerification ? '' : ' belum dibayar.'}`, date: invoice.period, href: '/siswa/pembayaran', sortAt: Date.now() })
    })
    ;(data.grades ?? []).filter((grade) => grade.learnerId === learnerId).forEach((grade) => {
      const lesson = data.lessons.find((item) => item.id === grade.lessonId)
      notices.push({ id: `grade-${grade.id}`, category: 'Nilai', title: 'Nilai baru tersedia', message: `${grade.assessment} · ${grade.score}${lesson ? ` · ${lesson.subject}` : ''}`, date: grade.date, href: '/siswa/nilai', sortAt: Date.parse(grade.date) || 0 })
    })
    data.notes.filter((note) => note.learnerId === learnerId).forEach((note) => {
      notices.push({ id: `note-${note.id}`, category: 'Catatan perkembangan', title: 'Catatan baru dari tutor', message: note.text, date: note.date, href: '/siswa/catatan', sortAt: Date.parse(note.date) || 0 })
    })
  }

  lessons.forEach((lesson) => {
    const next = nextClassDate(lesson.day, lesson.time)
    const dayLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(next)
    const idDate = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
    notices.push({ id: `schedule-${lesson.id}-${idDate}`, category: 'Jadwal', title: 'Pengingat jadwal kelas', message: `${lesson.subject} · ${lesson.level} · ${dayLabel}, ${dateLabel(idDate)} · ${lesson.time}`, date: idDate, href: role === 'admin' ? '/admin/jadwal' : `/${role}/jadwal`, sortAt: next.getTime() })
  })

  ;(data.announcements ?? []).filter((announcement) => announcement.audience === 'all' || announcement.audience === role).forEach((announcement) => {
    notices.push({ id: `announcement-${announcement.id}`, category: 'Pengumuman', title: announcement.title, message: announcement.message, date: announcement.date, href: `/${role}/notifikasi#notification-announcement-${announcement.id}`, sortAt: Date.parse(announcement.date) || 0 })
  })

  if (role === 'admin') {
    data.invoices.filter((invoice) => invoice.status === 'Menunggu verifikasi').forEach((invoice) => {
      const student = data.learners.find((item) => item.id === invoice.learnerId)
      notices.push({ id: `verify-${invoice.id}`, category: 'Tagihan', title: 'Pembayaran perlu diperiksa', message: `${student?.name ?? 'Siswa'} · ${invoice.period} · ${formatRupiah(invoice.amount)}`, date: invoice.period, href: '/admin/keuangan', sortAt: Date.now() })
    })
  }

  return notices.sort((a, b) => b.sortAt - a.sortAt)
}
