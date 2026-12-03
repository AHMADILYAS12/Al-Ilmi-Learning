import { Outlet, useLocation } from 'react-router-dom'
import RoleNavbar from '../../components/RoleNavbar'
import RoleHeader from '../../components/RoleHeader'
import { StudentDataProvider, useStudentData } from './StudentDataContext'
import RouteTransition from '../../components/RouteTransition'

function StudentShell() {
  const location = useLocation()
  const { message, data } = useStudentData()
  const isStudentHome = location.pathname.replace(/\/+$/, '') === '/siswa'
  return (
    <main className="sk-role-content sk-page sk-app min-h-screen px-4 py-2 sm:px-8 sm:py-2">
      <div className="mx-auto max-w-6xl">
        <RoleHeader role="siswa" description="Lihat jadwal kelas dan kabar dari tutor." data={data} showGreeting={isStudentHome} showNotifications={isStudentHome} />
        {message && <p role="status" className="mt-4 rounded border border-emerald-800/20 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
        <RouteTransition><Outlet /></RouteTransition>
      </div>
    </main>
  )
}

export default function StudentLayout() {
  return <StudentDataProvider><RoleNavbar role="siswa" /><StudentShell /></StudentDataProvider>
}
