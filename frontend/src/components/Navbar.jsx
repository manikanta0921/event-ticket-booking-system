import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import MobileMenu from './layout/MobileMenu'

const linkClass = ({ isActive }) =>
  `text-small font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-muted hover:text-foreground'}`

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const guestLinks = [
    { label: 'Home', to: '/' },
    { label: 'Explore Events', to: '/events' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
  ]

  const userLinks = [
    { label: 'Home', to: '/' },
    { label: 'Explore Events', to: '/events' },
    { label: 'My Bookings', to: '/my-bookings' },
    { label: 'My Profile', to: '/profile' },
  ]

  const adminLinks = [
    { label: 'Dashboard', to: '/admin' },
    { label: 'Manage Events', to: '/admin/events' },
    { label: 'Manage Bookings', to: '/admin/bookings' },
    { label: 'Users', to: '/admin/users' },
  ]

  const baseLinks = isAdmin ? adminLinks : isAuthenticated ? userLinks : guestLinks

  const desktopLinks = [...baseLinks]
  const mobileLinks = isAuthenticated
    ? [...baseLinks, { label: 'Logout', action: handleLogout }]
    : [...baseLinks, { label: 'Login', to: '/login' }, { label: 'Register', to: '/register' }]

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-primary-600">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm text-white">EB</span>
          Event Booking
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {desktopLinks.map((link) => (
            <NavLink key={link.label} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <span className="text-small text-muted">{user?.email || user?.sub}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-border px-3 py-1.5 text-small font-medium text-foreground transition-colors hover:bg-background"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-small font-medium text-muted transition-colors hover:text-foreground">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary-600 px-4 py-1.5 text-small font-medium text-white transition-colors hover:bg-primary-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-muted hover:bg-background hover:text-foreground md:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </nav>

      <MobileMenu open={mobileOpen} links={mobileLinks} onClose={() => setMobileOpen(false)} />
    </header>
  )
}
