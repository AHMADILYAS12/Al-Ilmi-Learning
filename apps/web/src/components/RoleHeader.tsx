import { getSession, type Role, roleLabels } from '../lib/Auth'
import NotificationIsland from './NotificationIsland'
import type { PortalData } from '../lib/PortalData'

type Props = { role: Exclude<Role, 'admin'>; description: string; data: PortalData; showGreeting?: boolean; showNotifications?: boolean }

export default function RoleHeader({ role, description, data, showGreeting = true, showNotifications = true }: Props) {
  const session = getSession()
  if (!showGreeting && !showNotifications) return null
  return (
    <header className="sk-app-heading flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
      {showGreeting && <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-emerald-800">Al-Ilmi Learning · {roleLabels[role]}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Halo, {session?.name ?? roleLabels[role]}.</h1>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>}
      {showNotifications && <NotificationIsland role={role} data={data} email={session?.email ?? ''} tutorName={session?.name} />}
    </header>
  )
}
