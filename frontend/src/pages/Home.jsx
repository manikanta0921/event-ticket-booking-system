import { useEffect, useState } from 'react'
import PageLayout from '../components/layout/PageLayout'
import HeroSection from '../components/home/HeroSection'
import EventSearch from '../components/home/EventSearch'
import FeaturedEvents from '../components/home/FeaturedEvents'
import CategorySection from '../components/home/CategorySection'
import WhyChooseUs from '../components/home/WhyChooseUs'
import HowItWorks from '../components/home/HowItWorks'
import UpcomingEvents from '../components/home/UpcomingEvents'
import StatisticsSection from '../components/home/StatisticsSection'
import TestimonialsSection from '../components/home/TestimonialsSection'
import CTASection from '../components/home/CTASection'
import { eventService } from '../features/events/eventService'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

export default function Home() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ name: '', venue: '', category: '' })

  const fetchEvents = async (activeFilters = filters) => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (activeFilters.name) params.name = activeFilters.name
      if (activeFilters.venue) params.venue = activeFilters.venue
      if (activeFilters.category) params.category = activeFilters.category
      const hasFilter = Object.keys(params).length > 0
      const data = hasFilter ? await eventService.search(params) : await eventService.list({ limit: 100 })
      setEvents(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load events')
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents({ name: '', venue: '', category: '' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }))
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchEvents(filters)
  }

  const handleClear = () => {
    const cleared = { name: '', venue: '', category: '' }
    setFilters(cleared)
    fetchEvents(cleared)
  }

  const handleCategorySelect = (category) => {
    const next = { ...filters, category }
    setFilters(next)
    fetchEvents(next)
  }

  const metrics = [
    { label: 'Event Categories', value: CATEGORIES.length },
    { label: 'Events Available', value: events.length },
  ]

  return (
    <PageLayout>
      <HeroSection>
        <EventSearch
          filters={filters}
          onChange={handleFilterChange}
          onSubmit={handleSearch}
          onClear={handleClear}
          loading={loading}
        />
      </HeroSection>
      <CategorySection events={events} onCategorySelect={handleCategorySelect} />
      <FeaturedEvents events={events} loading={loading} error={error} />
      <WhyChooseUs />
      <HowItWorks />
      <UpcomingEvents events={events} loading={loading} error={error} />
      <StatisticsSection metrics={metrics} />
      <TestimonialsSection />
      <CTASection />
    </PageLayout>
  )
}
