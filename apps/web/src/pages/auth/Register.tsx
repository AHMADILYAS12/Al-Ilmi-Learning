import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { homePaths, registerStudent } from '../../lib/Auth'
import { AuthShell, Field, FormError, PasswordField } from './AuthShell'

export default function Register() {
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const username = String(data.get('username') ?? '').trim().toLowerCase()
    const password = String(data.get('password') ?? '')
    const confirmation = String(data.get('confirmation') ?? '')

    if (!/^[a-z0-9][a-z0-9_.-]{2,29}$/.test(username)) {
      setError('Username 3 sampai 30 karakter, diawali huruf atau angka, hanya huruf, angka, titik, garis bawah, dan tanda hubung.')
      setLoading(false)
      return
    }
    if (password !== confirmation) {
      setError('Konfirmasi kata sandi belum cocok.')
      setLoading(false)
      return
    }

    const result = await registerStudent(name, email, username, password)
    if (!result.ok) {
      setError(result.error)
      setLoading(false)
      return
    }
    window.location.assign(homePaths[result.session.role])
  }

  return (
    <AuthShell
      chalkLines={['Satu akun untuk jadwal,', 'absensi, dan laporan belajar.']}
      chalkText="Setelah mendaftar, siswa mengikuti tes diagnostik agar tutor bisa memilihkan kelas yang paling cocok."
      title="Buat akun baru"
      subtitle="Daftar sebagai siswa atau orang tua untuk mulai belajar bersama tutor Al-Ilmi."
    >
      <form
        onSubmit={handleSubmit}
        className="mt-[clamp(0.75rem,2vh,1.75rem)] space-y-[clamp(0.5rem,1.5vh,1rem)]"
      >
        <Field
          label="Nama lengkap"
          required
          autoComplete="name"
          name="name"
          placeholder="Nama orang tua atau siswa"
        />
        <Field
          label="Email"
          required
          autoComplete="email"
          type="email"
          name="email"
          placeholder="nama@email.com"
        />
        <Field
          label="Username"
          required
          autoComplete="username"
          minLength={3}
          maxLength={30}
          pattern="[A-Za-z0-9][A-Za-z0-9_.-]{2,29}"
          name="username"
          placeholder="3 sampai 30 karakter"
        />
        <div className="grid gap-[clamp(0.5rem,1.5vh,1rem)] sm:grid-cols-2 sm:gap-x-3">
          <PasswordField
            label="Kata sandi"
            required
            minLength={8}
            autoComplete="new-password"
            name="password"
            placeholder="Minimal 8 karakter"
          />
          <PasswordField
            label="Konfirmasi kata sandi"
            required
            minLength={8}
            autoComplete="new-password"
            name="confirmation"
            placeholder="Ulangi kata sandi"
          />
        </div>

        {error && <FormError message={error} />}

        <button type="submit" disabled={loading} className="sk-btn sk-btn-zamrud w-full py-[clamp(0.55rem,1.4vh,0.8rem)]! disabled:opacity-60">
          {loading ? 'Memproses...' : 'Buat akun'}
        </button>
      </form>

      <p className="mt-[clamp(0.6rem,2vh,1.5rem)] text-center text-sm text-[#44556a]">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-bold text-[#0a7c58] underline underline-offset-4 hover:text-[#066146]">
          Masuk
        </Link>
      </p>
    </AuthShell>
  )
}
