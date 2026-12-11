import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { eventService } from '../features/events/eventService'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import SuccessMessage from '../components/common/SuccessMessage'
import PageLayout from '../components/layout/PageLayout'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

export default function AdminCreateEvent() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    event_code: '',
    name: '',
    venue: '',
    category: 'concert',
    event_datetime: '',
    ticket_price: '',
    available_seats: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')

  const validate = () => {
    const e = {}
    if (!form.event_code) e.event_code = 'Required'
    if (!form.name) e.name = 'Required'
    if (!form.venue) e.venue = 'Required'
    if (!form.event_datetime) e.event_datetime = 'Required'
    if (form.ticket_price === '' || Number(form.ticket_price) < 0) e.ticket_price = 'Invalid price'
    if (form.available_seats === '' || Number(form.available_seats) < 0) e.available_seats = 'Invalid seats'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (field) => (ev) => {
    setForm((prev) => ({ ...prev, [field]: ev.target.value }))
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    setApiError('')
    setSuccess('')
    if (!validate()) return
    setLoading(true)
    try {
      const payload = {
        event_code: form.event_code,
        name: form.name,
        venue: form.venue,
        category: form.category,
        event_datetime: new Date(form.event_datetime).toISOString(),
        ticket_price: Number(form.ticket_price),
        available_seats: Number(form.available_seats),
      }
      await eventService.create(payload)
      setSuccess('Event created successfully')
      setTimeout(() => navigate('/'), 1200)
    } catch (err) {
      setApiError(err?.response?.data?.detail || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageLayout>
      <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-semibold">Create Event</h1>
        <ErrorMessage message={apiError} />
        <SuccessMessage message={success} />
        <form onSubmit={handleSubmit}>
          <Input label="Event Code" value={form.event_code} onChange={handleChange('event_code')} error={errors.event_code} />
          <Input label="Name" value={form.name} onChange={handleChange('name')} error={errors.name} />
          <Input label="Venue" value={form.venue} onChange={handleChange('venue')} error={errors.venue} />
          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
            <select value={form.category} onChange={handleChange('category')} className="w-full rounded-md border px-3 py-2 text-sm">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input label="Date & Time" type="datetime-local" value={form.event_datetime} onChange={handleChange('event_datetime')} error={errors.event_datetime} />
          <Input label="Ticket Price" type="number" min="0" step="0.01" value={form.ticket_price} onChange={handleChange('ticket_price')} error={errors.ticket_price} />
          <Input label="Available Seats" type="number" min="0" value={form.available_seats} onChange={handleChange('available_seats')} error={errors.available_seats} />
          <Button type="submit" loading={loading} className="w-full">Create Event</Button>
        </form>
      </div>
    </PageLayout>
  )
}