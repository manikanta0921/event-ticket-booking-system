import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { bookingService } from '../features/bookings/bookingService'
import { useAuth } from '../context/AuthContext'

import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import ErrorMessage from '../components/ui/ErrorMessage'
import Spinner from '../components/ui/Spinner'
import BookingStatusBadge from '../components/dashboard/BookingStatusBadge'
import CancelBookingModal from '../components/dashboard/CancelBookingModal'

export default function BookingDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await bookingService.myBookings({ limit: 500 })
      const found = (Array.isArray(list) ? list : []).find((b) => String(b.id) === String(id))
      if (!found) throw new Error('Booking not found')
      setBooking(found)
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Failed to load booking')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) load()
  }, [id, isAuthenticated])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      const updated = await bookingService.cancel(id)
      setBooking(updated)
      setCancelOpen(false)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Cancellation failed')
      setCancelOpen(false)
    } finally {
      setCancelling(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <PageLayout>
        <EmptyStateWrapper />
      </PageLayout>
    )
  }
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
  if (!booking) {
    return (
      <PageLayout>
        <div className="py-8"><ErrorMessage message="Booking not found" /></div>
      </PageLayout>
    )
  }

  const canCancel = booking.status === 'confirmed' && new Date(booking.event?.event_datetime || 0).getTime() > Date.now()

  return (
    <PageLayout>
      <div className="mb-4">
        <Link to="/my-bookings" className="text-small text-primary-600 hover:underline">← Back to My Bookings</Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-h2 text-foreground">Booking #{booking.id}</h1>
                <p className="mt-1 text-body text-muted">{booking.event?.name || `Event #${booking.event_id}`}</p>
              </div>
              <BookingStatusBadge status={booking.status} />
            </div>
            <div className="mt-6 grid gap-3 text-body text-muted sm:grid-cols-2">
              <p><span className="font-medium text-foreground">Event Date:</span> {booking.event ? new Date(booking.event.event_datetime).toLocaleString() : '-'}</p>
              <p><span className="font-medium text-foreground">Venue:</span> {booking.event?.venue || '-'}</p>
              <p><span className="font-medium text-foreground">Tickets:</span> {booking.tickets}</p>
              <p><span className="font-medium text-foreground">Price per ticket:</span> ${booking.event ? Number(booking.event.ticket_price).toFixed(2) : '-'}</p>
              <p><span className="font-medium text-foreground">Total:</span> ${Number(booking.total_price).toFixed(2)}</p>
              <p><span className="font-medium text-foreground">Booked At:</span> {new Date(booking.booked_at).toLocaleString()}</p>
            </div>
          </div>
        </div>
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-h3 text-foreground">Actions</h2>
            {canCancel && (
              <Button variant="danger" className="mt-4 w-full" onClick={() => setCancelOpen(true)} loading={cancelling}>
                Cancel Booking
              </Button>
            )}
            {!canCancel && (
              <p className="mt-4 text-small text-muted">This booking cannot be cancelled.</p>
            )}
          </div>
        </aside>
      </div>

      <CancelBookingModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
      />
    </PageLayout>
  )
}

function EmptyStateWrapper() {
  return (
    <div className="py-8 text-center text-body text-muted">Please login to view booking details.</div>
  )
}
