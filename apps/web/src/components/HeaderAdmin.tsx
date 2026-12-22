import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { getSession, logout } from '../lib/Auth'

type NavItem = {
  label: string
  href: string
}

const navigation: readonly NavItem[] = [
  { label: 'Ringkasan', href: '/admin' },
  { label: 'Daftar siswa', href: '/admin/siswa' },
  { label: 'Tutor', href: '/admin/tutor' },
  { label: 'Jadwal', href: '/admin/jadwal' },
  { label: 'Absensi', href: '/admin/absensi' },
  { label: 'Keuangan', href: '/admin/keuangan' },
  { label: 'Laporan', href: '/admin/laporan' },
  { label: 'Log aktivitas', href: '/admin/log-aktivitas' },
  { label: 'Pengaturan', href: '/admin/pengaturan' },
]

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <path
        d={open ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

const MOBILE_MENU_ID = 'admin-mobile-nav'

export default function HeaderAdmin() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false)
  const session = getSession()

  return (
    <header className="sk-app-topbar sticky top-0 z-20">
      <div className="flex h-[68px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/admin" className="font-bold tracking-tight text-slate-900" aria-label="Al-Ilmi, ringkasan admin">
          Al-Ilmi <span className="text-emerald-700">Learning</span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden text-right sm:block"><span className="block text-sm font-semibold text-slate-800">{session?.name ?? 'Admin'}</span><span className="block text-xs text-slate-500">Administrator</span></span>
          <button type="button" onClick={logout} className="hidden rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:block">Keluar</button>

          <button
            type="button"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="sk-btn sk-btn-kertas grid size-10 place-items-center rounded-xl p-0! text-slate-600 lg:hidden"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id={MOBILE_MENU_ID} aria-label="Navigasi admin" className="border-t border-slate-100 px-5 py-3 lg:hidden">
          {navigation.map(({ label, href }) => <NavLink key={href} to={href} end={href === '/admin'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}>{label}</NavLink>)}
          <button type="button" onClick={logout} className="mt-2 w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-700 hover:bg-rose-50">Keluar</button>
        </nav>
      )}
    </header>
  )
}
