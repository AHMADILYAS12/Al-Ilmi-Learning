import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import type { Role } from '../lib/Auth'
import { buildNotices, dateLabel } from '../lib/Notifications'
import type { PortalData } from '../lib/PortalData'

type Props = { role: Role; data: PortalData; email: string; tutorName?: string }

export default function NotificationIsland({ role, data, email, tutorName }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const storageKey = `alilmi-read-notices-${email.toLowerCase()}`
  const [readIds, setReadIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as string[] } catch { return [] }
  })
  const notices = buildNotices(role, data, email, tutorName)
  const unreadCount = notices.filter((notice) => !readIds.includes(notice.id)).length

  useEffect(() => {
    if (!open) return
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function markRead(id: string) {
    const next = [...new Set([...readIds, id])]
    setReadIds(next)
    localStorage.setItem(storageKey, JSON.stringify(next))
  }

  return createPortal((
    <motion.section
      ref={rootRef}
      aria-label="Notifikasi"
      className="fixed right-4 top-4 z-[100] max-w-[calc(100vw-32px)] overflow-hidden rounded-[22px] border border-amber-900/20 bg-[#fffdf7] text-slate-900 shadow-[0_16px_45px_-18px_rgba(40,32,20,0.38)]"
      initial={false}
      animate={{ width: open ? 360 : 44, height: open ? 'auto' : 44, borderRadius: 22 }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 30, mass: 0.7 }}
    >
      <button
        type="button"
        aria-label={open ? 'Tutup notifikasi' : `Buka notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ''}`}
        aria-expanded={open}
        aria-controls={open ? 'notification-island-panel' : undefined}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-11 w-full items-center gap-3 px-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-emerald-700 ${open ? 'border-b border-amber-900/10' : 'justify-center hover:bg-amber-50'}`}
      >
        <span className="relative grid size-5 shrink-0 place-items-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" />
          </svg>
          {!open && unreadCount > 0 && <span className="absolute -right-1 -top-1 size-2 rounded-full bg-emerald-700 ring-2 ring-[#fffdf7]" />}
        </span>
        {open && <span className="min-w-0 flex-1 truncate text-sm font-semibold">Notifikasi</span>}
        {open && <span className="grid size-6 place-items-center rounded-full text-slate-500 hover:bg-amber-100" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" className="size-4"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></span>}
      </button>
      {open && (
        <div id="notification-island-panel" className="p-4 pt-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">{unreadCount} belum dibaca</p>
            <Link to={`/${role}/notifikasi`} onClick={() => setOpen(false)} className="text-xs font-semibold text-emerald-900 underline underline-offset-2">Lihat semua</Link>
          </div>
          <div className="max-h-[min(52vh,360px)] divide-y divide-amber-900/10 overflow-y-auto">
            {notices.slice(0, 4).map((notice) => {
              const read = readIds.includes(notice.id)
              return (
                <Link key={notice.id} to={notice.href} onClick={() => { markRead(notice.id); setOpen(false) }} className="flex gap-3 py-3 first:pt-2 hover:bg-amber-50/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700">
                  <span aria-hidden="true" className={`mt-1.5 size-2 shrink-0 rounded-full ${read ? 'bg-slate-300' : 'bg-emerald-700'}`} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2"><span className="truncate text-[11px] font-medium text-emerald-900">{notice.category}</span><span className="shrink-0 text-[10px] text-slate-500">{dateLabel(notice.date)}</span></span>
                    <span className="mt-1 block text-sm font-semibold leading-5 text-slate-900">{notice.title}</span>
                    <span className="mt-0.5 block line-clamp-2 text-xs leading-5 text-slate-600">{notice.message}</span>
                  </span>
                </Link>
              )
            })}
            {notices.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada notifikasi untuk akun ini.</p>}
          </div>
        </div>
      )}
    </motion.section>
  ), document.body)
}
