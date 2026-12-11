import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookingService } from '../features/bookings/bookingService'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/common/Spinner'
import ErrorMessage from '../components/common/ErrorMessage'
import Button from '../components/common/Button'
import PageLayout from '../components/layout/PageLayout'

export default function MyBookings() {
  const { isAuthenticated } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await bookingService.myBookings({ limit: 100 })
      setBookings(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) load()
  }, [isAuthenticated])

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    setCancellingId(id)
    try {
      await bookingService.cancel(id)
      await load()
    } catch (err) {
      setError(err?.response?.data?.detail || 'Cancellation failed')
    } finally {
      setCancellingId(null)
    }
  }

  if (!isAuthenticated) {
    return <PageLayout><p>Please login to view bookings.</p></PageLayout>
  }

  return (
    <PageLayout>
      <h1 className="mb-4 text-2xl font-semibold">My Bookings</h1>
      {loading && <Spinner />}
      <ErrorMessage message={error} />
      {!loading && bookings.length === 0 && (
        <div className="rounded-lg bg-white p-6 text-center text-gray-500 shadow-sm">No bookings yet.</div>
      )}
      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b.id} className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{b.event?.name || `Event #${b.event_id}`}</h3>
                <p className="text-sm text-gray-500">{b.event ? new Date(b.event.event_datetime).toLocaleString() : ''}</p>
                <p className="text-sm text-gray-500">{b.event?.venue}</p>
              </div>
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>
                {b.status}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-700">
              <p>Tickets: {b.tickets}</p>
              <p>Total: ${Number(b.total_price).toFixed(2)}</p>
              <p>Booked: {new Date(b.booked_at).toLocaleString()}</p>
            </div>
            <div className="mt-3 flex gap-2">
              <Link to={`/bookings/${b.id}`} className="rounded-md bg-gray-200 px-3 py-1.5 text-sm hover:bg-gray-300">View Details</Link>
              {b.status === 'confirmed' && (
                <Button variant="danger" onClick={() => handleCancel(b.id)} loading={cancellingId === b.id}>Cancel</Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </PageLayout>
  )
}