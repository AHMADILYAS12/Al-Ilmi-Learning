import { useState, type FormEvent } from 'react'
import { getSession } from '../../lib/Auth'
import { useTutorData } from './TutorDataContext'

function todayLocal() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

function getCategory(level: string) {
  if (level.startsWith('SD')) return 'SD'
  if (level.startsWith('SMP')) return 'SMP'
  return level
}

export default function TutorAttendancePage() {
  const { lessons, learners, attendance, recordClassAttendance } = useTutorData()
  const [category, setCategory] = useState(() => lessons[0] ? getCategory(lessons[0].level) : '')
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? '')
  const [date, setDate] = useState(todayLocal)
  const [draft, setDraft] = useState<{ key: string; presence: Record<string, boolean> }>({ key: '', presence: {} })
  const session = getSession()
  const categories = [...new Set(lessons.map((lesson) => getCategory(lesson.level)))]
  const categoryLessons = lessons.filter((lesson) => !category || getCategory(lesson.level) === category)
  const lesson = categoryLessons.find((item) => item.id === lessonId) ?? categoryLessons[0]
  const roster = lesson ? learners.filter((learner) => learner.level === lesson.level || learner.level === 'Belum dipilih') : []
  const draftKey = `${lesson?.id ?? ''}:${date}`
  const savedPresence = Object.fromEntries(roster.map((learner) => {
    const record = attendance.find((item) => item.lessonId === lesson?.id && item.learnerId === learner.id && item.date === date)
    return [learner.id, record?.status === 'Hadir']
  }))
  const presence = draft.key === draftKey ? draft.presence : savedPresence
  const classHistory = [...attendance]
    .filter((record) => record.lessonId === lesson?.id)
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

  function changeCategory(nextCategory: string) {
    setCategory(nextCategory)
    setLessonId(lessons.find((item) => getCategory(item.level) === nextCategory)?.id ?? '')
  }

  function setAllPresent(present: boolean) {
    setDraft({ key: draftKey, presence: Object.fromEntries(roster.map((learner) => [learner.id, present])) })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!lesson) return
    recordClassAttendance(lesson.id, date, roster.map((learner) => ({
      learnerId: learner.id,
      status: presence[learner.id] ? 'Hadir' : 'Tidak hadir',
    })))
  }

  return (
    <div className="mt-6 space-y-6">
      <form onSubmit={submit} className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2>Input absensi kelas</h2><p className="mt-1 text-sm text-slate-600">Pilih jenjang dan kelas, lalu ceklis siswa yang hadir.</p></div>
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-950">{roster.length} siswa</span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <label className="block text-sm font-semibold">Kategori kelas
            <select value={category} onChange={(event) => changeCategory(event.currentTarget.value)} required disabled={!categories.length} className="mt-1 block w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5">
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Kelas
            <select value={lesson?.id ?? ''} onChange={(event) => setLessonId(event.currentTarget.value)} required disabled={!categoryLessons.length} className="mt-1 block w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5">
              {categoryLessons.map((item) => <option key={item.id} value={item.id}>{item.subject} - {item.level} - {item.day} {item.time}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Tanggal absensi
            <input type="date" value={date} onChange={(event) => setDate(event.currentTarget.value)} required className="mt-1 block w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5" />
          </label>
        </div>

        {lesson && <p className="mt-4 rounded border border-amber-900/15 bg-[#fffdf5] px-3 py-2 text-sm text-slate-700">Jadwal kelas: <strong>{lesson.day}, {lesson.time}</strong></p>}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-amber-900/15 pb-3">
          <p className="text-sm text-slate-600">Ceklis berarti hadir. Siswa tanpa ceklis akan dicatat tidak hadir.</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setAllPresent(true)} disabled={!roster.length} className="rounded-lg border border-emerald-900/30 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-100 disabled:opacity-50">Tandai semua hadir</button>
            <button type="button" onClick={() => setAllPresent(false)} disabled={!roster.length} className="rounded-lg border border-amber-900/25 bg-[#fffdf5] px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-50 disabled:opacity-50">Kosongkan ceklis</button>
          </div>
        </div>

        <div className="mt-2 divide-y divide-amber-900/10">
          {roster.map((learner, index) => (
            <label key={learner.id} className="flex cursor-pointer items-center gap-3 py-3.5 hover:bg-amber-50/60">
              <input
                type="checkbox"
                checked={Boolean(presence[learner.id])}
                onChange={(event) => setDraft({ key: draftKey, presence: { ...presence, [learner.id]: event.currentTarget.checked } })}
                className="size-5 shrink-0 accent-emerald-700"
              />
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-amber-900/20 bg-amber-100 text-xs font-bold text-amber-950">{index + 1}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900">{learner.name}</span><span className="block text-xs text-slate-600">{learner.level}</span></span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${presence[learner.id] ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>{presence[learner.id] ? 'Hadir' : 'Tidak hadir'}</span>
            </label>
          ))}
          {!roster.length && <p className="py-7 text-center text-sm text-slate-600">Belum ada siswa untuk kelas ini.</p>}
        </div>

        <button type="submit" disabled={!lesson || !roster.length} className="sk-btn sk-btn-pensil mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">Simpan absensi {lesson ? `· ${roster.length} siswa` : ''}</button>
      </form>

      <section className="overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2>Riwayat kelas</h2><p className="mt-1 text-sm text-slate-600">Catatan absensi {lesson?.subject ?? 'kelas'} yang pernah disimpan.</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-950">{classHistory.length} catatan</span></div>
        <div className="mt-4 divide-y divide-slate-200">
          {classHistory.map((record, index) => {
            const learner = learners.find((item) => item.id === record.learnerId)
            const recordLesson = lessons.find((item) => item.id === record.lessonId)
            return <article key={`${record.lessonId}-${record.learnerId}-${record.date ?? index}`} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0 flex-1"><p className="font-semibold text-slate-800">{learner?.name ?? 'Siswa'} · {recordLesson?.subject ?? 'Kelas'}</p><p className="mt-1 text-sm text-slate-600">{record.date || 'Tanggal tidak dicatat'}</p></div><span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${record.status === 'Hadir' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>{record.status}</span></article>
          })}
          {classHistory.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada absensi untuk kelas ini. {session?.name ?? 'Tutor'}, silakan pilih tanggal dan mulai mengisi.</p>}
        </div>
      </section>
    </div>
  )
}
