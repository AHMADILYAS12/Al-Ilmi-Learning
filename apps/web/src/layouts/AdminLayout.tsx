import { Outlet } from 'react-router-dom'
import SidebarAdmin from '../components/SidebarAdmin'
import HeaderAdmin from '../components/HeaderAdmin'
const AdminLayout = () => {
  return (
    <div>
      <SidebarAdmin/>
      <div>
        <HeaderAdmin/>
        <Outlet/>
      </div>
    </div>
  )
}

export default AdminLayout
