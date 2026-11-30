import { useEffect, useState } from 'react'

export default function AdminRoute() {
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    const user = localStorage.getItem('finansi-user')
    if (!user) {
      window.location.replace('/login')
      return
    }

    try {
      JSON.parse(user)
      setAuthorized(true)
    } catch {
      localStorage.removeItem('finansi-user')
      window.location.replace('/login')
    }
  }, [])

  if (!authorized) {
    return <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Memuat dashboard…</main>
  }
}
