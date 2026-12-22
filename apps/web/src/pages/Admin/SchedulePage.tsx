import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'

const levels = ['TK', 'SD kelas 1', 'SD kelas 2', 'SD kelas 3', 'SD kelas 4', 'SD kelas 5', 'SD kelas 6', 'SMP kelas 7', 'SMP kelas 8', 'SMP kelas 9']
const weekdays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

export default function SchedulePage() {
  const { data, tutors, addLesson, updateLesson, deleteLesson } = useAdminData()
  const [searchParams] = useSearchParams()
  const tutorParam = searchParams.get('tutor') ?? ''
  const selectedTutor = tutors.some((tutor) => tutor.name === tutorParam) ? tutorParam : ''
  const [filter, setFilter] = useState('Semua jenjang')
  const [editingId, setEditingId] = useState<string | null>(null)
  const lessons = data.lessons.filter((lesson) =>
    (filter === 'Semua jenjang' || lesson.level === filter) && (!selectedTutor || lesson.tutor === selectedTutor),
  )
  const editingLesson = data.lessons.find((lesson) => lesson.id === editingId) ?? null
  const editingTutorId = tutors.find((tutor) => tutor.name === editingLesson?.tutor)?.id ?? ''

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const payload = {
      day: String(values.get('day') ?? ''),
      time: String(values.get('time') ?? ''),
      level: String(values.get('level') ?? ''),
      subject: String(values.get('subject') ?? ''),
      tutorId: String(values.get('tutorId') ?? ''),
    }
    const success = editingLesson ? await updateLesson(editingLesson.id, payload) : await addLesson(payload)
    if (success) {
      form.reset()
      setEditingId(null)
    }
  }

  return (
    <AdminPage title="Atur jadwal" description="Susun sesi mingguan berdasarkan jenjang, mata pelajaran, dan tutor.">
      <div className="space-y-6">
        <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2>Jadwal kelas</h2>
                {selectedTutor && <p className="mt-1 text-sm text-slate-600">Jadwal {selectedTutor}</p>}
              </div>
              <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
                Filter jenjang
                <select value={filter} onChange={(event) => setFilter(event.currentTarget.value)} className="rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2">
                  <option>Semua jenjang</option>
                  {levels.map((level) => <option key={level}>{level}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-4 divide-y divide-slate-200">
              {lessons.map((lesson) => (
                <article key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800">{lesson.subject} · {lesson.level}</p>
                    <p className="mt-1 text-sm text-slate-600">{lesson.day}, {lesson.time} · Tutor {lesson.tutor}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={() => setEditingId(lesson.id)} className="rounded border border-amber-900/40 bg-[#fffdf5] px-3 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-50">Ubah</button>
                    <button type="button" onClick={() => { void deleteLesson(lesson.id) }} className="rounded border border-rose-400 px-3 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-50">Hapus</button>
                  </div>
                </article>
              ))}
              {lessons.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada jadwal{selectedTutor ? ` untuk ${selectedTutor}` : ' pada jenjang ini'}.</p>}
            </div>
          </div>

          <form key={editingLesson?.id ?? 'new'} onSubmit={submit} className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <h2>{editingLesson ? 'Ubah jadwal' : (selectedTutor ? 'Tambah jadwal tutor' : 'Buat jadwal')}</h2>
              {editingLesson && <button type="button" onClick={() => setEditingId(null)} className="text-xs font-semibold text-slate-600 underline underline-offset-4">Batal</button>}
            </div>
            <label className="mt-4 block text-sm font-medium">Hari
              <select name="day" required defaultValue={editingLesson?.day ?? weekdays[0]} className={ADMIN_FIELD}>{weekdays.map((day) => <option key={day}>{day}</option>)}</select>
            </label>
            <label className="mt-3 block text-sm font-medium">Waktu
              <input name="time" required defaultValue={editingLesson?.time ?? ''} placeholder="13.00-14.00" className={ADMIN_FIELD} />
            </label>
            <label className="mt-3 block text-sm font-medium">Jenjang
              <select name="level" required defaultValue={editingLesson?.level ?? levels[0]} className={ADMIN_FIELD}>{levels.map((level) => <option key={level}>{level}</option>)}</select>
            </label>
            <label className="mt-3 block text-sm font-medium">Mata pelajaran
              <input name="subject" required defaultValue={editingLesson?.subject ?? ''} className={ADMIN_FIELD} />
            </label>
            <label className="mt-3 block text-sm font-medium">Tutor
              <select name="tutorId" required defaultValue={editingTutorId || tutors[0]?.id || ''} className={ADMIN_FIELD}>
                {tutors.map((tutor) => <option key={tutor.id} value={tutor.id}>{tutor.name}</option>)}
              </select>
            </label>
            <button type="submit" disabled={!tutors.length} className="mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50">{editingLesson ? 'Simpan perubahan' : 'Simpan jadwal'}</button>
          </form>
        </section>
      </div>
    </AdminPage>
  )
}
