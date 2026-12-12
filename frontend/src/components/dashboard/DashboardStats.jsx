export default function DashboardStats({ bookings = [] }) {
  const total = bookings.length
  const upcoming = bookings.filter((b) => b.status === 'confirmed' && new Date(b.event?.event_datetime || b.booked_at) > new Date()).length
  const cancelled = bookings.filter((b) => (b.status || '').toLowerCase() === 'cancelled').length
  const completed = bookings.filter((b) => {
    const status = (b.status || '').toLowerCase()
    if (status === 'cancelled') return false
    const eventDate = b.event?.event_datetime ? new Date(b.event.event_datetime) : null
    return eventDate ? eventDate <= new Date() : false
  }).length

  const stats = [
    { label: 'Total Bookings', value: total },
    { label: 'Upcoming Bookings', value: upcoming },
    { label: 'Completed Events', value: completed },
    { label: 'Cancelled Bookings', value: cancelled },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-small text-muted">{stat.label}</p>
          <p className="mt-2 text-h2 text-foreground">{stat.value}</p>
        </div>
      ))}
    </div>
  )
}
