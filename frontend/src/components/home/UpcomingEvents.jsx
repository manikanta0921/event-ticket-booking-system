import { Link } from 'react-router-dom'
import EventCard from '../EventCard'
import Spinner from '../ui/Spinner'
import EmptyState from '../ui/EmptyState'
import ErrorMessage from '../ui/ErrorMessage'

export default function UpcomingEvents({ events = [], loading, error }) {
  const upcoming = [...events]
    .filter((e) => new Date(e.event_datetime) > new Date())
    .sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime))
    .slice(0, 3)

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-h2 text-foreground">Don't Miss These Upcoming Events</h2>
          <p className="mt-2 text-body text-muted">Grab your tickets before they're gone.</p>
        </div>
        <Link to="/" className="text-small font-medium text-primary-600 hover:underline">Explore All</Link>
      </div>

      {loading && <div className="py-12"><Spinner size="lg" /></div>}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && upcoming.length === 0 && (
        <EmptyState title="No upcoming events" description="New events will appear here soon." />
      )}
      {!loading && !error && upcoming.length > 0 && (
        <div className="grid gap-6 md:grid-cols-3">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  )
}
