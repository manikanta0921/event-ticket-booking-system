const features = [
  { title: 'Easy Booking', description: 'Book event tickets in just a few steps.', icon: '🎟️' },
  { title: 'Secure Experience', description: 'Safe and reliable booking experience.', icon: '🔒' },
  { title: 'Instant Confirmation', description: 'Access booking confirmations easily.', icon: '⚡' },
  { title: 'Seamless Management', description: 'Manage your event bookings in one place.', icon: '🗂️' },
]

export default function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 text-center">
        <h2 className="text-h2 text-foreground">Why Choose Event Booking?</h2>
        <p className="mt-2 text-body text-muted">A smoother way to discover and attend events.</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <div key={feature.title} className="rounded-2xl border border-border bg-surface p-6 shadow-sm transition-transform hover:-translate-y-1">
            <div className="text-3xl">{feature.icon}</div>
            <h3 className="mt-4 text-h4 text-foreground">{feature.title}</h3>
            <p className="mt-2 text-small text-muted">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
