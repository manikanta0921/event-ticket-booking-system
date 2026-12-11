import api from '../../services/api'

export const bookingService = {
  async book(eventId, tickets) {
    const { data } = await api.post(`/api/events/${eventId}/book`, { tickets })
    return data
  },
  async myBookings(params = {}) {
    const { data } = await api.get('/api/bookings/me', { params })
    return data
  },
  async cancel(bookingId) {
    const { data } = await api.post(`/api/bookings/${bookingId}/cancel`)
    return data
  },
}