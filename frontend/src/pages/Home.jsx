import { useEffect, useState } from 'react'
import { eventService } from '../features/events/eventService'
import EventCard from '../components/EventCard'
import Spinner from '../components/common/Spinner'
import ErrorMessage from '../components/common/ErrorMessage'
import PageLayout from '../components/layout/PageLayout'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

export default function Home() {
  const { isAdmin } = useAuth()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    name: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    upcoming: true,
    availableOnly: false,
  })

  const fetchEvents = async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (filters.name) params.name = filters.name
      if (filters.category) params.category = filters.category
      if (filters.minPrice !== '') params.min_price = filters.minPrice
      if (filters.maxPrice !== '') params.max_price = filters.maxPrice
      if (filters.upcoming) params.start_date = new Date().toISOString()
      const hasFilter = Object.keys(params).length > 0
      const data = hasFilter ? await eventService.search(params) : await eventService.list({ limit: 100 })
      let result = Array.isArray(data) ? data : []
      if (filters.availableOnly) result = result.filter((e) => e.available_seats > 0)
      result.sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime))
      setEvents(result)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const applyFilters = (e) => {
    e.preventDefault()
    fetchEvents()
  }

  const clearFilters = () => {
    setFilters({ name: '', category: '', minPrice: '', maxPrice: '', upcoming: false, availableOnly: false })
    setTimeout(fetchEvents, 0)
  }

  return (
    <PageLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Events</h1>
        {isAdmin && (
          <Link to="/admin/events/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
            Create Event
          </Link>
        )}
      </div>

      <form onSubmit={applyFilters} className="mb-6 grid gap-3 rounded-lg bg-white p-4 shadow-sm md:grid-cols-6">
        <input
          type="text"
          placeholder="Search by name"
          value={filters.name}
          onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
          className="rounded-md border px-3 py-2 text-sm md:col-span-2"
        />
        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
          className="rounded-md border px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Min price"
          value={filters.minPrice}
          onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
          className="rounded-md border px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Max price"
          value={filters.maxPrice}
          onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
          className="rounded-md border px-3 py-2 text-sm"
        />
        <div className="flex items-center gap-3 text-sm">
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={filters.upcoming} onChange={(e) => setFilters((f) => ({ ...f, upcoming: e.target.checked }))} />
            Upcoming
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={filters.availableOnly} onChange={(e) => setFilters((f) => ({ ...f, availableOnly: e.target.checked }))} />
            Available
          </label>
        </div>
        <div className="flex gap-2 md:col-span-6">
          <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">Apply</button>
          <button type="button" onClick={clearFilters} className="rounded-md bg-gray-200 px-4 py-2 text-sm hover:bg-gray-300">Clear</button>
        </div>
      </form>

      {loading && <Spinner />}
      <ErrorMessage message={error} />

      {!loading && events.length === 0 && (
        <div className="rounded-lg bg-white p-6 text-center text-gray-500 shadow-sm">No events found.</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((ev) => (
          <EventCard key={ev.id} event={ev} />
        ))}
      </div>
    </PageLayout>
  )
}