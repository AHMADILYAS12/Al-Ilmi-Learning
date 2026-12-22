import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { clearAuth } from '../../Services'
import { AuthShell } from './AuthShell'

export default function Logout() {
  useEffect(() => {
    clearAuth()
  }, [])

  return (
    <AuthShell
      chalkLines={['Sesi Anda telah berakhir,', 'sampai jumpa lagi.']}
      chalkText="Masuk lagi untuk melanjutkan ke portal Al-Ilmi."
      title="Anda telah keluar"
      subtitle="Sesi di perangkat ini telah dihapus."
    >
      <p className="mt-4 text-sm leading-6 text-[#44556a]">Gunakan halaman masuk untuk membuka portal kembali.</p>
      <Link to="/login" className="sk-btn sk-btn-zamrud mt-4 block w-full py-[clamp(0.55rem,1.4vh,0.8rem)]! text-center">Ke halaman masuk</Link>
    </AuthShell>
  )
}
