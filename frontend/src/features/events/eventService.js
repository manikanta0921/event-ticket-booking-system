import api from '../../services/api'

export const eventService = {
  async list(params = {}) {
    const { data } = await api.get('/api/events', { params })
    return data
  },
  async search(params = {}) {
    const { data } = await api.get('/api/events/search', { params })
    return data
  },
  async get(id) {
    const { data } = await api.get(`/api/events/${id}`) // not defined? check
    return data
  },
  async create(payload) {
    const { data } = await api.post('/api/events', payload)
    return data
  },
  async update(id, payload) {
    const { data } = await api.put(`/api/events/${id}`, payload)
    return data
  },
  async remove(id) {
    await api.delete(`/api/events/${id}`)
  },
  async addSeats(id, seats) {
    const { data } = await api.post(`/api/events/${id}/add-seats`, { seats })
    return data
  },
}