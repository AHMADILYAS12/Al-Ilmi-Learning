import type { ComponentProps } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import RoleHeader from '../components/RoleHeader'
import RouteTransition from '../components/RouteTransition'
import ChatPopup from '../components/ChatPopup'

type RoleShellProps = {
  role: ComponentProps<typeof RoleHeader>['role']
  description: string
  home: string
  message: string
  data: ComponentProps<typeof RoleHeader>['data']
}

export default function RoleShell({ role, description, home, message, data }: RoleShellProps) {
  const location = useLocation()
  const isHome = location.pathname.replace(/\/+$/, '') === home
  return (
    <main className="sk-role-content sk-page sk-app min-h-screen px-4 py-2 sm:px-8 sm:py-2">
      <div className="mx-auto max-w-6xl">
        <RoleHeader role={role} description={description} data={data} showGreeting={isHome} showNotifications={isHome} />
        {message && <p role="status" className="mt-4 rounded border border-emerald-800/20 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
        <RouteTransition><Outlet /></RouteTransition>
      </div>
      <ChatPopup role={role} />
    </main>
  )
}