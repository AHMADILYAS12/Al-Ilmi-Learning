import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import PasswordInput from '../../components/PasswordInput'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export default function TutorListPage() {
  const { data, tutors, addTutor, deleteTutor } = useAdminData()
  const [isFormOpen, setIsFormOpen] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (await addTutor({
      name: String(values.get('name') ?? ''),
      email: String(values.get('email') ?? ''),
      username: String(values.get('username') ?? '').trim().toLowerCase(),
      password: String(values.get('password') ?? ''),
    })) {
      form.reset()
      setIsFormOpen(false)
    }
  }

  return (
    <AdminPage title="Daftar tutor" description="Buat akun tutor dan lihat jumlah kelas yang diampu.">
      <div className="space-y-6">
        <section className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-amber-900/10 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800">Tutor</p>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">Akun tutor</h2>
              <p className="mt-1 text-sm text-slate-600">Kelola akun tutor dan lihat jumlah jadwal yang diampu.</p>
            </div>
            <button type="button" onClick={() => setIsFormOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"><span aria-hidden="true" className="text-base leading-none">+</span>Tambah tutor</button>
          </div>
          <div className="mt-4 divide-y divide-slate-200">
            {tutors.map((tutor) => {
              const lessonCount = data.lessons.filter((lesson) => lesson.tutor === tutor.name).length
              return (
                <article key={tutor.email} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{tutor.name}</p>
                    <p className="mt-1 break-all text-sm text-slate-600">{tutor.email}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-amber-900/15 bg-[#fffdf5] px-2.5 py-1 text-xs font-medium text-slate-700">Username: {tutor.username}</span>
                      <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">{lessonCount} jadwal</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link to={`/admin/jadwal?tutor=${encodeURIComponent(tutor.name)}`} className="rounded-lg border border-emerald-900/30 bg-[#fffdf5] px-3 py-2 text-sm font-semibold text-emerald-950 shadow-sm transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
                      Atur jadwal
                    </Link>
                    <button type="button" onClick={() => { void deleteTutor(tutor.id, tutor.name) }} className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-800 transition hover:bg-rose-50">
                      Hapus
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
          {tutors.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-700">Belum ada akun tutor.</p>
              <p className="mt-1 text-sm text-slate-500">Buat akun tutor untuk mulai mengatur jadwal.</p>
            </div>
          )}
        </section>

        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Tambah tutor">
            <button type="button" className="absolute inset-0 bg-slate-900/45" aria-label="Tutup form tambah tutor" onClick={() => setIsFormOpen(false)} />
            <form onSubmit={submit} className="sk-modal-board relative z-10 w-full max-w-xl p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 border-b border-amber-900/10 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">Tutor</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">Buat akun tutor</h2>
                  <p className="mt-0.5 text-sm text-slate-600">Isi data akun tutor.</p>
                </div>
                <button type="button" onClick={() => setIsFormOpen(false)} aria-label="Tutup" className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-amber-900/15 bg-white text-slate-600 transition hover:bg-amber-50 hover:text-slate-900"><CloseIcon /></button>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-800">Nama lengkap<input name="name" required autoComplete="name" className={ADMIN_FIELD} placeholder="Nama tutor" /></label>
                <label className="block text-sm font-medium text-slate-800">Username<input name="username" required autoComplete="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,29}" className={ADMIN_FIELD} placeholder="tutor.ilyas" /></label>
                <label className="block text-sm font-medium text-slate-800 sm:col-span-2">Email<input name="email" type="email" required autoComplete="email" className={ADMIN_FIELD} placeholder="nama@email.com" /></label>
                <div className="sm:col-span-2">
                  <PasswordInput label="Kata sandi awal" labelClassName="block text-sm font-medium text-slate-800" inputClassName={ADMIN_FIELD} name="password" required minLength={8} autoComplete="new-password" />
                  <p className="mt-1 text-xs text-slate-500">Username 3–30 karakter (huruf/angka/titik/garis bawah), sandi minimal 8 karakter.</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-amber-900/10 pt-3">
                <button type="button" onClick={() => setIsFormOpen(false)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Batal</button>
                <button type="submit" className="rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800">Buat akun</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminPage>
  )
}
