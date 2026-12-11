import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { eventService } from '../features/events/eventService'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import SuccessMessage from '../components/common/SuccessMessage'
import PageLayout from '../components/layout/PageLayout'
import Spinner from '../components/common/Spinner'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

export default function AdminEditEvent() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const list = await eventService.list({ limit: 1000 })
        const found = (Array.isArray(list) ? list : []).find((e) => String(e.id) === String(id))
        if (!found) throw new Error('Event not found')
        // convert datetime to local input value
        const dt = new Date(found.event_datetime)
        const local = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
        setForm({
          event_code: found.event_code,
          name: found.name,
          venue: found.venue,
          category: found.category,
          event_datetime: local,
          ticket_price: found.ticket_price,
          available_seats: found.available_seats,
        })
      } catch (err) {
        setError(err?.response?.data?.detail || err.message || 'Failed to load')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleChange = (field) => (ev) => {
    setForm((prev) => ({ ...prev, [field]: ev.target.value }))
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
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
      await eventService.update(id, payload)
      setSuccess('Event updated successfully')
    } catch (err) {
      setError(err?.response?.data?.detail || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLayout><Spinner /></PageLayout>
  if (error && !form) return <PageLayout><ErrorMessage message={error} /></PageLayout>
  if (!form) return <PageLayout><ErrorMessage message="Event not found" /></PageLayout>

  return (
    <PageLayout>
      <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-semibold">Edit Event</h1>
        <ErrorMessage message={error} />
        <SuccessMessage message={success} />
        <form onSubmit={handleSubmit}>
          <Input label="Event Code" value={form.event_code} onChange={handleChange('event_code')} />
          <Input label="Name" value={form.name} onChange={handleChange('name')} />
          <Input label="Venue" value={form.venue} onChange={handleChange('venue')} />
          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
            <select value={form.category} onChange={handleChange('category')} className="w-full rounded-md border px-3 py-2 text-sm">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input label="Date & Time" type="datetime-local" value={form.event_datetime} onChange={handleChange('event_datetime')} />
          <Input label="Ticket Price" type="number" min="0" step="0.01" value={form.ticket_price} onChange={handleChange('ticket_price')} />
          <Input label="Available Seats" type="number" min="0" value={form.available_seats} onChange={handleChange('available_seats')} />
          <Button type="submit" loading={saving} className="w-full">Save Changes</Button>
        </form>
      </div>
    </PageLayout>
  )
}