import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import ProfileAvatar from './ProfileAvatar'
import { logout } from '../lib/Auth'

export type NavigationItem = {
  label: string
  mobileLabel?: string
  to: string
  icon: 'home' | 'grid' | 'users' | 'tutor' | 'calendar' | 'attendance' | 'wallet' | 'report' | 'settings' | 'book' | 'info' | 'contact' | 'menu' | 'bell' | 'chat' | 'backup'
}

type Props = {
  brandTo: string
  brandLabel: string
  links: readonly NavigationItem[]
  mobileLinks: readonly NavigationItem[]
  moreLinks: readonly NavigationItem[]
  userName?: string
  userEmail?: string
  userRole?: string
  actions?: ReactNode
  moreActions?: ReactNode
}

const iconPaths: Record<NavigationItem['icon'], ReactNode> = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.1 2.4-5.2 6-5.2s6 2.1 6 5.2M16 5.5a3 3 0 0 1 0 5.4M18 14.5c1.9.8 3 2.4 3 5.5" /></>,
  tutor: <><path d="m2.5 9 9.5-4.5L21.5 9 12 13.5 2.5 9Z" /><path d="M6.5 11v5c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-5" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  attendance: <><path d="M5 4h14v17H5zM9 3v3M15 3v3" /><path d="m8 13 2.5 2.5L16 10" /></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18M16 14h2" /><path d="M6 5V3h12v2" /></>,
  report: <><path d="M4 20V5M4 20h17" /><path d="m7 15 4-4 3 2 6-7M16 6h4v4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></>,
  book: <><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 4.5v17M8 6h8M8 10h8" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  contact: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  menu: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  chat: <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>,
  backup: <><path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M4 19h16" /></>,
}

function ItemIcon({ name, className = 'size-5' }: { name: NavigationItem['icon']; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>{iconPaths[name]}</svg>
}

export default function FloatingNavbar({ brandTo, brandLabel, links, mobileLinks, moreLinks, userName, userEmail, userRole, actions, moreActions }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isExpandedOnScroll, setIsExpandedOnScroll] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [desktopWidth, setDesktopWidth] = useState(() => Math.min(window.innerWidth - 32, 1280))
  const [sidebarHeight, setSidebarHeight] = useState(() => Math.max(64, window.innerHeight - 32))
  const brandRef = useRef<any>(null)
  const linksRef = useRef<HTMLElement | null>(null)
  const actionsRef = useRef<HTMLDivElement | null>(null)
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const isRoleSidebar = Boolean(userRole)
  const isCompact = isRoleSidebar ? sidebarCollapsed : isScrolled && !isExpandedOnScroll
  const hasMoreItems = moreLinks.length > 0 || Boolean(moreActions)
  const moreIsActive = moreLinks.some((item) => location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(`${item.to}/`)))

  useLayoutEffect(() => {
    if (isCompact) return
    function measureDesktopWidth() {
      const brandWidth = brandRef.current?.scrollWidth ?? 0
      const linksWidth = linksRef.current?.scrollWidth ?? 0
      const actionsWidth = actionsRef.current?.scrollWidth ?? 0
      const gapWidth = actionsRef.current ? 24 : 12
      const neededWidth = brandWidth + linksWidth + actionsWidth + gapWidth + 22
      const availableWidth = Math.min(window.innerWidth - 32, 1280)
      setDesktopWidth(Math.min(availableWidth, Math.max(420, Math.ceil(neededWidth))))
      setSidebarHeight(Math.max(64, window.innerHeight - 32))
    }
    measureDesktopWidth()
    window.addEventListener('resize', measureDesktopWidth)
    return () => {
      window.removeEventListener('resize', measureDesktopWidth)
    }
  }, [isCompact, links])

  useEffect(() => {
    function updateScrollState() {
      const scrolled = window.scrollY > 80
      setIsScrolled(scrolled)
      if (!scrolled) {
        setIsExpandedOnScroll(false)
      }
    }
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setProfileMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen && !profileMenuOpen) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setProfileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen, profileMenuOpen])

  useEffect(() => {
    if (!profileMenuOpen) return
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest('[data-profile-menu-root]')) setProfileMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [profileMenuOpen])

  return (
    <>
      <motion.header
        className={`sk-nav-floating hidden lg:flex ${isRoleSidebar ? 'is-role-sidebar' : ''} ${isCompact ? 'is-compact' : ''}`}
        aria-label={brandLabel}
        animate={{
          width: isCompact ? 64 : isRoleSidebar ? 256 : desktopWidth,
          borderRadius: isCompact ? 32 : isRoleSidebar ? 18 : 999,
          paddingLeft: isCompact ? (isRoleSidebar ? 8 : 9.4) : 12,
          paddingRight: isCompact ? (isRoleSidebar ? 8 : 9.4) : 8.8,
          gap: isCompact ? 0 : 12,
          ...(isRoleSidebar ? { height: isCompact ? 64 : sidebarHeight } : {}),
        }}
        transition={reduceMotion ? { duration: 0 } : isRoleSidebar ? { type: 'spring', stiffness: 300, damping: 30, mass: 0.7 } : { type: 'spring', stiffness: 235, damping: 30, mass: 0.85 }}
      >
        {isRoleSidebar ? (
          <button ref={brandRef} type="button" className="sk-nav-brand" aria-label={isCompact ? 'Perluas navigasi' : 'Ciutkan navigasi'} aria-expanded={!isCompact} onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}>
            <span className="sk-lencana-logo" aria-hidden="true"><img src="/logo.png" alt="" width="36" height="36" /></span>
            <span className="sk-bilah-merek sk-nav-brand-label whitespace-nowrap text-sm font-bold tracking-tight">Al-Ilmi Learning</span>
          </button>
        ) : isCompact ? (
          <button ref={brandRef} type="button" className="sk-nav-brand" aria-label="Perluas navigasi" aria-expanded={false} onClick={() => setIsExpandedOnScroll(true)}>
            <span className="sk-lencana-logo" aria-hidden="true"><img src="/logo.png" alt="" width="36" height="36" /></span>
            <span className="sk-bilah-merek sk-nav-brand-label whitespace-nowrap text-sm font-bold tracking-tight">Al-Ilmi Learning</span>
          </button>
        ) : (
          <Link ref={brandRef} to={brandTo} className="sk-nav-brand" aria-label={`${brandLabel}, beranda`}>
            <span className="sk-lencana-logo" aria-hidden="true"><img src="/logo.png" alt="" width="36" height="36" /></span>
            <span className="sk-bilah-merek sk-nav-brand-label whitespace-nowrap text-sm font-bold tracking-tight">Al-Ilmi Learning</span>
          </Link>
        )}
        <nav ref={linksRef} aria-label={userRole ? `Navigasi ${userRole}` : 'Navigasi utama'} className="sk-nav-desktop-links flex min-w-0 items-center gap-1 overflow-x-auto">
          {links.map((item) => <NavLink key={item.to} to={item.to} end={item.to === brandTo} className="sk-nav-pill-link">{item.label}</NavLink>)}
        </nav>
        {(userName || actions) && (
          <div ref={actionsRef} className="sk-nav-desktop-actions flex shrink-0 items-center gap-2 border-l border-white/20 pl-3">
            {userName && <div className="relative" data-profile-menu-root>
              <button type="button" aria-haspopup="menu" aria-expanded={profileMenuOpen} aria-label={`Menu akun ${userName}`} onClick={() => setProfileMenuOpen((open) => !open)} className="flex max-w-52 items-center gap-2 rounded-lg px-1 py-1 text-left transition hover:bg-black/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200">
                <ProfileAvatar email={userEmail} name={userName} />
                <span className="min-w-0"><span className="block max-w-32 truncate text-xs font-bold text-[#fbeed6]">{userName}</span>{userRole && <span className="mt-0.5 block text-[10px] text-[#e7cfaa]">{userRole}</span>}</span>
                <span aria-hidden="true" className="size-2 -translate-y-0.5 rotate-45 border-b border-r border-[#fbeed6]" />
              </button>
              {profileMenuOpen && <div role="menu" className="sk-profile-menu absolute bottom-full right-0 z-[70] mb-2 min-w-40 rounded-lg border border-amber-900/25 bg-[#fffdf5] p-1.5 text-slate-800 shadow-xl"><button type="button" role="menuitem" onClick={logout} className="w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-rose-900 transition hover:bg-rose-50">Keluar</button></div>}
            </div>}
            {actions}
          </div>
        )}
      </motion.header>

      <nav className="sk-nav-mobile-bar lg:hidden" aria-label={userRole ? `Navigasi ${userRole}` : 'Navigasi utama'}>
        {mobileLinks.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === brandTo} className="sk-nav-mobile-tab" aria-label={item.label}>
            <ItemIcon name={item.icon} />
            <span>{item.mobileLabel ?? item.label}</span>
          </NavLink>
        ))}
        {hasMoreItems && (
          <button type="button" aria-label="Buka menu lainnya" aria-expanded={menuOpen} aria-controls="nav-more-panel" onClick={() => setMenuOpen((open) => !open)} className={`sk-nav-mobile-tab ${menuOpen || moreIsActive ? 'is-active' : ''}`}>
            <ItemIcon name="menu" />
            <span>Menu</span>
          </button>
        )}
      </nav>

      {menuOpen && (
        <>
          <button type="button" aria-label="Tutup menu" onClick={() => setMenuOpen(false)} className="sk-nav-backdrop lg:hidden" />
          <section id="nav-more-panel" aria-label="Menu lainnya" className="sk-nav-more-panel lg:hidden">
            <div className="mb-3 flex items-center justify-between border-b border-amber-900/20 pb-3">
              <div className="relative flex items-center gap-3" data-profile-menu-root>{userName && <button type="button" aria-haspopup="menu" aria-expanded={profileMenuOpen} aria-label={`Menu akun ${userName}`} onClick={() => setProfileMenuOpen((open) => !open)} className="flex items-center gap-3 rounded-lg p-1 text-left hover:bg-amber-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"><ProfileAvatar email={userEmail} name={userName} /><span><span className="block text-sm font-bold text-slate-900">{userName}</span><span className="mt-0.5 block text-xs text-slate-600">{userRole}</span></span><span aria-hidden="true" className="size-2 -translate-y-0.5 rotate-45 border-b border-r border-slate-600" /></button>}{profileMenuOpen && <div role="menu" className="sk-profile-menu absolute left-0 top-full z-[70] mt-1 min-w-40 rounded-lg border border-amber-900/25 bg-[#fffdf5] p-1.5 text-slate-800 shadow-xl"><button type="button" role="menuitem" onClick={logout} className="w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-rose-900 transition hover:bg-rose-50">Keluar</button></div>}</div>
              <button type="button" onClick={() => setMenuOpen(false)} className="sk-nav-close" aria-label="Tutup menu">×</button>
            </div>
            <nav aria-label="Tautan tambahan" className="grid grid-cols-2 gap-2">
              {moreLinks.map((item) => <NavLink key={item.to} to={item.to} end={item.to === brandTo} onClick={() => setMenuOpen(false)} className="sk-nav-more-link"><ItemIcon name={item.icon} className="size-[18px]" /><span>{item.label}</span></NavLink>)}
            </nav>
            {moreActions && <div className="mt-3 border-t border-amber-900/20 pt-3">{moreActions}</div>}
          </section>
        </>
      )}
    </>
  )
}
