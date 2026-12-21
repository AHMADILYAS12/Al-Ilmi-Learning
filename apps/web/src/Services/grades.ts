import { request } from './client'

export function addGrade(payload: { learnerId: string; lessonId: string; assessment: string; score: number; date: string }) {
  return request('/grades', { method: 'POST', body: JSON.stringify(payload) })
}
