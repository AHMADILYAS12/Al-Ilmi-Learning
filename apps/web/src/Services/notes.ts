import { request } from './client'

export function addNote(payload: { learnerId: string; text: string }) {
  return request('/notes', { method: 'POST', body: JSON.stringify(payload) })
}
