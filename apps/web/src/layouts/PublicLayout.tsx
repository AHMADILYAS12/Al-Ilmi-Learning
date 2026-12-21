import { Outlet } from "react-router-dom"
import NavbarPublic from "../components/NavbarPublic"
import RouteTransition from "../components/RouteTransition"

const PublicLayout = () => {
  return (
    <div>
      <NavbarPublic/>
      <main className="sk-role-content min-w-0">
        <RouteTransition><Outlet/></RouteTransition>
      </main>
    </div>
  )
}

export default PublicLayout
