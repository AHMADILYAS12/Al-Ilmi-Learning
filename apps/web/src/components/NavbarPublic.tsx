import { useState } from 'react'
import { NavLink } from 'react-router-dom'

type NavLinkItem = {
  label: string
  href: string
}

// Ubah isi menu di sini.
// Awalan "/" membuat tautan tetap berfungsi kalau navbar dipakai di halaman lain (About, Contact, dst.).
const navLinks: readonly NavLinkItem[] = [
  { label: 'Beranda', href: '/beranda' },
  { label: 'Keunggulan', href: '/keunggulan' },
  { label: 'Program', href: '/program' },
  { label: 'Jadwal', href: '/jadwal' },
  { label: 'Kontak', href: '/kontak' },
]

export default function NavbarPublic() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false)

  return (
    <header className="sk-bilah">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-8">
        <a href="/" className="flex items-center gap-3" aria-label="Al-Ilmi Learning, beranda">
          <span className="sk-lencana-logo" aria-hidden="true">
             <img src='logo.png'/>
          </span>
          <span className="sk-bilah-merek whitespace-nowrap text-base font-bold tracking-tight sm:text-lg">
            Al-Ilmi Learning
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {navLinks.map(({ label, href }) => (
            <NavLink key={label} to={href} end className="sk-bilah-tautan">
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <a href="/login" className="sk-btn sk-btn-zamrud sk-btn-kecil">
              Masuk
            </a>
          </div>
          <div className="lg:hidden">
            <button
              type="button"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
              aria-controls="menu-beranda"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="sk-tombol-menu"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
                <path
                  d={menuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden">
          <nav id="menu-beranda" aria-label="Navigasi seluler" className="sk-bilah-menu px-5 py-3">
            {navLinks.map(({ label, href }) => (
              <NavLink
                key={label}
                to={href}
                end
                onClick={() => setMenuOpen(false)}
                className="sk-bilah-tautan"
              >
                {label}
              </NavLink>
            ))}
            <a href="/login" className="sk-bilah-tautan">
              Masuk
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}