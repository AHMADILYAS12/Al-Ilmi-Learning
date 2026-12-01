import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { homePaths, login } from '../../lib/Auth'
import { AuthShell, Field, FormError } from './AuthShell'

export default function Login() {
  const [error, setError] = useState<string>('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')

    const session = login(email, password)
    if (!session) {
      setError('Email atau kata sandi salah.')
      return
    }
    // Admin, tutor, dan siswa/orang tua masing-masing diarahkan ke beranda sendiri.
    window.location.assign(homePaths[session.role])
  }

  return (
    <AuthShell
      chalkLines={['Masuk untuk melihat jadwal,', 'absensi, dan laporan belajar.']}
      chalkText="Admin, tutor, dan siswa/orang tua masuk lewat halaman yang sama."
      title="Masuk"
      subtitle="Masuk ke akun Al-Ilmi Learning kamu."
    >
      <form
        onSubmit={handleSubmit}
        className="mt-[clamp(0.75rem,2vh,1.75rem)] space-y-[clamp(0.5rem,1.5vh,1rem)]"
      >
        <Field
          label="Email"
          required
          autoComplete="email"
          type="email"
          name="email"
          placeholder="nama@email.com"
        />
        <Field
          label="Kata sandi"
          required
          autoComplete="current-password"
          type="password"
          name="password"
          placeholder="Kata sandi"
        />

        {error && <FormError message={error} />}

        <button type="submit" className="sk-btn sk-btn-zamrud w-full py-[clamp(0.55rem,1.4vh,0.8rem)]!">
          Masuk
        </button>
      </form>

      <p className="mt-[clamp(0.6rem,2vh,1.5rem)] text-center text-sm text-[#44556a]">
        Belum punya akun?{' '}
        <Link to="/register" className="font-bold text-[#0a7c58] underline underline-offset-4 hover:text-[#066146]">
          Daftar
        </Link>
      </p>

      {/* Catatan tempel untuk akun demo */}
      <div className="mt-[clamp(0.75rem,2.6vh,2rem)] rounded-[3px] bg-[linear-gradient(165deg,#fff2a6,#f8dc55)] p-3 text-xs leading-5 text-[#2b2a1c] shadow-[0_1px_1px_rgba(0,0,0,0.2),0_14px_14px_-12px_rgba(60,35,10,0.75)]">
        <p className="font-bold">Akun demo (hapus sebelum rilis)</p>
        <p>Admin: admin@alilmi.test / admin123</p>
        <p>Tutor: tutor@alilmi.test / tutor123</p>
        <p>Murid: nadia@example.test / siswa123</p>
      </div>
    </AuthShell>
  )
}
