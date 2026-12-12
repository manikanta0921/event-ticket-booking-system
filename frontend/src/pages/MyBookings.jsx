import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'
import { bookingService } from '../features/bookings/bookingService'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/ui/Spinner'
import ErrorMessage from '../components/ui/ErrorMessage'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import BookingStatusBadge from '../components/dashboard/BookingStatusBadge'
import DashboardStats from '../components/dashboard/DashboardStats'
import CancelBookingModal from '../components/dashboard/CancelBookingModal'

export default function MyBookings() {
  const { isAuthenticated } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [cancellingId, setCancellingId] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)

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
    if (!isAuthenticated) return
    let active = true
    const run = async () => {
      if (active) await load()
    }
    run()
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const filtered = useMemo(() => {
    let result = [...bookings]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((b) =>
        (b.event?.name || '').toLowerCase().includes(q) || String(b.id).includes(q)
      )
    }
    if (statusFilter !== 'all') {
      result = result.filter((b) => (b.status || '').toLowerCase() === statusFilter)
    }
    if (sort === 'oldest') result.sort((a, b) => new Date(a.booked_at) - new Date(b.booked_at))
    else if (sort === 'eventAsc') result.sort((a, b) => new Date(a.event?.event_datetime || 0) - new Date(b.event?.event_datetime || 0))
    else result.sort((a, b) => new Date(b.booked_at) - new Date(a.booked_at))
    return result
  }, [bookings, search, statusFilter, sort])

  const confirmCancel = async () => {
    if (!cancelTarget) return
    setCancellingId(cancelTarget)
    try {
      await bookingService.cancel(cancelTarget)
      setCancelTarget(null)
      await load()
    } catch (err) {
      setError(err?.response?.data?.detail || 'Cancellation failed')
      setCancelTarget(null)
    } finally {
      setCancellingId(null)
    }
  }

  if (!isAuthenticated) {
    return (
      <PageLayout>
        <EmptyState title="Please log in" description="Sign in to view your bookings." action={<Button onClick={() => window.location.assign('/login')}>Login</Button>} />
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-h1 text-foreground">My Bookings</h1>
          <p className="mt-2 text-body text-muted">Manage your event bookings from one place.</p>
        </div>

        <DashboardStats bookings={bookings} />

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm md:flex-row md:items-end">
          <div className="flex-1">
            <Input placeholder="Search by event or booking ID" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            className="w-44"
          />
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            options={[
              { value: 'newest', label: 'Newest First' },
              { value: 'oldest', label: 'Oldest First' },
              { value: 'eventAsc', label: 'Event Date: Upcoming' },
            ]}
            className="w-44"
          />
        </div>

        {loading && <div className="py-12"><Spinner size="lg" /></div>}
        {error && <ErrorMessage message={error} />}

        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            title="No bookings yet!"
            description="Explore exciting events and book your first experience."
            action={<Link to="/events"><Button>Explore Events</Button></Link>}
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((b) => (
              <div key={b.id} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-h4 text-foreground">{b.event?.name || `Event #${b.event_id}`}</h3>
                    <p className="mt-1 text-small text-muted">{b.event ? new Date(b.event.event_datetime).toLocaleString() : ''}</p>
                    <p className="text-small text-muted">{b.event?.venue}</p>
                  </div>
                  <BookingStatusBadge status={b.status} />
                </div>
                <div className="mt-4 grid gap-2 text-small text-muted sm:grid-cols-3">
                  <p>Booking ID: #{b.id}</p>
                  <p>Tickets: {b.tickets}</p>
                  <p>Total: ${Number(b.total_price).toFixed(2)}</p>
                  <p>Booked: {new Date(b.booked_at).toLocaleString()}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to={`/bookings/${b.id}`} className="rounded-lg bg-background px-4 py-2 text-small font-medium text-foreground hover:bg-border">
                    View Details
                  </Link>
                  {b.status === 'confirmed' && new Date(b.event?.event_datetime || 0) > new Date() && (
                    <Button variant="danger" onClick={() => setCancelTarget(b.id)} loading={cancellingId === b.id}>
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <CancelBookingModal
          open={!!cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={confirmCancel}
          loading={!!cancellingId}
        />
      </div>
    </PageLayout>
  )
}
