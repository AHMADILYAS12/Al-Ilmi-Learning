import { request } from './client'

export function addTutor(tutor: { name: string; email: string; username: string; password: string }) {
  return request('/tutors', { method: 'POST', body: JSON.stringify(tutor) })
}

export function deleteTutor(id: string) {
  return request(`/tutors/${id}`, { method: 'DELETE' })
}