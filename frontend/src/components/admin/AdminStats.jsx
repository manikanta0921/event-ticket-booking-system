export default function AdminStats({ events = [] }) {
  const total = events.length
  const upcoming = events.filter((e) => new Date(e.event_datetime) > new Date()).length
  const completed = events.filter((e) => new Date(e.event_datetime) <= new Date()).length

  const stats = [
    { label: 'Total Events', value: total },
    { label: 'Upcoming Events', value: upcoming },
    { label: 'Completed Events', value: completed },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-small text-muted">{stat.label}</p>
          <p className="mt-2 text-h2 text-foreground">{stat.value}</p>
        </div>
      ))}
    </div>
  )
}
