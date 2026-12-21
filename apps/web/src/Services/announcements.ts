import { request } from './client'

export function addAnnouncement(announcement: { title: string; message: string; audience: 'all' | 'admin' | 'tutor' | 'siswa' }) {
  return request('/announcements', { method: 'POST', body: JSON.stringify(announcement) })
}
