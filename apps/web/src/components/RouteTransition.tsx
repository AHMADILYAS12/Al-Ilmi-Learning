import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'

export default function RouteTransition({ children }: { children: ReactNode }) {
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const contentRef = useRef<HTMLDivElement>(null)
  const disableScrollPop = location.pathname.startsWith('/admin/siswa') || location.pathname.startsWith('/admin/absensi') || location.pathname.startsWith('/admin/keuangan') || location.pathname.startsWith('/tutor/catatan')

  useEffect(() => {
    const root = contentRef.current
    if (!root || reduceMotion || disableScrollPop || !('IntersectionObserver' in window)) return

    const selector = [
      '.sk-app section',
      '.sk-app form',
      '.sk-app .sk-app-stat',
      '.sk-info section',
      '.sk-bagian',
      '.sk-page > main > section',
      '.sk-page > div > .sk-kertas',
    ].join(',')

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' })

    const register = (element: Element) => {
      if (!element.matches(selector) || element.classList.contains('is-visible')) return
      element.classList.add('sk-scroll-pop')
      observer.observe(element)
    }

    const scan = (node: ParentNode) => {
      if (node instanceof Element) register(node)
      node.querySelectorAll(selector).forEach(register)
    }

    scan(root)
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node instanceof Element) scan(node)
      }))
    })
    mutations.observe(root, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [location.pathname, reduceMotion, disableScrollPop])

  return (
    <div ref={contentRef} className="route-transition-content min-w-0">
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          className="min-w-0"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
