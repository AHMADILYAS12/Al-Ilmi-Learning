import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { authApi } from '../Services'
import { getSession, logout, roleLabels, type Role } from '../lib/Auth'
import PasswordInput from './PasswordInput'
import ProfileAvatar from './ProfileAvatar'
import { getProfilePhoto, removeProfilePhoto, resizeProfilePhoto, saveProfilePhoto } from '../lib/ProfilePhoto'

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
      <h2>Akun</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">Informasi akun yang sedang digunakan untuk masuk ke portal.</p>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <ProfileAvatar email={session?.email} name={session?.name} size="lg" />
        <div>
          <p className="font-semibold text-slate-900">Foto profil</p>
          <p className="mt-1 text-sm text-slate-600">JPG, PNG, atau WebP. Maksimal 5 MB.</p>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" aria-label="Pilih foto profil" />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={isSaving} className="rounded-lg border border-amber-900/35 bg-[#fffdf5] px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-amber-50 disabled:opacity-60">{isSaving ? 'Menyimpan…' : photo ? 'Ganti foto' : 'Pilih foto'}</button>
            {photo && <button type="button" onClick={clearPhoto} disabled={isSaving} className="rounded-lg border border-rose-400 bg-[#fffdfb] px-3 py-2 text-sm font-semibold text-rose-900 shadow-sm transition hover:bg-rose-50 disabled:opacity-60">Hapus foto</button>}
          </div>
          {photoMessage && <p role="status" className="mt-2 text-sm text-slate-700">{photoMessage}</p>}
        </div>
      </div>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3">
          <dt className="text-sm text-slate-600">Nama</dt>
          <dd className="mt-1 font-semibold text-slate-900">{session?.name ?? 'Belum tersedia'}</dd>
        </div>
        <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3">
          <dt className="text-sm text-slate-600">Email</dt>
          <dd className="mt-1 break-all font-semibold text-slate-900">{session?.email ?? 'Belum tersedia'}</dd>
        </div>
        <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3">
          <dt className="text-sm text-slate-600">Username</dt>
          <dd className="mt-1 break-all font-semibold text-slate-900">{session?.username ?? 'Belum tersedia'}</dd>
        </div>
        <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3">
          <dt className="text-sm text-slate-600">Peran</dt>
          <dd className="mt-1 font-semibold text-slate-900">{roleLabels[role]}</dd>
        </div>
      </dl>
      <form onSubmit={handlePasswordChange} className="mt-6 border-t border-amber-900/15 pt-5">
        <h3 className="text-base font-semibold text-slate-900">Ganti kata sandi</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">Perbarui kata sandi bawaan setelah pertama kali masuk.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          <PasswordInput label="Kata sandi saat ini" labelClassName="block text-sm font-medium" inputClassName="w-full rounded-lg border border-amber-900/30 bg-[#fffdf5] px-3 py-2.5 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" name="currentPassword" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required autoComplete="current-password" />
          <PasswordInput label="Kata sandi baru" labelClassName="block text-sm font-medium" inputClassName="w-full rounded-lg border border-amber-900/30 bg-[#fffdf5] px-3 py-2.5 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" name="nextPassword" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
          <PasswordInput label="Konfirmasi kata sandi" labelClassName="block text-sm font-medium" inputClassName="w-full rounded-lg border border-amber-900/30 bg-[#fffdf5] px-3 py-2.5 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" name="confirmPassword" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={isChangingPassword} className="rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:opacity-60">{isChangingPassword ? 'Menyimpan…' : 'Simpan kata sandi'}</button>
          {passwordMessage && <p role="status" className="text-sm text-emerald-800">{passwordMessage}</p>}
          {passwordError && <p role="alert" className="text-sm text-rose-800">{passwordError}</p>}
        </div>
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-amber-900/15 pt-5">
        <p className="text-sm text-slate-600">Selesai menggunakan portal? Keluar dari akun ini.</p>
        <button type="button" onClick={logout} className="rounded-lg border border-rose-400 bg-[#fffdfb] px-4 py-2.5 text-sm font-semibold text-rose-900 shadow-sm transition hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Keluar</button>
      </div>
    </section>
  )
}
