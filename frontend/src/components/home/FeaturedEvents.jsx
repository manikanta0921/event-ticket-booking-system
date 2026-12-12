import { Link } from 'react-router-dom'
import EventCard from '../EventCard'
import Spinner from '../ui/Spinner'
import EmptyState from '../ui/EmptyState'
import ErrorMessage from '../ui/ErrorMessage'

export default function FeaturedEvents({ events = [], loading, error }) {
  const featured = events.slice(0, 6)

  return (
    <section id="featured-events" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-h2 text-foreground">Featured Events</h2>
          <p className="mt-2 text-body text-muted">Handpicked experiences happening soon.</p>
        </div>
        <Link to="/" className="text-small font-medium text-primary-600 hover:underline">View All Events</Link>
      </div>

      {loading && <div className="py-12"><Spinner size="lg" /></div>}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && featured.length === 0 && (
        <EmptyState title="No events found" description="Check back soon for new events." />
      )}
      {!loading && !error && featured.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  )
}
