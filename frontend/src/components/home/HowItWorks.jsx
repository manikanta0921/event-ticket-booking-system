const steps = [
  { title: 'Discover Events', description: 'Explore upcoming events and find something you love.' },
  { title: 'Book Your Tickets', description: 'Select available tickets and complete the booking process.' },
  { title: 'Enjoy the Event', description: 'Access your booking details and attend your event.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-background py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-8 text-center">
          <h2 className="text-h2 text-foreground">How It Works</h2>
          <p className="mt-2 text-body text-muted">Three simple steps to your next experience.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="relative rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-body font-bold text-white">
                {index + 1}
              </span>
              <h3 className="mt-4 text-h4 text-foreground">{step.title}</h3>
              <p className="mt-2 text-small text-muted">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
