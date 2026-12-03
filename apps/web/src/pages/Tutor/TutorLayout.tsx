import { Outlet, useLocation } from 'react-router-dom'
import RoleNavbar from '../../components/RoleNavbar'
import RoleHeader from '../../components/RoleHeader'
import { TutorDataProvider, useTutorData } from './TutorDataContext'
import RouteTransition from '../../components/RouteTransition'

function TutorShell() {
  const location = useLocation()
  const { message, data } = useTutorData()
  const isTutorHome = location.pathname.replace(/\/+$/, '') === '/tutor'
  return (
    <main className="sk-role-content sk-page sk-app min-h-screen px-4 py-2 sm:px-8 sm:py-2">
      <div className="mx-auto max-w-6xl">
        <RoleHeader role="tutor" description="Kelola kelas, absensi, dan catatan belajar." data={data} showGreeting={isTutorHome} showNotifications={isTutorHome} />
        {message && <p role="status" className="mt-4 rounded border border-emerald-800/20 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
        <RouteTransition><Outlet /></RouteTransition>
      </div>
    </main>
  )
}

export default function TutorLayout() {
  return <TutorDataProvider><RoleNavbar role="tutor" /><TutorShell /></TutorDataProvider>
}
