import RoleNavbar from '../../components/RoleNavbar'
import RoleShell from '../../layouts/RoleShell'
import { TutorDataProvider, useTutorData } from './TutorDataContext'

function TutorShell() {
  const { message, data } = useTutorData()
  return <RoleShell role="tutor" home="/tutor" description="Kelola kelas, absensi, dan catatan belajar." message={message} data={data} />
}

export default function TutorLayout() {
  return <TutorDataProvider><RoleNavbar role="tutor" /><TutorShell /></TutorDataProvider>
}
