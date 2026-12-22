import { useMemo, useState, type FormEvent } from 'react'
import { useTutorData } from './TutorDataContext'

export default function TutorGradesPage() {
  const { lessons, learners, grades, addGrade } = useTutorData()
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? '')
  const [learnerId, setLearnerId] = useState('')
  const [assessment, setAssessment] = useState('')
  const [score, setScore] = useState('')
  const [gradeClassFilter, setGradeClassFilter] = useState('Semua kelas')
  const [date, setDate] = useState(() => {
    const today = new Date()
    return new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  })
  const lesson = lessons.find((item) => item.id === lessonId)
  const roster = useMemo(() => learners.filter((learner) => learner.level === lesson?.level || learner.level === 'Belum dipilih'), [learners, lesson?.level])
  const classOptions = [...new Set(lessons.map((item) => item.level))].sort((a, b) => a.localeCompare(b, 'id'))
  const visibleGrades = grades.filter((grade) => {
    const gradeLesson = lessons.find((item) => item.id === grade.lessonId)
    return gradeClassFilter === 'Semua kelas' || gradeLesson?.level === gradeClassFilter
  })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (await addGrade(learnerId, lessonId, assessment, Number(score), date)) {
      setAssessment('')
      setScore('')
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <form onSubmit={submit} className="p-5 sm:p-6">
        <h2>Input nilai siswa</h2>
        <p className="mt-1 text-sm text-slate-600">Nilai yang disimpan dapat dilihat siswa pada menu Nilai.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">Kelas
            <select required value={lessonId} onChange={(event) => { setLessonId(event.currentTarget.value); setLearnerId('') }} disabled={!lessons.length} className="mt-1 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5">
              {lessons.map((item) => <option key={item.id} value={item.id}>{item.level} - {item.subject}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Siswa
            <select required value={learnerId} onChange={(event) => setLearnerId(event.currentTarget.value)} disabled={!roster.length} className="mt-1 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5">
              <option value="">Pilih siswa</option>
              {roster.map((learner) => <option key={learner.id} value={learner.id}>{learner.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Nama penilaian
            <input required value={assessment} onChange={(event) => setAssessment(event.currentTarget.value)} placeholder="Contoh: Latihan pecahan" className="mt-1 w-full rounded border border-amber-900/40 px-3 py-2.5" />
          </label>
          <label className="block text-sm font-medium">Nilai (0-100)
            <input required type="number" min="0" max="100" step="1" value={score} onChange={(event) => setScore(event.currentTarget.value)} placeholder="Masukkan nilai" className="mt-1 w-full rounded border border-amber-900/40 px-3 py-2.5" />
          </label>
          <label className="block text-sm font-medium sm:col-span-2">Tanggal penilaian
            <input required type="date" value={date} onChange={(event) => setDate(event.currentTarget.value)} className="mt-1 w-full rounded border border-amber-900/40 px-3 py-2.5 sm:max-w-xs" />
          </label>
        </div>
        <button type="submit" disabled={!lesson || !learnerId || !assessment.trim() || score === ''} className="sk-btn sk-btn-pensil mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">Simpan nilai</button>
      </form>

      <section className="p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><h2>Nilai yang sudah diberikan</h2><p className="mt-1 text-sm text-slate-600">Riwayat nilai untuk siswa di kelas yang Anda ampu.</p></div><div className="flex flex-wrap items-center gap-3"><label className="flex flex-wrap items-center gap-2 text-sm font-medium">Kelas<select value={gradeClassFilter} onChange={(event) => setGradeClassFilter(event.currentTarget.value)} className="rounded border border-amber-900/40 bg-[#fffdfb] px-3 py-2"><option>Semua kelas</option>{classOptions.map((level) => <option key={level}>{level}</option>)}</select></label><span className="rounded-full border border-amber-900/25 bg-[#fffdf5] px-3 py-1 text-sm">{visibleGrades.length} nilai</span></div></div>
        <div className="mt-4 divide-y divide-slate-200">
          {visibleGrades.map((grade) => {
            const student = learners.find((item) => item.id === grade.learnerId)
            const gradeLesson = lessons.find((item) => item.id === grade.lessonId)
            return <article key={grade.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0 flex-1"><p className="font-semibold text-slate-800">{student?.name ?? 'Siswa'}</p><p className="mt-1 text-sm text-slate-600">{grade.assessment} · {gradeLesson?.level ?? 'Kelas'} · {grade.date}</p></div><span className="shrink-0 rounded border border-amber-900/25 bg-[#fffdf5] px-3 py-1.5 text-lg font-bold text-emerald-900">{grade.score}</span></article>
          })}
          {!grades.length && <p className="py-5 text-sm text-slate-600">Belum ada nilai. Isi formulir di atas untuk mencatat penilaian pertama.</p>}
          {grades.length > 0 && !visibleGrades.length && <p className="py-5 text-sm text-slate-600">Belum ada nilai untuk kelas ini.</p>}
        </div>
      </section>
    </div>
  )
}
