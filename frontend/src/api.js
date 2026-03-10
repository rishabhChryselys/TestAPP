/**
 * Centralised axios instance.
 * In dev mode (Vite proxy) /api requests go to http://localhost:8000.
 * In production, React is served by FastAPI so /api hits the same origin.
 */
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',       // same domain – no CORS issues in production
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
})

// ── Items ─────────────────────────────────────
export const fetchItems  = ()               => api.get('/items/')
export const fetchItem   = (id)             => api.get(`/items/${id}`)
export const createItem  = (data)           => api.post('/items/', data)
export const updateItem  = (id, data)       => api.put(`/items/${id}`, data)
export const deleteItem  = (id)             => api.delete(`/items/${id}`)

// ── Users ─────────────────────────────────────
export const fetchUsers  = ()               => api.get('/users/')
export const createUser  = (data)           => api.post('/users/', data)
export const deleteUser  = (id)             => api.delete(`/users/${id}`)

export default api
