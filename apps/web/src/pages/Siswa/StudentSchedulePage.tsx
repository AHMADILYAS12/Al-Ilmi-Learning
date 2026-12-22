import { useStudentData } from './StudentDataContext'

export default function StudentSchedulePage() {
  const { learner, lessons, attendance } = useStudentData()
  const history = [...attendance].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
      <section className="p-5 sm:p-6">
        <h2>Jadwal kelas</h2>
        <p className="mt-1 text-sm text-slate-600">Jenjang: {learner?.level ?? 'Belum ditentukan'}</p>
        <div className="mt-4 divide-y divide-slate-200">
          {lessons.map((lesson) => {
            const latest = attendance.filter((record) => record.lessonId === lesson.id).at(-1)
            return (
              <article key={lesson.id} className="py-4">
                <p className="font-semibold text-slate-800">{lesson.subject} · {lesson.level}</p>
                <p className="mt-1 text-sm text-slate-600">{lesson.day}, {lesson.time} · Tutor {lesson.tutor}</p>
                <p className="mt-2 text-xs text-slate-600">Kehadiran terbaru: {latest?.status ?? 'Belum dicatat'}{latest?.date ? ` · ${latest.date}` : ''}</p>
              </article>
            )
          })}
          {lessons.length === 0 && <p className="py-4 text-sm text-slate-600">Jadwal untuk jenjang ini belum tersedia.</p>}
        </div>
      </section>
      <section className="p-5 sm:p-6">
        <h2>Riwayat kehadiran</h2>
        <div className="mt-4 divide-y divide-slate-200">
          {history.map((record, index) => {
            const lesson = lessons.find((item) => item.id === record.lessonId)
            return (
              <article key={`${record.lessonId}-${record.date ?? index}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{lesson?.subject ?? 'Kelas'}</p>
                  <p className="text-sm text-slate-600">{record.date || 'Tanggal tidak dicatat'}</p>
                </div>
                <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-950">{record.status}</span>
              </article>
            )
          })}
          {history.length === 0 && <p className="py-4 text-sm text-slate-600">Belum ada absensi dari tutor.</p>}
        </div>
      </section>
    </div>
  )
}
