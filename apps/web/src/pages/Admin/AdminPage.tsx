import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useAdminData } from './AdminDataContext'
import { getSession } from '../../lib/Auth'
import NotificationIsland from '../../components/NotificationIsland'

export const ADMIN_FIELD = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100'

export function AdminStat({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  const panjang = typeof value === 'string' && value.length > 10
  return (
    <article className="sk-app-stat flex h-full flex-col p-5">
      <p className="text-sm text-[#44556a]">{label}</p>
      <p className={`mt-2 font-bold tracking-tight text-[#1f2f44] tabular-nums ${panjang ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'}`}>{value}</p>
      <p className="mt-auto pt-2 text-xs leading-5 text-[#44556a]">{detail}</p>
    </article>
  )
}

export default function AdminPage({ children }: { title: string; description: string; children: ReactNode }) {
  const { message, data, setMessage } = useAdminData()
  const session = getSession()
  const isAdminHome = useLocation().pathname.replace(/\/+$/, '') === '/admin'

  useEffect(() => {
    if (!message) return
    const id = window.setTimeout(() => setMessage(''), message.includes('kata sandi awal') ? 10000 : 1800)
    return () => window.clearTimeout(id)
  }, [message, setMessage])

  return (
    <main className="sk-role-content sk-page sk-app min-h-[calc(100dvh-4rem)] px-4 pt-4 pb-8 sm:px-8">
      <div className="mx-auto min-w-0 max-w-6xl">
        {isAdminHome && <NotificationIsland role="admin" data={data} email={session?.email ?? ''} />}
        <div className="min-w-0 [&>*:first-child]:!mt-0">{children}</div>
        {message && <p role="status" className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-lg">{message}</p>}
      </div>
    </main>
  )
}
