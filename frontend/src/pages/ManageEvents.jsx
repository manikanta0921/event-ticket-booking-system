import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import PageLayout from '../components/layout/PageLayout'
import AdminSidebar from '../components/admin/AdminSidebar'
import AdminStats from '../components/admin/AdminStats'
import DeleteEventModal from '../components/admin/DeleteEventModal'
import { eventService } from '../features/events/eventService'
import Spinner from '../components/ui/Spinner'
import ErrorMessage from '../components/ui/ErrorMessage'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Badge from '../components/ui/Badge'

export default function ManageEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await eventService.search({})
      setEvents(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!active) return
      await load()
    }
    run()
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    let result = [...events]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((e) =>
        (e.name || '').toLowerCase().includes(q) ||
        (e.venue || '').toLowerCase().includes(q) ||
        String(e.id).includes(q)
      )
    }
    const now = Date.now()
    if (statusFilter === 'upcoming') result = result.filter((e) => new Date(e.event_datetime).getTime() > now)
    if (statusFilter === 'completed') result = result.filter((e) => new Date(e.event_datetime).getTime() <= now)

    switch (sort) {
      case 'oldest':
        result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        break
      case 'eventAsc':
        result.sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime))
        break
      case 'eventDesc':
        result.sort((a, b) => new Date(b.event_datetime) - new Date(a.event_datetime))
        break
      case 'priceAsc':
        result.sort((a, b) => Number(a.ticket_price) - Number(b.ticket_price))
        break
      case 'priceDesc':
        result.sort((a, b) => Number(b.ticket_price) - Number(a.ticket_price))
        break
      default:
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    }
    return result
  }, [events, search, statusFilter, sort])

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await eventService.remove(deleteTarget)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setError(err?.response?.data?.detail || 'Delete failed')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <PageLayout>
      <div className="flex flex-col gap-6 lg:flex-row">
        <AdminSidebar />
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-h1 text-foreground">Manage Events</h1>
            <p className="mt-2 text-body text-muted">Create, update, and remove events.</p>
          </div>

          <AdminStats events={events} />

          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm md:flex-row md:items-end">
            <div className="flex-1">
              <Input placeholder="Search by name, venue, or ID" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Events' },
                { value: 'upcoming', label: 'Upcoming' },
                { value: 'completed', label: 'Completed' },
              ]}
              className="w-40"
            />
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' },
                { value: 'eventAsc', label: 'Event Date: Upcoming' },
                { value: 'eventDesc', label: 'Event Date: Latest' },
                { value: 'priceAsc', label: 'Price: Low to High' },
                { value: 'priceDesc', label: 'Price: High to Low' },
              ]}
              className="w-48"
            />
            <Link to="/admin/events/new">
              <Button>Create Event</Button>
            </Link>
          </div>

          {loading && <div className="py-12"><Spinner size="lg" /></div>}
          {error && <ErrorMessage message={error} />}

          {!loading && !error && filtered.length === 0 && (
            <EmptyState
              title="No events available"
              description="Create your first event to get started."
              action={<Link to="/admin/events/new"><Button>Create Event</Button></Link>}
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
              <table className="min-w-full divide-y divide-border text-small">
                <thead className="bg-background">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted">ID</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Name</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Category</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Venue</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Price</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Seats</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-muted">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((event) => {
                    const isPast = new Date(event.event_datetime) <= new Date()
                    return (
                      <tr key={event.id} className="hover:bg-background">
                        <td className="px-4 py-3 text-foreground">#{event.id}</td>
                        <td className="px-4 py-3 font-medium text-foreground">{event.name}</td>
                        <td className="px-4 py-3"><Badge variant="primary">{event.category}</Badge></td>
                        <td className="px-4 py-3 text-muted">{new Date(event.event_datetime).toLocaleString()}</td>
                        <td className="px-4 py-3 text-muted">{event.venue}</td>
                        <td className="px-4 py-3 text-muted">${Number(event.ticket_price).toFixed(2)}</td>
                        <td className="px-4 py-3 text-muted">{event.available_seats}</td>
                        <td className="px-4 py-3">
                          <Badge variant={isPast ? 'default' : 'success'}>{isPast ? 'Completed' : 'Upcoming'}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Link to={`/events/${event.id}`} className="text-primary-600 hover:underline">View</Link>
                            <Link to={`/admin/events/${event.id}/edit`} className="text-primary-600 hover:underline">Edit</Link>
                            <button type="button" onClick={() => setDeleteTarget(event.id)} className="text-danger-600 hover:underline">
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <DeleteEventModal
            open={!!deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={confirmDelete}
            loading={deleting}
          />
        </div>
      </div>
    </PageLayout>
  )
}
