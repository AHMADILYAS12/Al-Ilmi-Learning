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

export default function StudentListPage() {
  const { data, addLearner, updateLearnerLevel, deleteLearner, resetDemoData } = useAdminData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua kelas')
  const [classLevel, setClassLevel] = useState('Semua kelas')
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
    if (await addLearner({ name: String(values.get('name') ?? ''), email: String(values.get('email') ?? ''), level: String(values.get('level') ?? '') })) form.reset()
  }

  return (
    <AdminPage title="Daftar siswa" description="Cari siswa, atur jenjang, dan perbarui daftar kelas.">
      <div className="space-y-6">
        <StudentAttendanceNav />
        <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4"><h2>Siswa aktif</h2><p className="mt-1 text-sm text-slate-600">Data siswa tersimpan di database.</p></div>
            <div role="group" aria-label="Kategori kelas siswa" className="flex gap-2 overflow-x-auto border-b border-slate-200 px-5 py-3">
              {categories.map((item) => (
                <button key={item} type="button" aria-pressed={category === item} onClick={() => { setCategory(item); setClassLevel('Semua kelas') }} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${category === item ? 'border-amber-950 bg-amber-200 text-amber-950 shadow-inner' : 'border-amber-900/25 bg-[#fffdf5] text-slate-700 hover:bg-amber-50'}`}>
                  {item}{item === 'Semua kelas' ? ` (${data.learners.length})` : ` (${data.learners.filter((learner) => getCategory(learner.level) === item).length})`}
                </button>
              ))}
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_220px]">
              <label className="text-sm font-medium">Cari nama atau email<input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Ketik untuk mencari" className={ADMIN_FIELD} /></label>
              <label className="text-sm font-medium">Kelas<select value={classLevel} onChange={(event) => setClassLevel(event.currentTarget.value)} className={ADMIN_FIELD}><option value="Semua kelas">Semua kelas dalam kategori</option>{availableLevels.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[690px] text-left text-sm">
                <thead><tr><th className="px-5 py-3">Nama</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Jenjang</th><th className="px-5 py-3">Aksi</th></tr></thead>
                <tbody className="divide-y divide-slate-200">
                  {availableLevels.map((item) => {
                    const classLearners = filtered.filter((learner) => learner.level === item)
                    if (classLearners.length === 0) return null
                    return (
                      <Fragment key={item}>
                        <tr className="bg-amber-50/80"><th colSpan={4} className="px-5 py-2.5 text-left font-semibold text-amber-950">{item}<span className="ml-2 rounded-full bg-amber-200 px-2 py-0.5 text-xs">{classLearners.length} siswa</span></th></tr>
                        {classLearners.map((learner) => (
                          <tr key={learner.id}>
                            <th className="px-5 py-4 font-semibold">{learner.name}</th>
                            <td className="px-5 py-4">{learner.email}</td>
                            <td className="px-5 py-4"><select aria-label={`Jenjang ${learner.name}`} value={learner.level} onChange={(event) => { void updateLearnerLevel(learner.id, event.currentTarget.value) }} className="rounded border border-amber-900/40 bg-[#fffefb] px-2.5 py-2">{levels.map((option) => <option key={option}>{option}</option>)}</select></td>
                            <td className="px-5 py-4"><button type="button" onClick={() => { void deleteLearner(learner.id) }} className="rounded border border-rose-400 px-3 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-50">Hapus</button></td>
                          </tr>
                        ))}
                      </Fragment>
                    )
                  })}
                  {filtered.length === 0 && (
                    <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-600">
                      {data.learners.length === 0
                        ? <div><p>Data siswa belum ada.</p><button type="button" onClick={resetDemoData} className="mt-3 rounded-lg border border-amber-900 bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-200">Info data</button></div>
                        : 'Tidak ada siswa yang cocok dengan pencarian atau jenjang ini.'}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <form onSubmit={submit} className="p-5 sm:p-6">
            <h2>Tambah siswa</h2>
            <label className="mt-4 block text-sm font-medium">Nama lengkap<input name="name" required className={ADMIN_FIELD} /></label>
            <label className="mt-3 block text-sm font-medium">Email<input name="email" type="email" required className={ADMIN_FIELD} /></label>
            <label className="mt-3 block text-sm font-medium">Jenjang<select name="level" className={ADMIN_FIELD}>{levels.map((item) => <option key={item}>{item}</option>)}</select></label>
            <button type="submit" className="mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-semibold">Simpan siswa</button>
          </form>
        </section>
      </div>
    </AdminPage>
  )
}
