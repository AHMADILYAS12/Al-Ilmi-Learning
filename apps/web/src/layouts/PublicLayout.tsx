import { Outlet } from "react-router-dom"
import NavbarPublic from "../components/NavbarPublic"
import RouteTransition from "../components/RouteTransition"

const PublicLayout = () => {
  return (
    <div>
      <NavbarPublic/>
      <main>
        <RouteTransition><Outlet/></RouteTransition>
      </main>
    </div>
  )
}

export default PublicLayout
