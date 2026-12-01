export type Role = 'admin' | 'tutor' | 'siswa'

export type Session = {
  name: string
  email: string
  role: Role
}

type StoredUser = Session & { password: string }

const SESSION_KEY = 'alilmi-session'
const USERS_KEY = 'alilmi-users'

// DEMO SAJA: akun dan kata sandi disimpan di browser.
// Untuk produksi, ganti seluruh file ini dengan backend (Supabase, Firebase, dsb.).
const demoUsers: StoredUser[] = [
  { name: 'Admin Al-Ilmi', email: 'admin@alilmi.test', password: 'admin123', role: 'admin' },
  { name: 'Tutor Demo', email: 'tutor@alilmi.test', password: 'tutor123', role: 'tutor' },
  { name: 'Nadia Putri', email: 'nadia@example.test', password: 'siswa123', role: 'siswa' },
]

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

function readRegisteredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? (JSON.parse(raw) as StoredUser[]) : []
  } catch {
    return []
  }
}

function allUsers(): StoredUser[] {
  return [...demoUsers, ...readRegisteredUsers()]
}

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<Session>
    if (typeof data.name === 'string' && typeof data.email === 'string' && isRole(data.role)) {
      return { name: data.name, email: data.email, role: data.role }
    }
  } catch {
    // data rusak, anggap belum login
  }
  localStorage.removeItem(SESSION_KEY)
  return null
}

function saveSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
  window.location.assign('/login')
}

export function login(email: string, password: string): Session | null {
  const normalized = email.trim().toLowerCase()
  const user = allUsers().find((u) => u.email.toLowerCase() === normalized && u.password === password)
  if (!user) return null
  const session: Session = { name: user.name, email: user.email, role: user.role }
  saveSession(session)
  return session
}

type RegisterResult = { ok: true; session: Session } | { ok: false; error: string }

// Pendaftaran publik selalu menjadi siswa/orang tua.
// Akun tutor dan admin dibuat oleh admin, bukan lewat halaman daftar.
export function registerStudent(name: string, email: string, password: string): RegisterResult {
  const normalized = email.trim().toLowerCase()
  if (allUsers().some((u) => u.email.toLowerCase() === normalized)) {
    return { ok: false, error: 'Email ini sudah terdaftar.' }
  }
  const user: StoredUser = { name: name.trim(), email: normalized, password, role: 'siswa' }
  localStorage.setItem(USERS_KEY, JSON.stringify([...readRegisteredUsers(), user]))
  const session: Session = { name: user.name, email: user.email, role: user.role }
  saveSession(session)
  return { ok: true, session }
}

type AccountResult = { ok: true } | { ok: false; error: string }

export function getTutorAccounts(): Session[] {
  return allUsers()
    .filter((user) => user.role === 'tutor')
    .map(({ name, email, role }) => ({ name, email, role }))
}

export function createTutorAccount(name: string, email: string, password: string): AccountResult {
  if (getSession()?.role !== 'admin') {
    return { ok: false, error: 'Hanya admin yang dapat membuat akun tutor.' }
  }

  const normalized = email.trim().toLowerCase()
  if (allUsers().some((user) => user.email.toLowerCase() === normalized)) {
    return { ok: false, error: 'Email ini sudah digunakan.' }
  }
  if (!name.trim() || !normalized || password.length < 8) {
    return { ok: false, error: 'Lengkapi nama, email, dan kata sandi minimal 8 karakter.' }
  }

  const account: StoredUser = { name: name.trim(), email: normalized, password, role: 'tutor' }
  localStorage.setItem(USERS_KEY, JSON.stringify([...readRegisteredUsers(), account]))
  return { ok: true }
}
