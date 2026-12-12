const categories = [
  { key: 'concert', label: 'Music & Concerts', icon: '🎵' },
  { key: 'conference', label: 'Technology & Business', icon: '💻' },
  { key: 'sports', label: 'Sports', icon: '🏆' },
  { key: 'theatre', label: 'Arts & Culture', icon: '🎭' },
]

export default function CategorySection({ events = [], onCategorySelect }) {
  const counts = categories.map((cat) => ({
    ...cat,
    count: events.filter((e) => e.category === cat.key).length,
  }))

  return (
    <section className="bg-background py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-8 text-center">
          <h2 className="text-h2 text-foreground">Browse by Category</h2>
          <p className="mt-2 text-body text-muted">Find events that match your interests.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {counts.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => onCategorySelect?.(cat.key)}
              className="group rounded-2xl border border-border bg-surface p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary-300 hover:shadow-md"
            >
              <div className="text-3xl">{cat.icon}</div>
              <h3 className="mt-3 text-h4 text-foreground group-hover:text-primary-600">{cat.label}</h3>
              <p className="mt-1 text-small text-muted">{cat.count} events</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
