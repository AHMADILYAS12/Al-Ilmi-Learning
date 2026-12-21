import { request } from './client'

export function addExpense(expense: { description: string; date: string; amount: number }) {
  return request('/expenses', { method: 'POST', body: JSON.stringify(expense) })
}
