import { request } from './client'
import type { Lesson } from '../lib/PortalData'

export type LessonInput = { day: string; time: string; level: string; subject: string; tutorId: string }

export function addLesson(lesson: LessonInput) {
  return request<Lesson>('/lessons', { method: 'POST', body: JSON.stringify(lesson) })
}

export function updateLesson(id: string, lesson: LessonInput) {
  return request<Lesson>(`/lessons/${id}`, { method: 'PUT', body: JSON.stringify(lesson) })
}

export function deleteLesson(id: string) {
  return request<void>(`/lessons/${id}`, { method: 'DELETE' })
}
