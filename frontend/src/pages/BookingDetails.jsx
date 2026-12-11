import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { bookingService } from '../features/bookings/bookingService'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/common/Spinner'
import ErrorMessage from '../components/common/ErrorMessage'
import Button from '../components/common/Button'
import PageLayout from '../components/layout/PageLayout'

export default function BookingDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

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
    if (!window.confirm('Cancel this booking?')) return
    setCancelling(true)
    try {
      const updated = await bookingService.cancel(id)
      setBooking(updated)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Cancellation failed')
    } finally {
      setCancelling(false)
    }
  }

  if (!isAuthenticated) return <PageLayout><p>Please login.</p></PageLayout>
  if (loading) return <PageLayout><Spinner /></PageLayout>
  if (error) return <PageLayout><ErrorMessage message={error} /></PageLayout>
  if (!booking) return <PageLayout><ErrorMessage message="Booking not found" /></PageLayout>

  return (
    <PageLayout>
      <div className="mb-4">
        <Link to="/my-bookings" className="text-sm text-blue-600 hover:underline">← Back to My Bookings</Link>
      </div>
      <div className="rounded-lg bg-white p-6 shadow">
        <h1 className="text-2xl font-semibold">Booking #{booking.id}</h1>
        <div className="mt-4 grid gap-2 text-sm text-gray-700">
          <p><span className="font-medium">Event:</span> {booking.event?.name || `#${booking.event_id}`}</p>
          <p><span className="font-medium">Venue:</span> {booking.event?.venue}</p>
          <p><span className="font-medium">Event Date:</span> {booking.event ? new Date(booking.event.event_datetime).toLocaleString() : ''}</p>
          <p><span className="font-medium">Tickets:</span> {booking.tickets}</p>
          <p><span className="font-medium">Ticket Price:</span> ${booking.event ? Number(booking.event.ticket_price).toFixed(2) : '-'}</p>
          <p><span className="font-medium">Total:</span> ${Number(booking.total_price).toFixed(2)}</p>
          <p><span className="font-medium">Booked At:</span> {new Date(booking.booked_at).toLocaleString()}</p>
          <p><span className="font-medium">Status:</span> {booking.status}</p>
        </div>
        {booking.status === 'confirmed' && (
          <div className="mt-4">
            <Button variant="danger" onClick={handleCancel} loading={cancelling}>Cancel Booking</Button>
          </div>
        )}
      </div>
    </PageLayout>
  )
}