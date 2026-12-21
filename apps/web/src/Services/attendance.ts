import { request } from './client'

export function saveAttendance(payload: { lessonId: string; date: string; records: { learnerId: string; status: 'Hadir' | 'Tidak hadir' }[] }) {
  return request('/attendance', { method: 'POST', body: JSON.stringify(payload) })
}
