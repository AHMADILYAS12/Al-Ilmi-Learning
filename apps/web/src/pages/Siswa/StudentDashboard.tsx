import { Link } from 'react-router-dom'
import { useStudentData } from './StudentDataContext'

function SummaryCard({ label, value, hint, to }: { label: string; value: string | number; hint: string; to: string }) {
  return <Link to={to} className="block rounded-sm transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"><article className="sk-app-stat p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p><p className="mt-2 text-xs leading-5 text-slate-600">{hint}</p></article></Link>
}

export default function StudentDashboard() {
  const { learner, lessons, attendance, notes, invoices } = useStudentData()
  const waiting = invoices.filter((invoice) => invoice.status !== 'Lunas')
  const latestNotes = notes.slice(0, 3)
  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Program belajar" value={learner?.level ?? 'Belum dipilih'} hint="Hubungi admin untuk mengubah jenjang" to="/siswa/pengaturan" />
        <SummaryCard label="Jadwal kelas" value={lessons.length} hint="Sesi yang sesuai program" to="/siswa/jadwal" />
        <SummaryCard label="Kehadiran tercatat" value={attendance.length} hint="Absensi yang diisi tutor" to="/siswa/jadwal" />
        <SummaryCard label="Tagihan menunggu" value={waiting.length} hint="Menunggu pembayaran atau verifikasi" to="/siswa/pembayaran" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2>Jadwal terdekat</h2><Link to="/siswa/jadwal" className="text-sm font-semibold text-emerald-900 underline underline-offset-4">Lihat jadwal</Link></div><div className="mt-4 divide-y divide-slate-200">{lessons.slice(0, 4).map((lesson) => <article key={lesson.id} className="py-3"><p className="font-semibold text-slate-800">{lesson.subject} · {lesson.level}</p><p className="mt-1 text-sm text-slate-600">{lesson.day}, {lesson.time} · Tutor {lesson.tutor}</p></article>)}{lessons.length === 0 && <p className="py-4 text-sm text-slate-600">Belum ada jadwal untuk akun ini.</p>}</div></section>
        <section className="p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2>Catatan dari tutor</h2><Link to="/siswa/catatan" className="text-sm font-semibold text-emerald-900 underline underline-offset-4">Buka catatan</Link></div><div className="mt-4 divide-y divide-slate-200">{latestNotes.map((note) => <article key={note.id} className="py-3"><p className="text-xs font-semibold text-emerald-900">{note.date}</p><p className="mt-1 text-sm leading-6 text-slate-700">{note.text}</p></article>)}{latestNotes.length === 0 && <p className="py-4 text-sm text-slate-600">Belum ada catatan belajar dari tutor.</p>}</div></section>
      </div>
    </div>
  )
}
