import { NavLink } from 'react-router-dom'

const links = [
  { label: 'Dashboard', to: '/admin' },
  { label: 'Manage Events', to: '/admin/events' },
  { label: 'Create Event', to: '/admin/events/new' },
]

export default function AdminSidebar() {
  return (
    <aside className="w-full shrink-0 rounded-2xl border border-border bg-surface p-4 shadow-sm lg:w-64">
      <nav className="space-y-1" aria-label="Admin navigation">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2 text-small font-medium transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-muted hover:bg-background hover:text-foreground'}`
            }
          >
            {link.label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem('access_token')
            localStorage.removeItem('user')
            window.location.href = '/login'
          }}
          className="block w-full rounded-lg px-3 py-2 text-left text-small font-medium text-muted transition-colors hover:bg-background hover:text-foreground"
        >
          Logout
        </button>
      </nav>
    </aside>
  )
}
