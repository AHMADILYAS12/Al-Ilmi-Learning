import { Outlet } from 'react-router-dom'
import RoleNavbar from '../components/RoleNavbar'
import { AdminDataProvider } from '../pages/Admin/AdminDataContext'
import RouteTransition from '../components/RouteTransition'
const AdminLayout = () => {
  return (
    <div className="min-h-screen">
      <RoleNavbar role="admin" />
      <AdminDataProvider><RouteTransition><Outlet /></RouteTransition></AdminDataProvider>
    </div>
  )
}

export default AdminLayout
