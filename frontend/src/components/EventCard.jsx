import { Link } from 'react-router-dom'
import Badge from './ui/Badge'

const CURRENT_TIME = Date.now()

const gradients = {
  concert: 'from-pink-500 to-rose-600',
  conference: 'from-indigo-500 to-blue-600',
  sports: 'from-emerald-500 to-teal-600',
  theatre: 'from-amber-500 to-orange-600',
}

export default function EventCard({ event, view = 'grid' }) {
  const date = new Date(event.event_datetime)
  const isPast = date.getTime() < CURRENT_TIME
  const soldOut = event.available_seats <= 0
  const unavailable = isPast || soldOut

  if (view === 'list') {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row">
        <div className={`h-32 w-full shrink-0 rounded-xl bg-gradient-to-br ${gradients[event.category] || 'from-gray-400 to-gray-600'} sm:w-48`} />
        <div className="flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-h4 text-foreground">{event.name}</h3>
              <p className="mt-1 text-small text-muted">{event.venue}</p>
            </div>
            <Badge variant="primary">{event.category}</Badge>
          </div>
          <div className="mt-3 grid gap-1 text-small text-muted sm:grid-cols-2">
            <p>{date.toLocaleString()}</p>
            <p>${Number(event.ticket_price).toFixed(2)} per ticket</p>
            <p>{event.available_seats} seats available</p>
          </div>
          <div className="mt-4 flex gap-2">
            <Link to={`/events/${event.id}`} className="rounded-lg bg-primary-600 px-4 py-2 text-small font-medium text-white hover:bg-primary-700">
              View Details
            </Link>
            <Link
              to={`/events/${event.id}`}
              className={`rounded-lg px-4 py-2 text-small font-medium ${unavailable ? 'cursor-not-allowed bg-background text-muted' : 'bg-secondary-600 text-white hover:bg-secondary-700'}`}
              aria-disabled={unavailable}
              onClick={(e) => { if (unavailable) e.preventDefault() }}
            >
              {soldOut ? 'Sold Out' : isPast ? 'Past Event' : 'Book Tickets'}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
      <div className={`relative h-40 bg-gradient-to-br ${gradients[event.category] || 'from-gray-400 to-gray-600'}`}>
        <span className="absolute right-3 top-3">
          <Badge variant="primary">{event.category}</Badge>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-h4 text-foreground">{event.name}</h3>
        <p className="mt-1 text-small text-muted">{event.venue}</p>
        <div className="mt-3 space-y-1 text-small text-muted">
          <p>{date.toLocaleString()}</p>
          <p>${Number(event.ticket_price).toFixed(2)} per ticket</p>
          <p className={event.available_seats > 0 ? 'text-success-600' : 'text-danger-600'}>
            {event.available_seats} seats available
          </p>
        </div>
        <div className="mt-4 flex gap-2">
          <Link to={`/events/${event.id}`} className="flex-1 rounded-lg bg-primary-600 px-3 py-2 text-center text-small font-medium text-white hover:bg-primary-700">
            View Details
          </Link>
          <Link
            to={`/events/${event.id}`}
            className={`flex-1 rounded-lg px-3 py-2 text-center text-small font-medium ${unavailable ? 'cursor-not-allowed bg-background text-muted' : 'bg-secondary-600 text-white hover:bg-secondary-700'}`}
            aria-disabled={unavailable}
            onClick={(e) => { if (unavailable) e.preventDefault() }}
          >
            {soldOut ? 'Sold Out' : isPast ? 'Past' : 'Book'}
          </Link>
        </div>
      </div>
    </div>
  )
}
