import { Outlet } from "react-router-dom"
import NavbarPublic from "../components/NavbarPublic"
import RouteTransition from "../components/RouteTransition"

const PublicLayout = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarPublic/>
      <main className="sk-role-content flex min-w-0 flex-1 flex-col">
        <RouteTransition><Outlet/></RouteTransition>
      </main>
    </div>
  )
}

export default PublicLayout
