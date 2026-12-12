export default function EventSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="h-40 animate-pulse bg-background" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-3/4 animate-pulse rounded bg-background" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-background" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-background" />
            <div className="h-9 animate-pulse rounded bg-background" />
          </div>
        </div>
      ))}
    </div>
  )
}
