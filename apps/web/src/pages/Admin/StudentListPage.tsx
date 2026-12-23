import { Fragment, useState, type FormEvent } from 'react'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import StudentAttendanceNav from './StudentAttendanceNav'

const levels = ['Belum dipilih', 'TK', 'SD kelas 1', 'SD kelas 2', 'SD kelas 3', 'SD kelas 4', 'SD kelas 5', 'SD kelas 6', 'SMP kelas 7', 'SMP kelas 8', 'SMP kelas 9']
const categories = ['Semua kelas', 'Belum dipilih', 'TK', 'SD', 'SMP']

function getCategory(level: string) {
  if (level.startsWith('SD')) return 'SD'
  if (level.startsWith('SMP')) return 'SMP'
  return level
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export default function StudentListPage() {
  const { data, addLearner, updateLearnerLevel, deleteLearner, resetDemoData } = useAdminData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua kelas')
  const [classLevel, setClassLevel] = useState('Semua kelas')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const availableLevels = levels.filter((item) => category === 'Semua kelas' || getCategory(item) === category)
  const filtered = data.learners.filter((learner) => {
    const search = query.trim().toLowerCase()
    return (!search || learner.name.toLowerCase().includes(search) || learner.email.toLowerCase().includes(search))
      && (category === 'Semua kelas' || getCategory(learner.level) === category)
      && (classLevel === 'Semua kelas' || learner.level === classLevel)
  }).sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level) || a.name.localeCompare(b.name, 'id'))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (await addLearner({ name: String(values.get('name') ?? ''), email: String(values.get('email') ?? ''), level: String(values.get('level') ?? '') })) {
      form.reset()
      setIsFormOpen(false)
    }
  }

  return (
    <AdminPage title="Daftar siswa" description="Cari siswa, atur jenjang, dan perbarui daftar kelas.">
      <div className="space-y-6">
        <StudentAttendanceNav />
        <section className="overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800">Siswa</p>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">Siswa aktif</h2>
              <p className="mt-1 text-sm text-slate-600">Cari, kelompokkan, dan perbarui jenjang siswa.</p>
            </div>
            <button type="button" onClick={() => setIsFormOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"><span aria-hidden="true" className="text-base leading-none">+</span>Tambah siswa</button>
          </div>
          <div role="group" aria-label="Kategori kelas siswa" className="flex gap-2 overflow-x-auto border-b border-slate-200 px-5 py-3">
            {categories.map((item) => (
              <button key={item} type="button" aria-pressed={category === item} onClick={() => { setCategory(item); setClassLevel('Semua kelas') }} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${category === item ? 'border-amber-950 bg-amber-200 text-amber-950 shadow-inner' : 'border-amber-900/25 bg-[#fffdf5] text-slate-700 hover:bg-amber-50'}`}>
                {item}{item === 'Semua kelas' ? ` (${data.learners.length})` : ` (${data.learners.filter((learner) => getCategory(learner.level) === item).length})`}
              </button>
            ))}
          </div>
          <div className="grid gap-3 border-b border-slate-200 p-5 sm:grid-cols-[minmax(0,1fr)_220px]">
            <label className="text-sm font-medium text-slate-800">Cari nama atau email<input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Ketik nama atau email..." className={ADMIN_FIELD} /></label>
            <label className="text-sm font-medium text-slate-800">Kelas<select value={classLevel} onChange={(event) => setClassLevel(event.currentTarget.value)} className={ADMIN_FIELD}><option value="Semua kelas">Semua kelas dalam kategori</option>{availableLevels.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[690px] text-left text-sm">
              <thead><tr className="text-slate-600"><th className="px-5 py-3 font-semibold">Nama</th><th className="px-5 py-3 font-semibold">Email</th><th className="px-5 py-3 font-semibold">Jenjang</th><th className="px-5 py-3 font-semibold">Aksi</th></tr></thead>
              <tbody className="divide-y divide-slate-200">
                {availableLevels.map((item) => {
                  const classLearners = filtered.filter((learner) => learner.level === item)
                  if (classLearners.length === 0) return null
                  return (
                    <Fragment key={item}>
                      <tr className="bg-amber-50/80"><th colSpan={4} className="px-5 py-2.5 text-left font-semibold text-amber-950">{item}<span className="ml-2 rounded-full bg-amber-200 px-2 py-0.5 text-xs">{classLearners.length} siswa</span></th></tr>
                      {classLearners.map((learner) => (
                        <tr key={learner.id} className="align-middle">
                          <th className="px-5 py-4 font-semibold text-slate-900">{learner.name}</th>
                          <td className="px-5 py-4 text-slate-700">{learner.email}</td>
                          <td className="px-5 py-4"><select aria-label={`Jenjang ${learner.name}`} value={learner.level} onChange={(event) => { void updateLearnerLevel(learner.id, event.currentTarget.value) }} className="rounded-lg border border-amber-900/30 bg-[#fffefb] px-2.5 py-2 text-sm">{levels.map((option) => <option key={option}>{option}</option>)}</select></td>
                          <td className="px-5 py-4"><button type="button" onClick={() => { void deleteLearner(learner.id, learner.name) }} className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-50">Hapus</button></td>
                        </tr>
                      ))}
                    </Fragment>
                  )
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={4} className="px-5 py-10 text-center text-slate-600">
                    {data.learners.length === 0
                      ? <div><p className="font-medium text-slate-700">Data siswa belum ada.</p><p className="mt-1 text-sm">Tambahkan siswa baru atau muat data contoh.</p><button type="button" onClick={resetDemoData} className="mt-4 rounded-lg border border-amber-900/30 bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-200">Muat data contoh</button></div>
                      : <div><p className="font-medium text-slate-700">Tidak ada siswa yang cocok.</p><p className="mt-1 text-sm">Coba ubah kata kunci atau filter kelas.</p></div>}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Tambah siswa">
            <button type="button" className="absolute inset-0 bg-slate-900/45" aria-label="Tutup form tambah siswa" onClick={() => setIsFormOpen(false)} />
            <form onSubmit={submit} className="sk-modal-board relative z-10 w-full max-w-xl p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 border-b border-amber-900/10 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">Siswa</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">Tambah siswa</h2>
                  <p className="mt-0.5 text-sm text-slate-600">Masukkan data siswa baru. Akun login dibuat otomatis dengan kata sandi awal <strong>siswa123</strong>.</p>
                </div>
                <button type="button" onClick={() => setIsFormOpen(false)} aria-label="Tutup" className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-amber-900/15 bg-white text-slate-600 transition hover:bg-amber-50 hover:text-slate-900"><CloseIcon /></button>
              </div>
              <div className="mt-4 space-y-3">
                <label className="block text-sm font-medium text-slate-800">Nama lengkap<input name="name" required className={ADMIN_FIELD} placeholder="Nama siswa" /></label>
                <label className="block text-sm font-medium text-slate-800">Email<input name="email" type="email" required className={ADMIN_FIELD} placeholder="nama@email.com" /></label>
                <label className="block text-sm font-medium text-slate-800">Jenjang<select name="level" className={ADMIN_FIELD}>{levels.map((item) => <option key={item}>{item}</option>)}</select></label>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-amber-900/10 pt-3">
                <button type="button" onClick={() => setIsFormOpen(false)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Batal</button>
                <button type="submit" className="rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800">Simpan siswa</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminPage>
  )
}
