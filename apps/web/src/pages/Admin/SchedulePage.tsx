import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'

const levels = ['TK', 'SD kelas 1', 'SD kelas 2', 'SD kelas 3', 'SD kelas 4', 'SD kelas 5', 'SD kelas 6', 'SMP kelas 7', 'SMP kelas 8', 'SMP kelas 9']
const weekdays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

export default function SchedulePage() {
  const { data, tutors, addLesson, deleteLesson } = useAdminData()
  const [searchParams] = useSearchParams()
  const tutorParam = searchParams.get('tutor') ?? ''
  const selectedTutor = tutors.some((tutor) => tutor.name === tutorParam) ? tutorParam : ''
  const [filter, setFilter] = useState('Semua jenjang')
  const lessons = data.lessons.filter((lesson) =>
    (filter === 'Semua jenjang' || lesson.level === filter) && (!selectedTutor || lesson.tutor === selectedTutor),
  )

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const success = await addLesson({
      day: String(values.get('day') ?? ''),
      time: String(values.get('time') ?? ''),
      level: String(values.get('level') ?? ''),
      subject: String(values.get('subject') ?? ''),
      tutor: String(values.get('tutor') ?? ''),
    })
    if (success) form.reset()
  }

  return (
    <AdminPage title="Atur jadwal" description="Susun sesi mingguan berdasarkan jenjang, mata pelajaran, dan tutor.">
      <section className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2>Jadwal kelas</h2>
              {selectedTutor && <p className="mt-1 text-sm text-slate-600">Jadwal {selectedTutor}</p>}
            </div>
            <label className="text-sm font-medium">
              Filter jenjang
              <select value={filter} onChange={(event) => setFilter(event.currentTarget.value)} className="ml-2 rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2">
                <option>Semua jenjang</option>
                {levels.map((level) => <option key={level}>{level}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4 divide-y divide-slate-200">
            {lessons.map((lesson) => (
              <article key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold text-slate-800">{lesson.subject}  {lesson.level}</p>
                  <p className="mt-1 text-sm text-slate-600">{lesson.day}, {lesson.time}  Tutor {lesson.tutor}</p>
                </div>
                <button type="button" onClick={() => { void deleteLesson(lesson.id) }} className="rounded border border-rose-400 px-3 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-50">Hapus</button>
              </article>
            ))}
            {lessons.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada jadwal{selectedTutor ? ` untuk ${selectedTutor}` : ' pada jenjang ini'}.</p>}
          </div>
        </div>

        <form onSubmit={submit} className="p-5">
          <h2>{selectedTutor ? 'Tambah jadwal tutor' : 'Buat jadwal'}</h2>
          <label className="mt-4 block text-sm font-medium">Hari
            <select name="day" required className={ADMIN_FIELD}>{weekdays.map((day) => <option key={day}>{day}</option>)}</select>
          </label>
          <label className="mt-3 block text-sm font-medium">Waktu
            <input name="time" required placeholder="13.00-14.00" className={ADMIN_FIELD} />
          </label>
          <label className="mt-3 block text-sm font-medium">Jenjang
            <select name="level" required className={ADMIN_FIELD}>{levels.map((level) => <option key={level}>{level}</option>)}</select>
          </label>
          <label className="mt-3 block text-sm font-medium">Mata pelajaran
            <input name="subject" required className={ADMIN_FIELD} />
          </label>
          <label className="mt-3 block text-sm font-medium">Tutor
            <select name="tutor" required defaultValue={selectedTutor} className={ADMIN_FIELD}>
              {tutors.map((tutor) => <option key={tutor.email} value={tutor.name}>{tutor.name}</option>)}
            </select>
          </label>
          <button type="submit" disabled={!tutors.length} className="mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Simpan jadwal</button>
        </form>
      </section>
    </AdminPage>
  )
}
