import { Link } from 'react-router-dom'
import { useTutorData } from './TutorDataContext'
import TutorNoteComposer from '../../components/TutorNoteComposer'
import StudentAttendanceChart from '../../components/StudentAttendanceChart'

function SummaryCard({ label, value, hint, to }: { label: string; value: string | number; hint: string; to: string }) {
  return <Link to={to} className="block rounded-sm transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"><article className="sk-app-stat p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{value}</p><p className="mt-2 text-xs text-slate-600">{hint}</p></article></Link>
}

export default function TutorDashboard() {
  const { lessons, learners, notes, attendance } = useTutorData()
  const upcomingNotes = notes.slice(0, 4)
  return (
    <div className="mt-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Jadwal mengajar" value={lessons.length} hint="Kelas yang ditugaskan kepada Anda" to="/tutor/jadwal" />
        <SummaryCard label="Siswa binaan" value={learners.length} hint="Sesuai jenjang kelas yang diampu" to="/tutor/absensi" />
        <SummaryCard label="Catatan absensi" value={attendance.length} hint="Tersimpan pada perangkat ini" to="/tutor/absensi" />
        <SummaryCard label="Catatan belajar" value={notes.length} hint="Dapat dilihat siswa di portalnya" to="/tutor/catatan" />
      </div>

      <div className="mt-6">
        <StudentAttendanceChart attendance={attendance} />
      </div>

      <div className="mt-6">
        <TutorNoteComposer />
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <section className="p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2>Jadwal berikutnya</h2><Link to="/tutor/jadwal" className="text-sm font-semibold text-emerald-900 underline underline-offset-4">Buka jadwal</Link></div><div className="mt-3 divide-y divide-slate-200">{lessons.slice(0, 5).map((lesson) => <article key={lesson.id} className="py-3"><p className="font-semibold text-slate-800">{lesson.subject} · {lesson.level}</p><p className="mt-1 text-sm text-slate-600">{lesson.day}, {lesson.time}</p></article>)}{lessons.length === 0 && <p className="py-4 text-sm text-slate-600">Belum ada jadwal yang ditugaskan admin.</p>}</div></section>
        <section className="p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2>Catatan terbaru</h2><Link to="/tutor/catatan" className="text-sm font-semibold text-emerald-900 underline underline-offset-4">Kelola catatan</Link></div><div className="mt-3 divide-y divide-slate-200">{upcomingNotes.map((note) => <article key={note.id} className="py-3"><p className="text-xs font-semibold text-emerald-900">{learners.find((learner) => learner.id === note.learnerId)?.name ?? 'Siswa'} · {note.date}</p><p className="mt-1 text-sm leading-6 text-slate-700">{note.text}</p></article>)}{upcomingNotes.length === 0 && <p className="py-4 text-sm text-slate-600">Belum ada catatan belajar.</p>}</div></section>
      </div>
    </div>
  )
}
