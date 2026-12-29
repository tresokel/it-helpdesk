import api from './client'

export function getApiError(err, fallback = 'Terjadi kesalahan. Coba lagi.') {
  const data = err?.response?.data
  if (data?.message) return data.message
  if (data?.errors) {
    const firstKey = Object.keys(data.errors)[0]
    if (firstKey && data.errors[firstKey]?.length) {
      return data.errors[firstKey][0]
    }
  }
  return fallback
}

export const getDashboardSummary = () => api.get('/dashboard/summary').then((r) => r.data)

export const getCategories = (lang = 'id') =>
  api.get('/master-data/categories', { params: { lang } }).then((r) => r.data)

export const getDepartments = (lang = 'id') =>
  api.get('/master-data/departments', { params: { lang } }).then((r) => r.data)

export const getTickets = (params) =>
  api.get('/tickets', { params }).then((r) => r.data)

export const getTicketById = (id) =>
  api.get(`/tickets/${id}`).then((r) => r.data)

export const createTicket = (payload) =>
  api.post('/tickets', payload).then((r) => r.data)

export const assignTicket = (id, assignedToId) =>
  api.patch(`/tickets/${id}/assign`, { assignedToId }).then((r) => r.data)

export const updateTicketStatus = (id, payload) =>
  api.patch(`/tickets/${id}/status`, payload).then((r) => r.data)

export const addComment = (id, payload) =>
  api.post(`/tickets/${id}/comments`, payload).then((r) => r.data)

export const getAgents = () =>
  api.get('/users/agents').then((r) => r.data)