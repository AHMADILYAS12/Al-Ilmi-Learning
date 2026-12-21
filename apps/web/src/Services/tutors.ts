import { request } from './client'

export function addTutor(tutor: { name: string; email: string; password: string }) {
  return request('/tutors', { method: 'POST', body: JSON.stringify(tutor) })
}
