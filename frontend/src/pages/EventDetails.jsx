import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { eventService } from '../features/events/eventService'
import { bookingService } from '../features/bookings/bookingService'
import { useAuth } from '../context/AuthContext'

import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import ErrorMessage from '../components/ui/ErrorMessage'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'
import EventCard from '../components/EventCard'
import Input from '../components/ui/Input'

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
  const [related, setRelated] = useState([])
  const [shareMsg, setShareMsg] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await eventService.search({})
      const found = (Array.isArray(list) ? list : []).find((e) => String(e.id) === String(id))
      if (!found) throw new Error('Event not found')
      setEvent(found)
      setQuantity(1)

      const others = (Array.isArray(list) ? list : [])
        .filter((e) => String(e.id) !== String(id) && new Date(e.event_datetime) > new Date())
        .sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime))
        .slice(0, 3)
      setRelated(others)
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Failed to load event')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (loading) {
    return (
      <PageLayout>
        <div className="py-12"><Spinner size="lg" /></div>
      </PageLayout>
    )
  }
  if (error) {
    return (
      <PageLayout>
        <div className="py-8"><ErrorMessage message={error} /></div>
      </PageLayout>
    )
  }
  if (!event) {
    return (
      <PageLayout>
        <div className="py-8"><ErrorMessage message="Event not found" /></div>
      </PageLayout>
    )
  }

  const date = new Date(event.event_datetime)
  const isPast = date.getTime() <= Date.now()
  const soldOut = event.available_seats <= 0
  const unavailable = isPast || soldOut
  const total = Number(event.ticket_price) * quantity

  const handleQuantityChange = (val) => {
    if (!event) return
    let q = Number(val)
    if (Number.isNaN(q)) q = 1
    if (q < 1) q = 1
    if (q > event.available_seats) q = event.available_seats || 1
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

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: event.name, text: event.name, url })
      } catch {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(url)
        setShareMsg('Link copied to clipboard')
        setTimeout(() => setShareMsg(''), 2000)
      } catch {
        setShareMsg('Unable to copy link')
      }
    }
  }

  const gradients = {
    concert: 'from-pink-500 to-rose-600',
    conference: 'from-indigo-500 to-blue-600',
    sports: 'from-emerald-500 to-teal-600',
    theatre: 'from-amber-500 to-orange-600',
  }

  return (
    <PageLayout>
      <section className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradients[event.category] || 'from-gray-500 to-gray-700'} px-6 py-12 text-white`}>
        <div className="relative z-10 max-w-3xl">
          <Badge variant="outline" className="border-white/40 text-white">{event.category}</Badge>
          <h1 className="mt-4 text-h1 text-white">{event.name}</h1>
          <p className="mt-2 text-body text-white/90">{event.venue}</p>
          <p className="mt-1 text-small text-white/80">{date.toLocaleString()}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}>
              Book Tickets
            </Button>
            <Button variant="outline" className="border-white/40 text-white hover:bg-white/10" onClick={handleShare}>
              Share Event
            </Button>
          </div>
          {shareMsg && <p className="mt-3 text-small text-white/90">{shareMsg}</p>}
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-h3 text-foreground">Event Information</h2>
            <div className="mt-4 grid gap-3 text-body text-muted">
              <p><span className="font-medium text-foreground">Event Code:</span> {event.event_code}</p>
              <p><span className="font-medium text-foreground">Category:</span> {event.category}</p>
              <p><span className="font-medium text-foreground">Date & Time:</span> {date.toLocaleString()}</p>
              <p><span className="font-medium text-foreground">Venue:</span> {event.venue}</p>
              <p><span className="font-medium text-foreground">Ticket Price:</span> ${Number(event.ticket_price).toFixed(2)}</p>
              <p><span className="font-medium text-foreground">Available Seats:</span> {event.available_seats}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-h3 text-foreground">Availability Status</h2>
            <div className="mt-3">
              {soldOut ? (
                <div className="rounded-lg border border-danger-600/30 bg-danger-50 px-4 py-3 text-small text-danger-700">
                  This event is currently sold out.
                </div>
              ) : isPast ? (
                <div className="rounded-lg border border-warning-600/30 bg-warning-50 px-4 py-3 text-small text-warning-700">
                  This event has already started or passed.
                </div>
              ) : (
                <div className="rounded-lg border border-success-600/30 bg-success-50 px-4 py-3 text-small text-success-700">
                  Tickets are available for booking.
                </div>
              )}
            </div>
          </div>

          {isAdmin && (
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <h2 className="text-h3 text-foreground">Admin Actions</h2>
              <ErrorMessage message={actionError} />
              {actionMsg && <div className="mb-3 rounded-lg border border-success-600/30 bg-success-50 px-4 py-3 text-small text-success-700">{actionMsg}</div>}
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to={`/admin/events/${event.id}/edit`} className="rounded-lg bg-background px-4 py-2 text-small font-medium text-foreground hover:bg-border">
                  Edit
                </Link>
                <Button variant="danger" onClick={handleDelete}>Delete</Button>
              </div>
              <form onSubmit={handleAddSeats} className="mt-4 flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Add Seats"
                    type="number"
                    min="1"
                    value={seatsToAdd}
                    onChange={(e) => setSeatsToAdd(e.target.value)}
                    placeholder="Number of seats"
                  />
                </div>
                <Button type="submit">Add</Button>
              </form>
            </div>
          )}

          {related.length > 0 && (
            <div>
              <h2 className="mb-4 text-h3 text-foreground">Related Events</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((ev) => (
                  <EventCard key={ev.id} event={ev} />
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-h3 text-foreground">Book Tickets</h2>
            <p className="mt-1 text-small text-muted">${Number(event.ticket_price).toFixed(2)} per ticket</p>

            {bookingError && <div className="mt-3"><ErrorMessage message={bookingError} /></div>}
            {bookingMsg && <div className="mt-3 rounded-lg border border-success-600/30 bg-success-50 px-4 py-3 text-small text-success-700">{bookingMsg}</div>}

            {!isPast && !soldOut && (
              <>
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-small font-medium text-foreground">Quantity:</span>
                  <button type="button" onClick={() => handleQuantityChange(quantity - 1)} className="h-9 w-9 rounded-lg border border-border text-foreground hover:bg-background">-</button>
                  <input
                    type="number"
                    min="1"
                    max={event.available_seats}
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    className="w-16 rounded-lg border border-border px-2 py-2 text-center text-body"
                  />
                  <button type="button" onClick={() => handleQuantityChange(quantity + 1)} className="h-9 w-9 rounded-lg border border-border text-foreground hover:bg-background">+</button>
                </div>
                <div className="mt-4 space-y-1 text-small text-muted">
                  <div className="flex justify-between"><span>Tickets</span><span>{quantity}</span></div>
                  <div className="flex justify-between"><span>Price per ticket</span><span>${Number(event.ticket_price).toFixed(2)}</span></div>
                  <div className="flex justify-between font-medium text-foreground"><span>Total</span><span>${total.toFixed(2)}</span></div>
                </div>
                <Button onClick={handleBook} loading={bookingLoading} className="mt-4 w-full" disabled={!isAuthenticated}>
                  {isAuthenticated ? 'Proceed to Booking' : 'Login to Book'}
                </Button>
                {!isAuthenticated && (
                  <p className="mt-2 text-center text-caption text-muted">
                    You need to log in to book tickets.
                  </p>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </PageLayout>
  )
}
