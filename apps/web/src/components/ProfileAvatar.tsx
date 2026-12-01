import { useEffect, useState } from 'react'
import { getProfilePhoto } from '../lib/ProfilePhoto'

export default function ProfileAvatar({ email, name, size = 'sm' }: { email?: string; name?: string; size?: 'sm' | 'lg' }) {
  const [photo, setPhoto] = useState(() => getProfilePhoto(email))

  useEffect(() => {
    const refreshPhoto = () => setPhoto(getProfilePhoto(email))
    window.addEventListener('alilmi-profile-photo-change', refreshPhoto)
    window.addEventListener('storage', refreshPhoto)
    return () => {
      window.removeEventListener('alilmi-profile-photo-change', refreshPhoto)
      window.removeEventListener('storage', refreshPhoto)
    }
  }, [email])

  const initials = name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'A'
  const dimensions = size === 'lg' ? 'size-24 text-2xl' : 'size-10 text-sm'

  return photo ? (
    <img src={photo} alt={`Foto profil ${name ?? 'akun'}`} className={`${dimensions} shrink-0 rounded-full border-2 border-amber-900/25 object-cover shadow-sm`} />
  ) : (
    <span aria-label={`Foto profil ${name ?? 'akun'}`} role="img" className={`${dimensions} grid shrink-0 place-items-center rounded-full border-2 border-amber-900/25 bg-[#f2dfb9] font-bold text-emerald-950 shadow-inner`}>
      {initials}
    </span>
  )
}
