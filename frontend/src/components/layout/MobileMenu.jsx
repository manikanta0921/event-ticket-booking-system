import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'

export default function MobileMenu({ open, links = [], onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) return undefined
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose?.()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-sm md:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <nav
        ref={ref}
        className="absolute right-0 top-0 h-full w-72 max-w-[85vw] bg-surface shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <span className="text-h4 text-primary-600">Event Booking</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-muted hover:bg-background hover:text-foreground"
            aria-label="Close menu"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <ul className="flex flex-col gap-1 px-3 py-4">
          {links.map((link) => (
            <li key={link.label}>
              {link.action ? (
                <button
                  type="button"
                  onClick={() => {
                    link.action()
                    onClose?.()
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-body text-foreground hover:bg-background"
                >
                  {link.label}
                </button>
              ) : (
                <NavLink
                  to={link.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 text-body transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-foreground hover:bg-background'}`
                  }
                >
                  {link.label}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
