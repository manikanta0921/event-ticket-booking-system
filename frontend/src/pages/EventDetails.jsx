import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { eventService } from '../features/events/eventService'
import { bookingService } from '../features/bookings/bookingService'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/common/Spinner'
import ErrorMessage from '../components/common/ErrorMessage'
import Button from '../components/common/Button'
import PageLayout from '../components/layout/PageLayout'

export default function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMsg, setBookingMsg] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [seatsToAdd, setSeatsToAdd] = useState('')
  const [actionMsg, setActionMsg] = useState('')
  const [actionError, setActionError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await eventService.list({ limit: 1000 })
      const found = (Array.isArray(list) ? list : []).find((e) => String(e.id) === String(id))
      if (!found) throw new Error('Event not found')
      setEvent(found)
      setQuantity(1)
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Failed to load event')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  const isPast = event ? new Date(event.event_datetime) <= new Date() : false
  const soldOut = event ? event.available_seats <= 0 : false

  const handleQuantityChange = (val) => {
    if (!event) return
    let q = Number(val)
    if (Number.isNaN(q)) q = 1
    if (q < 1) q = 1
    if (q > event.available_seats) q = event.available_seats
    setQuantity(q)
  }

  const handleBook = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } })
      return
    }
    setBookingMsg('')
    setBookingError('')
    if (!window.confirm(`Confirm booking for ${quantity} ticket(s)?`)) return
    setBookingLoading(true)
    try {
      const booking = await bookingService.book(id, quantity)
      setBookingMsg(`Booking confirmed! ID: ${booking.id}`)
      await load()
    } catch (err) {
      setBookingError(err?.response?.data?.detail || 'Booking failed')
    } finally {
      setBookingLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this event?')) return
    try {
      await eventService.remove(id)
      navigate('/')
    } catch (err) {
      setActionError(err?.response?.data?.detail || 'Delete failed')
    }
  }

  const handleAddSeats = async (e) => {
    e.preventDefault()
    setActionMsg('')
    setActionError('')
    const seats = Number(seatsToAdd)
    if (!seats || seats < 1) {
      setActionError('Enter a positive number')
      return
    }
    try {
      const updated = await eventService.addSeats(id, seats)
      setEvent(updated)
      setSeatsToAdd('')
      setActionMsg('Seats added successfully')
    } catch (err) {
      setActionError(err?.response?.data?.detail || 'Failed to add seats')
    }
  }

  if (loading) return <PageLayout><Spinner /></PageLayout>
  if (error) return <PageLayout><ErrorMessage message={error} /></PageLayout>
  if (!event) return <PageLayout><ErrorMessage message="Event not found" /></PageLayout>

  const date = new Date(event.event_datetime)
  const total = Number(event.ticket_price) * quantity

  return (
    <PageLayout>
      <div className="mb-4">
        <Link to="/" className="text-sm text-blue-600 hover:underline">← Back to events</Link>
      </div>
      <div className="rounded-lg bg-white p-6 shadow">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{event.name}</h1>
            <p className="text-sm text-gray-500">{event.venue}</p>
          </div>
          <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">{event.category}</span>
        </div>

        <div className="mt-4 grid gap-2 text-sm text-gray-700">
          <p><span className="font-medium">Date & Time:</span> {date.toLocaleString()}</p>
          <p><span className="font-medium">Ticket Price:</span> ${Number(event.ticket_price).toFixed(2)}</p>
          <p><span className="font-medium">Available Seats:</span> {event.available_seats}</p>
          <p><span className="font-medium">Event Code:</span> {event.event_code}</p>
        </div>

        {/* Booking section for users */}
        {!isAdmin && (
          <div className="mt-6 border-t pt-4">
            <h2 className="mb-2 text-lg font-semibold">Book Tickets</h2>
            {isPast && <div className="mb-3 rounded-md border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-700">This event has already started/passed.</div>}
            {soldOut && <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">Sold out.</div>}
            <ErrorMessage message={bookingError} />
            {bookingMsg && <div className="mb-3 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{bookingMsg}</div>}

            {!isPast && !soldOut && (
              <>
                <div className="mb-3 flex items-center gap-3">
                  <label className="text-sm font-medium text-gray-700">Quantity:</label>
                  <button type="button" onClick={() => handleQuantityChange(quantity - 1)} className="rounded border px-2 py-1">-</button>
                  <input
                    type="number"
                    min="1"
                    max={event.available_seats}
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    className="w-16 rounded-md border px-2 py-1 text-center text-sm"
                  />
                  <button type="button" onClick={() => handleQuantityChange(quantity + 1)} className="rounded border px-2 py-1">+</button>
                </div>
                <p className="mb-3 text-sm text-gray-700">Total: ${total.toFixed(2)}</p>
                <Button onClick={handleBook} loading={bookingLoading} disabled={!isAuthenticated}>
                  {isAuthenticated ? 'Book Now' : 'Login to Book'}
                </Button>
              </>
            )}
          </div>
        )}

        {isAdmin && (
          <div className="mt-6 border-t pt-4">
            <h2 className="mb-2 text-lg font-semibold">Admin Actions</h2>
            <ErrorMessage message={actionError} />
            {actionMsg && <div className="mb-2 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{actionMsg}</div>}
            <div className="flex flex-wrap gap-2">
              <Link to={`/admin/events/${event.id}/edit`} className="rounded-md bg-gray-200 px-3 py-1.5 text-sm hover:bg-gray-300">Edit</Link>
              <Button variant="danger" onClick={handleDelete}>Delete</Button>
            </div>
            <form onSubmit={handleAddSeats} className="mt-4 flex items-end gap-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Add Seats</label>
                <input
                  type="number"
                  min="1"
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(e.target.value)}
                  className="rounded-md border px-3 py-2 text-sm"
                  placeholder="Number of seats"
                />
              </div>
              <Button type="submit">Add</Button>
            </form>
          </div>
        )}
      </div>
    </PageLayout>
  )
}