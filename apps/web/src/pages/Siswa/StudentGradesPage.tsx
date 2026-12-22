import { useStudentData } from './StudentDataContext'

export default function StudentGradesPage() {
  const { grades, data } = useStudentData()
  const average = grades.length ? Math.round(grades.reduce((sum, grade) => sum + grade.score, 0) / grades.length) : null
  return (
    <section className="mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2>Nilai belajar</h2><p className="mt-1 text-sm text-slate-600">Hasil penilaian yang dicatat tutor Anda.</p></div>
        {average !== null && <div className="shrink-0 rounded border border-amber-900/25 bg-[#fffdf5] px-4 py-2 text-sm">Rata-rata <strong className="ml-1 text-lg text-emerald-900">{average}</strong></div>}
      </div>
      <div className="mt-4 divide-y divide-slate-200">
        {grades.map((grade) => {
          const lesson = data.lessons.find((item) => item.id === grade.lessonId)
          return (
            <article key={grade.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800">{grade.assessment}</p>
                <p className="mt-1 text-sm text-slate-600">{lesson?.subject ?? 'Penilaian'} · {lesson?.level ?? 'Kelas'} · {grade.date}</p>
              </div>
              <span className="shrink-0 rounded border border-amber-900/25 bg-[#fffdf5] px-3 py-1.5 text-lg font-bold text-emerald-900">{grade.score}</span>
            </article>
          )
        })}
        {!grades.length && <p className="py-5 text-sm text-slate-600">Belum ada nilai yang dibagikan. Nilai akan muncul setelah tutor mencatat penilaian Anda.</p>}
      </div>
    </section>
  )
}
