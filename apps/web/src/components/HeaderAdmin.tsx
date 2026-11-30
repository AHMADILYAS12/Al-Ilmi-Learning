import { useState, type SVGProps } from 'react'

type NavItem = {
  label: string
  href: string
}

const navigation: readonly NavItem[] = [
  { label: 'Ringkasan', href: '/dashboard' },
  { label: 'Transaksi', href: '/transaksi' },
  { label: 'Anggaran', href: '/anggaran' },
  { label: 'Laporan', href: '/laporan' },
]

type IconProps = SVGProps<SVGSVGElement>

function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5" {...props}>
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function BellIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5" {...props}>
      <path
        d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function MenuIcon({ open, ...props }: IconProps & { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5" {...props}>
      <path
        d={open ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

const MOBILE_MENU_ID = 'mobile-nav'

export default function HeaderAdmin() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false)

  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/'
  const isActive = (href: string): boolean =>
    currentPath === href || (href === '/dashboard' && currentPath === '/')

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <a href="/dashboard" className="flex shrink-0 items-center gap-3" aria-label="Finansi beranda">
          <span className="grid size-10 place-items-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-900/15">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
              <path d="M4 19V9m5 10V5m5 14v-7m5 7V3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            finansi<span className="text-emerald-600">.</span>
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {navigation.map(({ label, href }) => {
            const active = isActive(href)
            return (
              <a
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {label}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            aria-label="Cari"
            className="hidden size-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 sm:flex"
          >
            <SearchIcon />
          </button>

          <button
            type="button"
            aria-label="Notifikasi"
            className="relative flex size-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <BellIcon />
            <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-rose-500" />
          </button>

          <span className="hidden h-8 w-px bg-slate-200 sm:block" aria-hidden="true" />

          <button
            type="button"
            aria-label="Menu akun Alya Dwi"
            aria-haspopup="menu"
            className="flex items-center gap-3 rounded-xl p-1.5 pr-2 text-left hover:bg-slate-50"
          >
            <span className="grid size-9 place-items-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
              AD
            </span>
            <span className="hidden sm:block">
              <span className="block text-sm font-semibold leading-5 text-slate-800">Alya Dwi</span>
              <span className="block text-xs text-slate-500">Personal</span>
            </span>
            <ChevronIcon className="hidden size-4 text-slate-400 sm:block" />
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id={MOBILE_MENU_ID} aria-label="Navigasi seluler" className="border-t border-slate-100 px-5 py-3 lg:hidden">
          {navigation.map(({ label, href }) => {
            const active = isActive(href)
            return (
              <a
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </a>
            )
          })}
        </nav>
      )}
    </header>
  )
}
