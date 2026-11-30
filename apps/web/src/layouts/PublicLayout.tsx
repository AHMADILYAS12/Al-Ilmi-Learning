import { Outlet } from "react-router-dom"
import NavbarPublic from "../components/NavbarPublic"

const PublicLayout = () => {
  return (
    <div>
      <NavbarPublic/>
      <main>
        <Outlet/>
      </main>
    </div>
  )
}

export default PublicLayout
