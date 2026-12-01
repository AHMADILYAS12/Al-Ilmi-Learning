import { Link } from 'react-router-dom'
import FloatingNavbar, { type NavigationItem } from './FloatingNavbar'

const links: readonly NavigationItem[] = [
  { label: 'Home', to: '/', icon: 'home' },
  { label: 'Keunggulan', to: '/keunggulan', icon: 'grid' },
  { label: 'Program', to: '/program', icon: 'book' },
  { label: 'Informasi', to: '/informasi', icon: 'info' },
  { label: 'Jadwal', to: '/jadwal', icon: 'calendar' },
  { label: 'Kontak', to: '/kontak', icon: 'contact' },
]

const mobileLinks = [links[0], links[2], links[4], links[5]]
const moreLinks = [links[1], links[3]]

export default function NavbarPublic() {
  return (
    <FloatingNavbar
      brandTo="/"
      brandLabel="Navigasi Al-Ilmi Learning"
      links={links}
      mobileLinks={mobileLinks}
      moreLinks={moreLinks}
      userRole="Pengunjung"
      actions={<><Link to="/login" className="sk-nav-action">Masuk</Link><Link to="/register" className="sk-nav-action sk-nav-action-primary">Daftar</Link></>}
      moreActions={<div className="grid grid-cols-2 gap-2"><Link to="/login" className="sk-nav-action sk-nav-action-light">Masuk</Link><Link to="/register" className="sk-nav-action sk-nav-action-primary">Daftar</Link></div>}
    />
  )
}
