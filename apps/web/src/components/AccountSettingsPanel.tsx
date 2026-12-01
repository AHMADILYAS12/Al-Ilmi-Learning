import { useRef, useState, type ChangeEvent } from 'react'
import { getSession, logout, roleLabels, type Role } from '../lib/Auth'
import ProfileAvatar from './ProfileAvatar'
import { getProfilePhoto, removeProfilePhoto, resizeProfilePhoto, saveProfilePhoto } from '../lib/ProfilePhoto'

export default function AccountSettingsPanel({ role }: { role: Role }) {
  const session = getSession()
  const inputRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState(() => getProfilePhoto(session?.email))
  const [photoMessage, setPhotoMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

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
      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3">
          <dt className="text-sm text-slate-600">Nama</dt>
          <dd className="mt-1 font-semibold text-slate-900">{session?.name ?? '—'}</dd>
        </div>
        <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3">
          <dt className="text-sm text-slate-600">Email</dt>
          <dd className="mt-1 break-all font-semibold text-slate-900">{session?.email ?? '—'}</dd>
        </div>
        <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3">
          <dt className="text-sm text-slate-600">Peran</dt>
          <dd className="mt-1 font-semibold text-slate-900">{roleLabels[role]}</dd>
        </div>
      </dl>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-amber-900/15 pt-5">
        <p className="text-sm text-slate-600">Selesai menggunakan portal? Keluar dari akun ini.</p>
        <button type="button" onClick={logout} className="rounded-lg border border-rose-400 bg-[#fffdfb] px-4 py-2.5 text-sm font-semibold text-rose-900 shadow-sm transition hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Keluar</button>
      </div>
    </section>
  )
}
