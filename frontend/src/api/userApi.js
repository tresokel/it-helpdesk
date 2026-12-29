import api from './client'

export const getUsers = () =>
  api.get('/users').then((r) => r.data)

export const updateUser = (id, payload) =>
  api.patch(`/users/${id}`, payload).then((r) => r.data)