import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { authApi } from '../Services'
import { getSession, logout, roleLabels, type Role } from '../lib/Auth'
import PasswordInput from './PasswordInput'
import ProfileAvatar from './ProfileAvatar'
import { getProfilePhoto, removeProfilePhoto, resizeProfilePhoto, saveProfilePhoto } from '../lib/ProfilePhoto'

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export default function AccountSettingsPanel({ role }: { role: Role }) {
  const session = getSession()
  const inputRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState(() => getProfilePhoto(session?.email))
  const [photoMessage, setPhotoMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isPasswordFormOpen, setIsPasswordFormOpen] = useState(false)

  function openPasswordForm() {
    setPasswordMessage('')
    setPasswordError('')
    setCurrentPassword('')
    setNextPassword('')
    setConfirmPassword('')
    setIsPasswordFormOpen(true)
  }

  function closePasswordForm() {
    if (isChangingPassword) return
    setPasswordError('')
    setIsPasswordFormOpen(false)
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')
    if (nextPassword !== confirmPassword) {
      setPasswordError('Kata sandi baru dan konfirmasi tidak cocok.')
      return
    }
    setIsChangingPassword(true)
    try {
      await authApi.changePassword(currentPassword, nextPassword)
      setCurrentPassword('')
      setNextPassword('')
      setConfirmPassword('')
      setPasswordMessage('Kata sandi berhasil diperbarui.')
      setIsPasswordFormOpen(false)
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Kata sandi tidak dapat diperbarui.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file || !session?.email) return
    setIsSaving(true)
    setPhotoMessage('')
    try {
      const resized = await resizeProfilePhoto(file)
      saveProfilePhoto(session.email, resized)
      setPhoto(resized)
      setPhotoMessage('Foto profil berhasil diperbarui.')
    } catch (error) {
      setPhotoMessage(error instanceof Error ? error.message : 'Foto profil tidak dapat disimpan.')
    } finally {
      setIsSaving(false)
    }
  }

  function clearPhoto() {
    if (!session?.email) return
    removeProfilePhoto(session.email)
    setPhoto('')
    setPhotoMessage('Foto profil dihapus.')
  }

  return (
    <section className="p-5 sm:p-6">
      <div className="border-b border-amber-900/10 pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800">Akun</p>
        <h2 className="mt-2 text-lg font-semibold text-slate-900">Profil dan keamanan akun</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">Kelola identitas akun, foto profil, dan kata sandi yang digunakan untuk masuk ke portal.</p>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <ProfileAvatar email={session?.email} name={session?.name} size="lg" />
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{session?.name ?? 'Pengguna'}</p>
              <p className="mt-1 break-all text-sm text-slate-600">{session?.email ?? 'Email belum tersedia'}</p>
              <p className="mt-2 inline-flex rounded-full border border-amber-900/15 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">{roleLabels[role]}</p>
            </div>
          </div>
          <div className="mt-5 border-t border-amber-900/10 pt-4">
            <p className="text-sm font-medium text-slate-900">Foto profil</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">JPG, PNG, atau WebP. Maksimal 5 MB.</p>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" aria-label="Pilih foto profil" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => inputRef.current?.click()} disabled={isSaving} className="rounded-lg border border-amber-900/30 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-amber-50 disabled:opacity-60">{isSaving ? 'Menyimpan...' : photo ? 'Ganti foto' : 'Pilih foto'}</button>
              {photo && <button type="button" onClick={clearPhoto} disabled={isSaving} className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-800 shadow-sm transition hover:bg-rose-50 disabled:opacity-60">Hapus foto</button>}
            </div>
            {photoMessage && <p role="status" className="mt-3 rounded-lg border border-amber-900/10 bg-amber-50/60 px-3 py-2 text-sm text-slate-700">{photoMessage}</p>}
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-4 shadow-sm"><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Nama</dt><dd className="mt-2 font-semibold text-slate-900">{session?.name ?? 'Belum tersedia'}</dd></div>
            <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-4 shadow-sm"><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Email</dt><dd className="mt-2 break-all font-semibold text-slate-900">{session?.email ?? 'Belum tersedia'}</dd></div>
            <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-4 shadow-sm"><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Username</dt><dd className="mt-2 break-all font-semibold text-slate-900">{session?.username ?? 'Belum tersedia'}</dd></div>
            <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-4 shadow-sm"><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Peran</dt><dd className="mt-2 font-semibold text-slate-900">{roleLabels[role]}</dd></div>
          </dl>

          <div className="rounded-xl border border-amber-900/15 bg-white/50 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg border border-amber-900/15 bg-[#fffdf8] text-emerald-800" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7a4.5 4.5 0 1 0-9 0v3.5m-.75 0h10.5c.414 0 .75.336.75.75v7.5a.75.75 0 0 1-.75.75H6.75a.75.75 0 0 1-.75-.75v-7.5c0-.414.336-.75.75-.75Z" /></svg>
                  </span>
                  <h3 className="text-base font-semibold text-slate-900">Kata sandi</h3>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">Gunakan kata sandi yang kuat dan ubah secara berkala untuk menjaga keamanan akun.</p>
              </div>
              <button type="button" onClick={openPasswordForm} className="inline-flex items-center gap-2 rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Ganti kata sandi</button>
            </div>
            {passwordMessage && <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{passwordMessage}</p>}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-200/70 bg-rose-50/40 px-5 py-4">
        <div>
          <p className="text-sm font-medium text-slate-900">Sesi masuk</p>
          <p className="mt-1 text-sm text-slate-600">Selesai menggunakan portal? Keluar dari akun ini dengan aman.</p>
        </div>
        <button type="button" onClick={logout} className="rounded-lg border border-rose-300 bg-white px-4 py-2.5 text-sm font-semibold text-rose-800 shadow-sm transition hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Keluar</button>
      </div>

      {isPasswordFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Ganti kata sandi">
          <button type="button" className="absolute inset-0 bg-slate-900/45" aria-label="Tutup form ganti kata sandi" onClick={closePasswordForm} />
          <form onSubmit={handlePasswordChange} className="sk-modal-board relative z-10 w-full max-w-lg p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3 border-b border-amber-900/10 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">Keamanan</p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">Ganti kata sandi</h2>
                <p className="mt-0.5 text-sm text-slate-600">Masukkan sandi saat ini dan sandi baru.</p>
              </div>
              <button type="button" onClick={closePasswordForm} aria-label="Tutup" disabled={isChangingPassword} className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-amber-900/15 bg-white text-slate-600 transition hover:bg-amber-50 hover:text-slate-900 disabled:opacity-60">
                <CloseIcon />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <PasswordInput label="Kata sandi saat ini" labelClassName="block text-sm font-medium text-slate-800" inputClassName="w-full rounded-lg border border-amber-900/30 bg-[#fffdf8] px-3 py-2.5 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" name="currentPassword" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required autoComplete="current-password" />
              <div>
                <PasswordInput label="Kata sandi baru" labelClassName="block text-sm font-medium text-slate-800" inputClassName="w-full rounded-lg border border-amber-900/30 bg-[#fffdf8] px-3 py-2.5 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" name="nextPassword" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
                <p className="mt-1 text-xs text-slate-500">Minimal 8 karakter.</p>
              </div>
              <PasswordInput label="Konfirmasi kata sandi baru" labelClassName="block text-sm font-medium text-slate-800" inputClassName="w-full rounded-lg border border-amber-900/30 bg-[#fffdf8] px-3 py-2.5 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" name="confirmPassword" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
            </div>
            {passwordError && <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{passwordError}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-amber-900/10 pt-3">
              <button type="button" onClick={closePasswordForm} disabled={isChangingPassword} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60">Batal</button>
              <button type="submit" disabled={isChangingPassword} className="rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:opacity-60">{isChangingPassword ? 'Menyimpan...' : 'Simpan kata sandi'}</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
