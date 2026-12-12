import { Link, NavLink as RouterNavLink } from 'react-router-dom'

export function AppLink({ to, children, className = '', ...props }) {
  return (
    <Link to={to} className={`text-foreground hover:text-primary-600 transition-colors ${className}`} {...props}>
      {children}
    </Link>
  )
}

export default function StyledNavLink({ to, children, className = '', ...props }) {
  return (
    <RouterNavLink
      to={to}
      className={({ isActive }) =>
        `text-small font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-muted hover:text-foreground'} ${className}`
      }
      {...props}
    >
      {children}
    </RouterNavLink>
  )
}
