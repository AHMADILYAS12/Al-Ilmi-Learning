import type { ReactNode } from 'react'
import { useAdminData } from './AdminDataContext'
import { getSession } from '../../lib/Auth'
import NotificationIsland from '../../components/NotificationIsland'

export const ADMIN_FIELD = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100'

export function AdminStat({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return <article className="sk-app-stat p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p><p className="mt-2 text-xs text-slate-600">{detail}</p></article>
}

export default function AdminPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const { message, data } = useAdminData()
  const session = getSession()
  return (
    <main className="sk-role-content sk-page sk-app min-h-[calc(100dvh-4rem)] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="sk-app-heading mt-2 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-7">
          <div><h1>{title}</h1><p className="mt-1 text-sm">{description}</p></div>
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">Mode demo · tersimpan di browser ini</span>
        </header>
        <NotificationIsland role="admin" data={data} email={session?.email ?? ''} />
        {message && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
        {children}
      </div>
    </main>
  )
}
