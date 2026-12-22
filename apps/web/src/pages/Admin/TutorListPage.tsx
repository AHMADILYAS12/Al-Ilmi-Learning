import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import PasswordInput from '../../components/PasswordInput'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'

export default function TutorListPage() {
  const { data, tutors, addTutor } = useAdminData()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (await addTutor({
      name: String(values.get('name') ?? ''),
      email: String(values.get('email') ?? ''),
      username: String(values.get('username') ?? '').trim().toLowerCase(),
      password: String(values.get('password') ?? ''),
    })) form.reset()
  }

  return (
    <AdminPage title="Daftar tutor" description="Buat akun tutor dan lihat jumlah kelas yang diampu.">
      <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="p-5 sm:p-6">
          <h2>Akun tutor</h2>
          <p className="mt-1 text-sm text-slate-600">Kata sandi tidak ditampilkan dalam daftar.</p>
          <div className="mt-4 divide-y divide-slate-200">
            {tutors.map((tutor) => (
              <article key={tutor.email} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{tutor.name}</p>
                  <p className="mt-1 break-all text-sm text-slate-600">{tutor.email}</p>
                  <p className="text-xs text-slate-500">Username: {tutor.username}</p>
                  <span className="mt-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                    {data.lessons.filter((lesson) => lesson.tutor === tutor.name).length} jadwal
                  </span>
                </div>
                <Link to={`/admin/jadwal?tutor=${encodeURIComponent(tutor.name)}`} className="shrink-0 rounded-lg border border-emerald-900/30 bg-[#fffdf5] px-3 py-2 text-sm font-semibold text-emerald-950 shadow-sm transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
                  Atur jadwal
                </Link>
              </article>
            ))}
          </div>
          {tutors.length === 0 && <p className="mt-4 text-sm text-slate-600">Belum ada akun tutor. Buat akun tutor untuk mulai mengatur jadwal.</p>}
        </div>

        <form onSubmit={submit} className="p-5 sm:p-6">
          <h2>Buat akun tutor</h2>
          <label className="mt-4 block text-sm font-medium">Nama lengkap<input name="name" required autoComplete="name" className={ADMIN_FIELD} /></label>
          <label className="mt-3 block text-sm font-medium">Email<input name="email" type="email" required autoComplete="email" className={ADMIN_FIELD} /></label>
          <label className="mt-3 block text-sm font-medium">Username<input name="username" required autoComplete="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9][A-Za-z0-9_.-]{2,29}" className={ADMIN_FIELD} /></label>
          <PasswordInput label="Kata sandi awal" labelClassName="mt-3 block text-sm font-medium" inputClassName={ADMIN_FIELD} name="password" required minLength={8} autoComplete="new-password" />
          <button type="submit" className="mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-semibold">Buat akun</button>
        </form>
      </section>
    </AdminPage>
  )
}
