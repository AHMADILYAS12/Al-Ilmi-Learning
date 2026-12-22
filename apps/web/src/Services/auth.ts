import { request, type AuthResponse, type Session } from './client'

export function login(identifier: string, password: string) {
  return request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ identifier, password }) })
}

export function loginWithGoogle(credential: string) {
  return request<AuthResponse>('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) })
}

export function register(name: string, email: string, username: string, password: string) {
  return request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, username, password }) })
}

export function me() {
  return request<Session>('/auth/me')
}

export function csrf() {
  return request<{ csrfToken: string }>('/auth/csrf')
}

export function changePassword(currentPassword: string, nextPassword: string) {
  return request<{ ok: boolean }>('/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, nextPassword }) })
}

export function logout() {
  return request<{ ok: boolean }>('/auth/logout', { method: 'POST' })
}
