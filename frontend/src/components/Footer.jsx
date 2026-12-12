import { Link } from 'react-router-dom'
const CURRENT_YEAR = new Date().getFullYear()

const socialLinks = [
  { label: 'Twitter', href: '#' },
  { label: 'Facebook', href: '#' },
  { label: 'Instagram', href: '#' },
  { label: 'LinkedIn', href: '#' },
]

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Explore Events', to: '/events' },
  { label: 'My Bookings', to: '/my-bookings' },
  { label: 'About Us', to: '/about' },
]

const supportLinks = [
  { label: 'Contact Us', to: '/contact' },
  { label: 'Help Center', to: '/contact' },
  { label: 'FAQs', to: '/contact' },
  { label: 'Privacy Policy', to: '/contact' },
  { label: 'Terms and Conditions', to: '/contact' },
]

function SocialIcon({ label }) {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-primary-300 hover:text-primary-600" aria-label={label}>
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
      </svg>
    </span>
  )
}


export default function Footer() {
  const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || 'support@eventbooking.com'
  const supportPhone = import.meta.env.VITE_SUPPORT_PHONE
  const supportLocation = import.meta.env.VITE_SUPPORT_LOCATION

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm text-white">EB</span>
              <span className="text-h4 text-foreground">Event Booking</span>
            </div>
            <p className="mt-3 text-small text-muted">
              Discover and book tickets for concerts, conferences, sports, and theatre events with a seamless experience.
            </p>
            <div className="mt-4 flex gap-2">
              {socialLinks.map((item) => (
                <a key={item.label} href={item.href} aria-label={item.label} className="transition-transform hover:-translate-y-0.5">
                  <SocialIcon label={item.label} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-small font-semibold uppercase tracking-wide text-foreground">Quick Links</h3>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-small text-muted transition-colors hover:text-primary-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-small font-semibold uppercase tracking-wide text-foreground">Support</h3>
            <ul className="mt-3 space-y-2">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-small text-muted transition-colors hover:text-primary-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-small font-semibold uppercase tracking-wide text-foreground">Contact</h3>
            <ul className="mt-3 space-y-2 text-small text-muted">
              <li>
                <a href={`mailto:${supportEmail}`} className="transition-colors hover:text-primary-600">
                  {supportEmail}
                </a>
              </li>
              {supportPhone && <li>{supportPhone}</li>}
              {supportLocation && <li>{supportLocation}</li>}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-caption text-muted sm:flex-row">
          <p>© {CURRENT_YEAR} Event Booking. All rights reserved.</p>
          <p>Built with care for event lovers.</p>
        </div>
      </div>
    </footer>
  )
}
