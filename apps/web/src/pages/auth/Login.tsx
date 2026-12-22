import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { homePaths, login, loginWithGoogle } from '../../lib/Auth'
import { AuthShell, Field, FormError, PasswordField } from './AuthShell'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential?: string }) => void }) => void
          renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void
        }
      }
    }
  }
}

export default function Login() {
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const googleButtonRef = useRef<HTMLDivElement | null>(null)
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

  useEffect(() => {
    if (!googleClientId || !googleButtonRef.current) return
    const render = () => {
      if (!window.google || !googleButtonRef.current) return
      googleButtonRef.current.innerHTML = ''
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          if (!credential) {
            setError('Login Google gagal.')
            return
          }
          setLoading(true)
          setError('')
          const result = await loginWithGoogle(credential)
          if (!result.ok) {
            setError(result.error)
            setLoading(false)
            return
          }
          window.location.assign(homePaths[result.session.role])
        },
      })
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: Math.min(360, googleButtonRef.current.offsetWidth || 320),
      })
    }

    const existing = document.querySelector('script[data-google-gsi="true"]') as HTMLScriptElement | null
    if (window.google) {
      render()
      return
    }
    if (existing) {
      existing.addEventListener('load', render, { once: true })
      return () => existing.removeEventListener('load', render)
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.dataset.googleGsi = 'true'
    script.onload = render
    document.head.appendChild(script)
  }, [googleClientId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    const data = new FormData(event.currentTarget)
    const identifier = String(data.get('identifier') ?? '').trim()
    const password = String(data.get('password') ?? '')

    const result = await login(identifier, password)
    if (!result.ok) {
      setError(result.error)
      setLoading(false)
      return
    }
    window.location.assign(homePaths[result.session.role])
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
          label="Email atau username"
          required
          autoComplete="username"
          name="identifier"
          placeholder="nama@email.com atau username"
        />
        <PasswordField
          label="Kata sandi"
          required
          autoComplete="current-password"
          name="password"
          placeholder="Kata sandi"
        />

        {error && <FormError message={error} />}

        <button type="submit" disabled={loading} className="sk-btn sk-btn-zamrud w-full py-[clamp(0.55rem,1.4vh,0.8rem)]! disabled:opacity-60">
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      {googleClientId && (
        <div className="mt-4">
          <div className="my-3 flex items-center gap-3 text-xs text-[#44556a]">
            <span className="h-px flex-1 bg-[#d7d0c4]" />
            <span>atau</span>
            <span className="h-px flex-1 bg-[#d7d0c4]" />
          </div>
          <div ref={googleButtonRef} className="flex justify-center" />
        </div>
      )}

      <p className="mt-[clamp(0.6rem,2vh,1.5rem)] text-center text-sm text-[#44556a]">
        Belum punya akun?{' '}
        <Link to="/register" className="font-bold text-[#0a7c58] underline underline-offset-4 hover:text-[#066146]">
          Daftar
        </Link>
      </p>

      <div className="mt-[clamp(0.75rem,2.6vh,2rem)] rounded-[3px] bg-[linear-gradient(165deg,#fff2a6,#f8dc55)] p-3 text-xs leading-5 text-[#2b2a1c] shadow-[0_1px_1px_rgba(0,0,0,0.2),0_14px_14px_-12px_rgba(60,35,10,0.75)]">
        <p className="font-bold">Akun demo (hapus sebelum rilis)</p>
        <p>Admin: admin@alilmi.test / admin123</p>
        <p>Tutor: tutor@alilmi.test / tutor123</p>
        <p>Murid: nadia@example.test / siswa123</p>
      </div>
    </AuthShell>
  )
}
