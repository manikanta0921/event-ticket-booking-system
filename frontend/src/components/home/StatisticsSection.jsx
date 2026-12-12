export default function StatisticsSection({ metrics = [] }) {
  const available = metrics.filter((m) => m.value !== null && m.value !== undefined)
  if (available.length === 0) return null

  return (
    <section className="bg-primary-600 py-14 text-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {available.map((metric) => (
            <div key={metric.label} className="text-center">
              <div className="text-h1 font-bold">{metric.value}</div>
              <div className="mt-1 text-small text-indigo-100">{metric.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
