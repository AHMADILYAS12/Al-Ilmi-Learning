const API_URL = import.meta.env?.VITE_API_URL ?? '/api'

export type Session = { name: string; email: string; username: string; role: 'admin' | 'tutor' | 'siswa' }
export type AuthResponse = { token: string; csrfToken: string; user: Session & { id?: string } }

const TOKEN_KEY = 'alilmi-token'
const CSRF_KEY = 'alilmi-csrf'
const SESSION_KEY = 'alilmi-session'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getCsrfToken() {
  return localStorage.getItem(CSRF_KEY)
}

export function setAuth(auth: AuthResponse) {
  localStorage.setItem(TOKEN_KEY, auth.token)
  localStorage.setItem(CSRF_KEY, auth.csrfToken)
  localStorage.setItem(SESSION_KEY, JSON.stringify(auth.user))
}

export function setCsrfToken(csrfToken: string) {
  localStorage.setItem(CSRF_KEY, csrfToken)
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(CSRF_KEY)
  localStorage.removeItem(SESSION_KEY)
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken()
  const csrfToken = getCsrfToken()
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      ...init?.headers,
    },
  })

  if (response.status === 204) return undefined as T
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error((body as { message?: string }).message ?? 'Tidak dapat terhubung ke server.')
  return body as T
}
