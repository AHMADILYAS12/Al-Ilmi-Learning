import { authApi, clearAuth, getToken, setAuth, setCsrfToken } from '../Services'

export type Role = 'admin' | 'tutor' | 'siswa'

export type Session = {
  id?: string
  name: string
  email: string
  username: string
  role: Role
}

const SESSION_KEY = 'alilmi-session'

export const homePaths: Record<Role, string> = {
  admin: '/admin',
  tutor: '/tutor',
  siswa: '/siswa',
}

export const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  tutor: 'Tutor',
  siswa: 'Siswa / Orang tua',
}

function isRole(value: unknown): value is Role {
  return value === 'admin' || value === 'tutor' || value === 'siswa'
}

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<Session>
    if (typeof data.name === 'string' && typeof data.email === 'string' && typeof data.username === 'string' && isRole(data.role)) {
      return { id: typeof data.id === 'string' ? data.id : undefined, name: data.name, email: data.email, username: data.username, role: data.role }
    }
  } catch {
    // data rusak, anggap belum login
  }
  localStorage.removeItem(SESSION_KEY)
  return null
}

export function hasAuthToken() {
  return Boolean(getToken())
}

function saveSession(result: { token: string; csrfToken: string; user: Session }) {
  const session: Session = { id: result.user.id, name: result.user.name, email: result.user.email, username: result.user.username, role: result.user.role }
  setAuth({ token: result.token, csrfToken: result.csrfToken, user: session })
  return session
}

type LoginResult = { ok: true; session: Session } | { ok: false; error: string }

export async function login(identifier: string, password: string): Promise<LoginResult> {
  try {
    return { ok: true, session: saveSession(await authApi.login(identifier, password)) }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Email, username, atau kata sandi salah.' }
  }
}

export async function loginWithGoogle(credential: string): Promise<RegisterResult> {
  try {
    return { ok: true, session: saveSession(await authApi.loginWithGoogle(credential)) }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Login Google gagal.' }
  }
}

type RegisterResult = { ok: true; session: Session } | { ok: false; error: string }

export async function registerStudent(name: string, email: string, username: string, password: string): Promise<RegisterResult> {
  try {
    const result = await authApi.register(name, email, username, password)
    const session: Session = { id: result.user.id, name: result.user.name, email: result.user.email, username: result.user.username, role: result.user.role }
    setAuth({ token: result.token, csrfToken: result.csrfToken, user: session })
    return { ok: true, session }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Pendaftaran gagal.' }
  }
}

export async function logout() {
  try {
    await authApi.logout()
  } catch {
    clearAuth()
  }
  clearAuth()
  window.location.assign('/logout')
}

export async function refreshSession(): Promise<Session | null> {
  try {
    const me = await authApi.me()
    const session: Session = { id: (me as Session & { id?: string }).id, name: me.name, email: me.email, username: me.username, role: me.role }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    const { csrfToken } = await authApi.csrf()
    setCsrfToken(csrfToken)
    return session
  } catch {
    clearAuth()
    return null
  }
}

