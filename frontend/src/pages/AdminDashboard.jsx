import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'
import AdminSidebar from '../components/admin/AdminSidebar'
import AdminStats from '../components/admin/AdminStats'
import { eventService } from '../features/events/eventService'
import Spinner from '../components/ui/Spinner'
import ErrorMessage from '../components/ui/ErrorMessage'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'

export default function AdminDashboard() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await eventService.search({})
        setEvents(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err?.response?.data?.detail || 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const recent = [...events]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  return (
    <PageLayout>
      <div className="flex flex-col gap-6 lg:flex-row">
        <AdminSidebar />
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-h1 text-foreground">Welcome to Admin Dashboard</h1>
            <p className="mt-2 text-body text-muted">Manage your events and monitor your platform from one place.</p>
          </div>

          {loading && <div className="py-12"><Spinner size="lg" /></div>}
          {error && <ErrorMessage message={error} />}

          {!loading && !error && (
            <>
              <AdminStats events={events} />
              <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-h3 text-foreground">Recent Events</h2>
                  <Link to="/admin/events" className="text-small font-medium text-primary-600 hover:underline">View All Events</Link>
                </div>
                {recent.length === 0 ? (
                  <EmptyState
                    title="No events available"
                    description="Create your first event to get started."
                    action={<Link to="/admin/events/new"><Button>Create Event</Button></Link>}
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-border text-small">
                      <thead className="bg-background">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium text-muted">Name</th>
                          <th className="px-4 py-3 text-left font-medium text-muted">Category</th>
                          <th className="px-4 py-3 text-left font-medium text-muted">Date</th>
                          <th className="px-4 py-3 text-left font-medium text-muted">Venue</th>
                          <th className="px-4 py-3 text-left font-medium text-muted">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {recent.map((event) => (
                          <tr key={event.id} className="hover:bg-background">
                            <td className="px-4 py-3 font-medium text-foreground">{event.name}</td>
                            <td className="px-4 py-3 text-muted">{event.category}</td>
                            <td className="px-4 py-3 text-muted">{new Date(event.event_datetime).toLocaleString()}</td>
                            <td className="px-4 py-3 text-muted">{event.venue}</td>
                            <td className="px-4 py-3 text-muted">${Number(event.ticket_price).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </PageLayout>
  )
}
