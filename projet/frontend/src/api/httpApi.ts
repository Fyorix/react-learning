// Implémentation de `Api` par appels HTTP au backend Spring Boot.
import { session } from '../auth/session'
import { refreshSession, request } from './http'
import type { Api, Page, TokenResponse, TripDto, UserDto } from './types'

export const httpApi: Api = {
  async login(email, password) {
    const tokens = await request<TokenResponse>('/api/auth/login', { method: 'POST', body: { email, password }, authenticated: false })
    session.setTokens(tokens)
    return tokens
  },
  refreshSession,
  me: () => request<UserDto>('/api/auth/me'),
  logout: () => session.clear(),
  demoAccounts: () => [],

  createTrip: (req) => request<TripDto>('/api/carpool/trips', { method: 'POST', body: req }),
  searchTrips: (from, to, date, page, size) =>
    request<Page<TripDto>>('/api/carpool/trips', { query: { from: from.trim(), to: to.trim(), date, page, size } }),
  getTrip: (id) => request<TripDto>(`/api/carpool/trips/${id}`),
  updateTrip: (id, req) => request<TripDto>(`/api/carpool/trips/${id}`, { method: 'PUT', body: req }),
  cancelTrip: (id) => request<TripDto>(`/api/carpool/trips/${id}/cancel`, { method: 'POST' }),
  book: (id) => request<TripDto>(`/api/carpool/trips/${id}/bookings`, { method: 'POST' }),
  cancelBooking: (id) => request<TripDto>(`/api/carpool/trips/${id}/bookings/me`, { method: 'DELETE' }),
  myTrips: (role) => request<TripDto[]>('/api/carpool/me/trips', { query: { role } }),
  adminTrips: (month) => request<TripDto[]>('/api/carpool/admin/trips', { query: { month } }),

  listUsers: (search, page, size) => request<Page<UserDto>>('/api/users', { query: { search: search.trim(), page, size } }),
  getUser: (id) => request<UserDto>(`/api/users/${id}`),
  createUser: (req) => request<UserDto>('/api/users', { method: 'POST', body: req }),
  updateUser: (id, req) => request<UserDto>(`/api/users/${id}`, { method: 'PUT', body: req }),
  deleteUser: (id) => request<void>(`/api/users/${id}`, { method: 'DELETE' }),
}
