import { request } from './client'

export function addLesson(lesson: { day: string; time: string; level: string; subject: string; tutor: string }) {
  return request('/lessons', { method: 'POST', body: JSON.stringify(lesson) })
}

export function deleteLesson(id: string) {
  return request(`/lessons/${id}`, { method: 'DELETE' })
}
