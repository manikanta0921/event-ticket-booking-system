import { useEffect, useMemo, useState } from 'react'
import PageLayout from '../components/layout/PageLayout'
import EventSearch from '../components/home/EventSearch'
import EventFilters from '../components/events/EventFilters'
import FilterDrawer from '../components/events/FilterDrawer'
import ActiveFilterChips from '../components/events/ActiveFilterChips'
import EventSort from '../components/events/EventSort'
import EventPagination from '../components/events/EventPagination'
import EventSkeleton from '../components/events/EventSkeleton'
import EventEmptyState from '../components/events/EventEmptyState'
import EventCard from '../components/EventCard'
import ErrorMessage from '../components/ui/ErrorMessage'
import Button from '../components/ui/Button'
import { eventService } from '../features/events/eventService'

const PAGE_SIZE = 9

const defaultFilters = {
  name: '',
  venue: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  freeOnly: false,
  datePreset: '',
  dateFrom: '',
  dateTo: '',
  availability: 'all',
}

function dateRange(filters) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (filters.datePreset === 'today') {
    return { start, end: new Date(start.getTime() + 86400000 - 1) }
  }
  if (filters.datePreset === 'tomorrow') {
    const s = new Date(start)
    s.setDate(s.getDate() + 1)
    return { start: s, end: new Date(s.getTime() + 86400000 - 1) }
  }
  if (filters.datePreset === 'week') {
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    return { start, end }
  }
  if (filters.datePreset === 'weekend') {
    const day = now.getDay()
    const daysUntilSat = (6 - day + 7) % 7
    const sat = new Date(start)
    sat.setDate(sat.getDate() + (daysUntilSat === 0 ? 0 : daysUntilSat))
    const sun = new Date(sat)
    sun.setDate(sun.getDate() + 1)
    sun.setHours(23, 59, 59, 999)
    return { start: sat, end: sun }
  }
  if (filters.datePreset === 'month') {
    const end = new Date(start)
    end.setDate(end.getDate() + 30)
    return { start, end }
  }
  if (filters.datePreset === 'custom') {
    return {
      start: filters.dateFrom ? new Date(filters.dateFrom) : null,
      end: filters.dateTo ? new Date(filters.dateTo) : null,
    }
  }
  return {}
}

function activeCount(filters) {
  let count = 0
  if (filters.name) count++
  if (filters.venue) count++
  if (filters.category) count++
  if (filters.minPrice) count++
  if (filters.maxPrice) count++
  if (filters.freeOnly) count++
  if (filters.datePreset) count++
  if (filters.availability && filters.availability !== 'all') count++
  return count
}

export default function Events() {
  const [draft, setDraft] = useState(defaultFilters)
  const [applied, setApplied] = useState(defaultFilters)
  const [sort, setSort] = useState('recommended')
  const [view, setView] = useState('grid')
  const [page, setPage] = useState(1)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)

  const handleFilterChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
  }

  const applyFilters = () => {
    setApplied(draft)
    setPage(1)
  }

  const clearFilters = () => {
    setDraft(defaultFilters)
    setApplied(defaultFilters)
    setPage(1)
  }

  const removeFilter = (key) => {
    const next = { ...applied }
    if (key === 'freeOnly') next.freeOnly = false
    else if (key === 'datePreset') next.datePreset = ''
    else if (key === 'availability') next.availability = 'all'
    else next[key] = ''
    setDraft(next)
    setApplied(next)
    setPage(1)
  }

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const params = {}
        if (applied.name) params.name = applied.name
        if (applied.venue) params.venue = applied.venue
        if (applied.category) params.category = applied.category
        if (applied.minPrice) params.min_price = applied.minPrice
        if (applied.maxPrice) params.max_price = applied.maxPrice
        const range = dateRange(applied)
        if (range.start) params.start_date = range.start.toISOString()
        if (range.end) params.end_date = range.end.toISOString()

        const hasFilter = Object.keys(params).length > 0
        const data = hasFilter
          ? await eventService.search(params)
          : await eventService.list({ limit: 500 })
        if (cancelled) return
        setEvents(Array.isArray(data) ? data : [])
      } catch (err) {
        if (cancelled) return
        setError(err?.response?.data?.detail || 'Failed to load events')
        setEvents([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 400)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [applied])

  const filtered = useMemo(() => {
    let result = [...events]
    if (applied.freeOnly) result = result.filter((e) => Number(e.ticket_price) === 0)
    if (applied.availability === 'available') result = result.filter((e) => e.available_seats > 0)

    switch (sort) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        break
      case 'oldest':
        result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        break
      case 'upcoming':
        result.sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime))
        break
      case 'priceAsc':
        result.sort((a, b) => Number(a.ticket_price) - Number(b.ticket_price))
        break
      case 'priceDesc':
        result.sort((a, b) => Number(b.ticket_price) - Number(a.ticket_price))
        break
      default:
        break
    }
    return result
  }, [events, applied, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const count = activeCount(applied)

  return (
    <PageLayout>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6">
          <h1 className="text-h1 text-foreground">Discover Amazing Events</h1>
          <p className="mt-2 text-body text-muted">
            Find your next experience. Explore events, discover new interests, and book your tickets.
          </p>
        </div>

        <div className="mb-6">
          <EventSearch
            filters={draft}
            onChange={handleFilterChange}
            onSubmit={(e) => {
              e.preventDefault()
              applyFilters()
            }}
            onClear={clearFilters}
            loading={loading}
          />
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-20 rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <EventFilters
                filters={draft}
                onChange={handleFilterChange}
                onApply={applyFilters}
                onClear={clearFilters}
                activeCount={count}
              />
            </div>
          </aside>

          <div className="flex-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Button variant="outline" className="lg:hidden" onClick={() => setFilterOpen(true)}>
                  Filters {count > 0 && `(${count})`}
                </Button>
                <p className="text-small text-muted">
                  Showing {filtered.length} event{filtered.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <EventSort value={sort} onChange={(v) => { setSort(v); setPage(1) }} />
                <div className="flex rounded-lg border border-border bg-surface p-1">
                  <button
                    type="button"
                    onClick={() => setView('grid')}
                    className={`rounded-md px-3 py-1 text-small ${view === 'grid' ? 'bg-primary-600 text-white' : 'text-muted'}`}
                  >
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('list')}
                    className={`rounded-md px-3 py-1 text-small ${view === 'list' ? 'bg-primary-600 text-white' : 'text-muted'}`}
                  >
                    List
                  </button>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <ActiveFilterChips filters={applied} onRemove={removeFilter} />
            </div>

            {loading && <EventSkeleton count={6} />}
            {error && !loading && (
              <div className="py-8">
                <ErrorMessage message={error} />
              </div>
            )}
            {!loading && !error && filtered.length === 0 && <EventEmptyState onClear={clearFilters} />}
            {!loading && !error && filtered.length > 0 && (
              <>
                {view === 'grid' ? (
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {paginated.map((event) => (
                      <EventCard key={event.id} event={event} view="grid" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {paginated.map((event) => (
                      <EventCard key={event.id} event={event} view="list" />
                    ))}
                  </div>
                )}
                <div className="mt-8">
                  <EventPagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <FilterDrawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={draft}
        onChange={handleFilterChange}
        onApply={applyFilters}
        onClear={clearFilters}
        activeCount={count}
      />
    </PageLayout>
  )
}
