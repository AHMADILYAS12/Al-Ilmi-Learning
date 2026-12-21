import { request } from './client'

export function addStudent(student: { name: string; email: string; level: string }) {
  return request('/students', { method: 'POST', body: JSON.stringify(student) })
}

export function updateStudentLevel(id: string, level: string) {
  return request(`/students/${id}`, { method: 'PATCH', body: JSON.stringify({ level }) })
}

export function deleteStudent(id: string) {
  return request(`/students/${id}`, { method: 'DELETE' })
}

export function updateMyLevel(level: string) {
  return request('/students/me', { method: 'PATCH', body: JSON.stringify({ level }) })
}
