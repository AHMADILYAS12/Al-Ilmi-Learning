import { Outlet, useLocation } from 'react-router-dom'
import RouteTransition from '../components/RouteTransition'
import ChatPopup from '../components/ChatPopup'
import NotificationIsland from '../components/NotificationIsland'
import { getSession, type Role } from '../lib/Auth'
import type { PortalData } from '../lib/PortalData'

type RoleShellProps = {
  role: Exclude<Role, 'admin'>
  home: string
  message: string
  data: PortalData
}

export default function RoleShell({ role, home, message, data }: RoleShellProps) {
  const location = useLocation()
  const isHome = location.pathname.replace(/\/+$/, '') === home
  const session = getSession()
  return (
    <main className="sk-role-content sk-page sk-app min-h-screen px-4 pt-4 pb-8 sm:px-8">
      <div className="mx-auto min-w-0 max-w-6xl">
        {isHome && <NotificationIsland role={role} data={data} email={session?.email ?? ''} tutorName={session?.name} />}
        {message && <p role="status" className="rounded border border-emerald-800/20 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
        <RouteTransition><Outlet /></RouteTransition>
      </div>
      <ChatPopup role={role} />
    </main>
  )
}
