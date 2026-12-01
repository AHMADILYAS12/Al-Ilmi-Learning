import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { getSession, homePaths, type Role } from '../../lib/Auth'

type ProtectedRouteProps = {
  allow: readonly Role[]
}

// Pengganti AdminRoute: satu penjaga untuk semua peran.
// Contoh: <ProtectedRoute allow={['admin']}>...</ProtectedRoute>
export default function ProtectedRoute({ allow }: ProtectedRouteProps) {
  const session = getSession()
  const permitted = session !== null && allow.includes(session.role)

  useEffect(() => {
    if (!session) {
      window.location.replace('/login')
    } else if (!permitted) {
      window.location.replace(homePaths[session.role])
    }
  }, [session, permitted])

  if (!permitted) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">
        Memuat halaman…
      </main>
    )
  }

  return <Outlet />
}
