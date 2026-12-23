import { request } from './client'

export function addExpense(expense: { description: string; date: string; amount: number }) {
  return request('/expenses', { method: 'POST', body: JSON.stringify(expense) })
}

export function updateExpense(id: string, expense: { description: string; date: string; amount: number }) {
  return request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(expense) })
}

export function deleteExpense(id: string) {
  return request(`/expenses/${id}`, { method: 'DELETE' })
}
