import { useState, type FormEvent } from 'react'
import { api } from '../../Services'
import { useStudentData } from './StudentDataContext'

const levels = ['TK','SD kelas 1','SD kelas 2','SD kelas 3','SD kelas 4','SD kelas 5','SD kelas 6','SMP kelas 7','SMP kelas 8','SMP kelas 9']

export default function StudentProfileSetupPage() {
  const { learner, refresh } = useStudentData()
  const [level, setLevel] = useState(learner?.level && learner.level !== 'Belum dipilih' ? learner.level : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!level) { setError('Pilih jenjang/kelas terlebih dahulu.'); return }
    setSaving(true)
    setError('')
    try {
      await api.updateMyLevel(level)
      await refresh()
      window.location.assign('/siswa')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan biodata.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="sk-role-content sk-page sk-app min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-xl">
        <section className="p-6 sm:p-8">
          <p className="text-sm font-semibold text-emerald-800">Al-Ilmi Learning</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Lengkapi biodata siswa</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Pilih jenjang/kelas agar jadwal, absensi, nilai, dan fitur lainnya sesuai untuk akun ini.</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-bold text-[#2a3542]">Jenjang / kelas</span>
              <select value={level} onChange={(e) => setLevel(e.target.value)} required className="sk-input">
                <option value="" disabled>Pilih jenjang</option>
                {levels.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            {error && <p role="alert" className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">{error}</p>}
            <button type="submit" disabled={saving} className="sk-btn sk-btn-zamrud w-full py-3 disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan dan lanjutkan'}</button>
          </form>
        </section>
      </div>
    </main>
  )
}
