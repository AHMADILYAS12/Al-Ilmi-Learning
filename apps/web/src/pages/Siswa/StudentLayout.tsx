import { Navigate, Outlet, useLocation } from 'react-router-dom'
import RoleNavbar from '../../components/RoleNavbar'
import RoleShell from '../../layouts/RoleShell'
import { StudentDataProvider, useStudentData } from './StudentDataContext'

function StudentShell() {
  const { message, data, learner, loading } = useStudentData()
  const location = useLocation()
  const needsProfile = !loading && (!learner || learner.level === 'Belum dipilih')
  const isSetup = location.pathname.startsWith('/siswa/lengkapi-biodata')
  if (needsProfile && !isSetup) return <Navigate to="/siswa/lengkapi-biodata" replace />
  if (!needsProfile && isSetup) return <Navigate to="/siswa" replace />
  if (isSetup) return <Outlet />
  return <><RoleNavbar role="siswa" /><RoleShell role="siswa" home="/siswa" description="Lihat jadwal kelas dan kabar dari tutor." message={message} data={data} /></>
}

export default function StudentLayout() {
  return <StudentDataProvider><StudentShell /></StudentDataProvider>
}
