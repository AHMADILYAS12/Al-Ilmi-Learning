import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'

const levels = ['TK', 'SD kelas 1', 'SD kelas 2', 'SD kelas 3', 'SD kelas 4', 'SD kelas 5', 'SD kelas 6', 'SMP kelas 7', 'SMP kelas 8', 'SMP kelas 9']
const weekdays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

function splitTimeRange(value?: string) {
  if (!value) return ['', '']
  const [start = '', end = ''] = value.split('-', 2).map((part) => part.trim().replace('.', ':'))
  return [start.slice(0, 5), end.slice(0, 5)]
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export default function SchedulePage() {
  const { data, tutors, addLesson, updateLesson, deleteLesson } = useAdminData()
  const [searchParams] = useSearchParams()
  const tutorParam = searchParams.get('tutor') ?? ''
  const selectedTutor = tutors.some((tutor) => tutor.name === tutorParam) ? tutorParam : ''
  const [filter, setFilter] = useState('Semua jenjang')
  const [dayFilter, setDayFilter] = useState('Semua hari')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const dayOrder = new Map(weekdays.map((day, index) => [day, index]))
  const lessons = data.lessons
    .filter((lesson) =>
      (filter === 'Semua jenjang' || lesson.level === filter)
      && (dayFilter === 'Semua hari' || lesson.day === dayFilter)
      && (!selectedTutor || lesson.tutor === selectedTutor),
    )
    .sort((a, b) => (dayOrder.get(a.day) ?? 99) - (dayOrder.get(b.day) ?? 99) || a.time.localeCompare(b.time) || a.level.localeCompare(b.level, 'id'))
  const editingLesson = data.lessons.find((lesson) => lesson.id === editingId) ?? null
  const editingTutorId = tutors.find((tutor) => tutor.name === editingLesson?.tutor)?.id ?? ''
  const [startDefault, endDefault] = splitTimeRange(editingLesson?.time)

  function openCreate() {
    setEditingId(null)
    setIsFormOpen(true)
  }

  function openEdit(id: string) {
    setEditingId(id)
    setIsFormOpen(true)
  }

  function closeForm() {
    setEditingId(null)
    setIsFormOpen(false)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const startTime = String(values.get('startTime') ?? '')
    const endTime = String(values.get('endTime') ?? '')
    const payload = {
      day: String(values.get('day') ?? ''),
      time: `${startTime}-${endTime}`,
      level: String(values.get('level') ?? ''),
      subject: String(values.get('subject') ?? ''),
      tutorId: String(values.get('tutorId') ?? ''),
    }
    const success = editingLesson ? await updateLesson(editingLesson.id, payload) : await addLesson(payload)
    if (success) {
      form.reset()
      closeForm()
    }
  }

  return (
    <AdminPage title="Atur jadwal" description="Susun sesi mingguan berdasarkan jenjang, mata pelajaran, dan tutor.">
      <div className="space-y-6">
        <section className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-amber-900/10 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800">Jadwal</p>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">Jadwal kelas</h2>
              <p className="mt-1 text-sm text-slate-600">{selectedTutor ? `Menampilkan jadwal untuk ${selectedTutor}.` : 'Kelola jadwal mingguan berdasarkan jenjang, mapel, dan tutor.'}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm font-medium text-slate-700">
                <span className="sr-only">Filter hari</span>
                <select value={dayFilter} onChange={(event) => setDayFilter(event.currentTarget.value)} className="rounded-lg border border-amber-900/30 bg-[#fffdf8] px-3 py-2.5 text-sm text-slate-800">
                  <option>Semua hari</option>
                  {weekdays.map((day) => <option key={day}>{day}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                <span className="sr-only">Filter jenjang</span>
                <select value={filter} onChange={(event) => setFilter(event.currentTarget.value)} className="rounded-lg border border-amber-900/30 bg-[#fffdf8] px-3 py-2.5 text-sm text-slate-800">
                  <option>Semua jenjang</option>
                  {levels.map((level) => <option key={level}>{level}</option>)}
                </select>
              </label>
              <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800">
                <span aria-hidden="true" className="text-base leading-none">+</span>
                Tambah jadwal
              </button>
            </div>
          </div>
          <div className="mt-4 divide-y divide-slate-200">
            {lessons.map((lesson) => (
              <article key={lesson.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{lesson.subject}</p>
                    <span className="rounded-full border border-amber-900/15 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-950">{lesson.level}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{lesson.day} · {lesson.time}</p>
                  <p className="mt-1 text-xs text-slate-500">Tutor: {lesson.tutor}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => openEdit(lesson.id)} className="rounded-lg border border-amber-900/25 bg-[#fffdf5] px-3 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-50">Ubah</button>
                  <button type="button" onClick={() => { if (editingId === lesson.id) closeForm(); void deleteLesson(lesson.id) }} className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-50">Hapus</button>
                </div>
              </article>
            ))}
            {lessons.length === 0 && (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-slate-700">Belum ada jadwal{selectedTutor ? ` untuk ${selectedTutor}` : ' pada filter ini'}.</p>
                <p className="mt-1 text-sm text-slate-500">{dayFilter !== 'Semua hari' || filter !== 'Semua jenjang' ? 'Coba ubah filter hari atau jenjang.' : 'Klik “Tambah jadwal” untuk membuat jadwal baru.'}</p>
              </div>
            )}
          </div>
        </section>

        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-label={editingLesson ? 'Ubah jadwal' : 'Tambah jadwal'}>
            <button type="button" className="absolute inset-0 bg-slate-900/45" aria-label="Tutup form jadwal" onClick={closeForm} />
            <form key={editingLesson?.id ?? 'new'} onSubmit={submit} className="sk-modal-board relative z-10 w-full max-w-2xl p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 border-b border-amber-900/10 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">Jadwal</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">{editingLesson ? 'Ubah jadwal' : (selectedTutor ? 'Tambah jadwal tutor' : 'Tambah jadwal')}</h2>
                  <p className="mt-0.5 text-sm text-slate-600">Isi detail sesi belajar.</p>
                </div>
                <button type="button" onClick={closeForm} aria-label="Tutup" className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-amber-900/15 bg-white text-slate-600 transition hover:bg-amber-50 hover:text-slate-900">
                  <CloseIcon />
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-800">Hari
                  <select name="day" required defaultValue={editingLesson?.day ?? weekdays[0]} className={ADMIN_FIELD}>{weekdays.map((day) => <option key={day}>{day}</option>)}</select>
                </label>

                <label className="block text-sm font-medium text-slate-800">Jenjang
                  <select name="level" required defaultValue={editingLesson?.level ?? levels[0]} className={ADMIN_FIELD}>{levels.map((level) => <option key={level}>{level}</option>)}</select>
                </label>

                <div className="block text-sm font-medium text-slate-800 sm:col-span-2">
                  <p>Waktu belajar</p>
                  <div className="mt-1.5 grid grid-cols-2 items-end gap-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-500">Jam mulai</span>
                      <input name="startTime" type="time" required defaultValue={startDefault} className={ADMIN_FIELD + ' mt-0'} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-500">Jam selesai</span>
                      <input name="endTime" type="time" required defaultValue={endDefault} className={ADMIN_FIELD + ' mt-0'} />
                    </label>
                  </div>
                </div>

                <label className="block text-sm font-medium text-slate-800">Mata pelajaran
                  <input name="subject" required defaultValue={editingLesson?.subject ?? ''} className={ADMIN_FIELD} placeholder="Contoh: Matematika" />
                </label>

                <label className="block text-sm font-medium text-slate-800">Tutor
                  <select name="tutorId" required defaultValue={editingTutorId || tutors[0]?.id || ''} className={ADMIN_FIELD}>
                    {tutors.map((tutor) => <option key={tutor.id} value={tutor.id}>{tutor.name}</option>)}
                  </select>
                </label>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-amber-900/10 pt-3">
                <button type="button" onClick={closeForm} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Batal</button>
                <button type="submit" disabled={!tutors.length} className="rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50">{editingLesson ? 'Simpan perubahan' : 'Simpan jadwal'}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminPage>
  )
}
