import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { logout } from '../lib/Auth'

const paths = {
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  students: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <path d="M16 5.2a3 3 0 0 1 0 5.6M18 13.8c1.8.7 3 2.3 3 5.2" />
    </>
  ),
  tutor: (
    <>
      <path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9Z" />
      <path d="M6.5 11.2V16c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  arrows: (
    <>
      <path d="M7 7h12l-3-3M17 17H5l3 3" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 15 4-4 3 2 6-7" />
      <path d="M16 6h4v4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.4 3 8 7.5 9.5 4.5-1.5 7.5-5.1 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10" />
      <path d="M15 8l4 4-4 4M19 12H9" />
    </>
  ),
} satisfies Record<string, ReactNode>

type IconName = keyof typeof paths

type NavItem = {
  label: string
  href: string
  icon: IconName
}

type NavGroup = {
  id: string
  title: string
  items: readonly NavItem[]
}

const groups: readonly NavGroup[] = [
  {
    id: 'menu-utama',
    title: 'Menu utama',
    items: [
      { label: 'Ringkasan', href: '/admin', icon: 'grid' },
      { label: 'Daftar siswa', href: '/admin/siswa', icon: 'students' },
      { label: 'Tutor', href: '/admin/tutor', icon: 'tutor' },
      { label: 'Jadwal', href: '/admin/jadwal', icon: 'calendar' },
      { label: 'Absensi', href: '/admin/absensi', icon: 'chart' },
    ],
  },
  {
    id: 'keuangan',
    title: 'Keuangan',
    items: [
      { label: 'Pemasukan & pengeluaran', href: '/admin/keuangan', icon: 'arrows' },
      { label: 'Laporan', href: '/admin/laporan', icon: 'chart' },
    ],
  },
  {
    id: 'keamanan',
    title: 'Keamanan',
    items: [{ label: 'Log aktivitas', href: '/admin/log-aktivitas', icon: 'shield' }],
  },
  {
    id: 'preferensi',
    title: 'Preferensi',
    items: [{ label: 'Pengaturan', href: '/admin/pengaturan', icon: 'settings' }],
  },
]

type IconProps = {
  name: IconName
  className?: string
}

function Icon({ name, className = 'size-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {paths[name]}
    </svg>
  )
}

export default function SidebarAdmin() {
  return (
    <aside
      className="sk-app-sidebar sticky top-0 hidden h-screen w-[250px] shrink-0 lg:flex lg:flex-col"
      aria-label="Navigasi admin"
    >
      <div className="flex-1 px-4 py-7">
        {groups.map((group) => (
          <div key={group.id} className="mb-8">
            <p
              id={`sidebar-${group.id}`}
              className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400"
            >
              {group.title}
            </p>
            <nav aria-labelledby={`sidebar-${group.id}`} className="space-y-1">
              {group.items.map(({ label, href, icon }) => {
                return (
                  <NavLink
                    key={href}
                    to={href}
                    end={href === '/admin'}
                    className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon name={icon} className="size-[18px]" />
                    {label}
                  </NavLink>
                )
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 px-4 py-4">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Icon name="logout" className="size-[18px]" />
          Keluar
        </button>
        <p className="mt-3 px-3 text-xs text-slate-400">© 2026 Al-Ilmi Learning</p>
      </div>
    </aside>
  )
}
