const AUTH_YEAR = new Date().getFullYear()

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-gradient-to-br from-primary-700 via-primary-600 to-secondary-600 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-lg font-bold">EB</span>
          <span className="text-h4 text-white">Event Booking</span>
        </div>
        <div>
          <h2 className="text-h1 text-white">Discover Events. Create Memories.</h2>
          <p className="mt-4 max-w-md text-body text-indigo-100">
            Find amazing events around you and book your tickets effortlessly.
          </p>
        </div>
        <p className="text-small text-indigo-200">© {AUTH_YEAR} Event Booking. All rights reserved.</p>
      </div>
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-h2 text-foreground">{title}</h1>
            <p className="mt-2 text-body text-muted">{subtitle}</p>
          </div>
          {children}
          {footer && <div className="mt-6 text-center text-small text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
