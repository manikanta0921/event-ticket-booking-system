import { Link } from 'react-router-dom'

export default function EventCard({ event }) {
  const date = new Date(event.event_datetime)
  return (
    <div className="flex flex-col rounded-lg border bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{event.name}</h3>
        <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">{event.category}</span>
      </div>
      <p className="text-sm text-gray-500">{event.venue}</p>
      <p className="mt-2 text-sm text-gray-700">{date.toLocaleString()}</p>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="font-medium text-gray-900">${Number(event.ticket_price).toFixed(2)}</span>
        <span className={event.available_seats > 0 ? 'text-green-600' : 'text-red-600'}>
          {event.available_seats} seats available
        </span>
      </div>
      <Link to={`/events/${event.id}`} className="mt-4 inline-block rounded-md bg-blue-600 px-3 py-1.5 text-center text-sm text-white hover:bg-blue-700">
        View Details
      </Link>
    </div>
  )
}