const highlights = [
  { title: 'Discover faster', description: 'Search and filter events by name, venue, and category.' },
  { title: 'Book securely', description: 'JWT-protected booking and cancellation flows.' },
  { title: 'Stay organized', description: 'Track all your bookings from one dashboard.' },
]

export default function TestimonialsSection() {
  return (
    <section className="bg-background py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-8 text-center">
          <h2 className="text-h2 text-foreground">Built for Event Lovers</h2>
          <p className="mt-2 text-body text-muted">Everything you need to discover and manage events.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <h3 className="text-h4 text-foreground">{item.title}</h3>
              <p className="mt-2 text-small text-muted">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
