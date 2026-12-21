import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import type { Role } from '../lib/Auth'
import ChatPanel from '../pages/Chat/ChatPanel'

export default function ChatPopup({ role }: { role: Role }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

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

  return createPortal((
    <motion.section
      ref={rootRef}
      aria-label="Pesan"
      className="fixed bottom-4 right-4 z-[100] max-w-[calc(100vw-32px)] overflow-hidden rounded-[22px] border border-amber-900/20 bg-[#fffdf7] text-slate-900 shadow-[0_16px_45px_-18px_rgba(40,32,20,0.38)]"
      initial={false}
      animate={{ width: open ? 420 : 52, height: open ? 560 : 52, borderRadius: 22 }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 30, mass: 0.7 }}
    >
      <button
        type="button"
        aria-label={open ? 'Tutup pesan' : 'Buka pesan'}
        aria-expanded={open}
        aria-controls={open ? 'chat-popup-panel' : undefined}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-[52px] w-full items-center gap-3 px-3.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-emerald-700 ${open ? 'border-b border-amber-900/10' : 'justify-center hover:bg-amber-50'}`}
      >
        <span className="grid size-5 shrink-0 place-items-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </span>
        {open && <span className="min-w-0 flex-1 truncate text-sm font-semibold">Pesan</span>}
        {open && <span className="grid size-6 place-items-center rounded-full text-slate-500 hover:bg-amber-100" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" className="size-4"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></span>}
      </button>
      {open && (
        <div id="chat-popup-panel" className="h-[calc(560px-52px)] overflow-auto p-2">
          <ChatPanel role={role} compact />
        </div>
      )}
    </motion.section>
  ), document.body)
}
