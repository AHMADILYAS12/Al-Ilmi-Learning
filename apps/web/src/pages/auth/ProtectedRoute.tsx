import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { getSession, homePaths, refreshSession, type Role, type Session } from '../../lib/Auth'

type ProtectedRouteProps = {
  allow: readonly Role[]
}

export default function ProtectedRoute({ allow }: ProtectedRouteProps) {
  const [session, setSession] = useState<Session | null>(() => getSession())
  const [checked, setChecked] = useState(false)
  const allowKey = allow.join(',')
  const permitted = session !== null && allowKey.split(',').includes(session.role)

  useEffect(() => {
    let active = true
    const stored = getSession()
    if (!stored) {
      window.location.replace('/login')
      return
    }
    void refreshSession().then((fresh) => {
      if (!active) return
      if (!fresh) {
        window.location.replace('/login')
        return
      }
      if (!allowKey.split(',').includes(fresh.role)) {
        window.location.replace(homePaths[fresh.role])
        return
      }
      setSession(fresh)
      setChecked(true)
    })
    return () => {
      active = false
    }
  }, [allowKey])

  if (!checked || !permitted) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">
        Memuat halaman…
      </main>
    )
  }

  return <Outlet />
}
