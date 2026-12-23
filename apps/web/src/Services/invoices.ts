import { request } from './client'

export function addInvoice(invoice: { learnerId: string; period: string; amount: number; billingType: import('../lib/PortalData').BillingType; dueDate?: string; recurring?: boolean }) {
  return request('/invoices', { method: 'POST', body: JSON.stringify(invoice) })
}

export function addInvoicesBulk(invoice: { scope: 'all'; period: string; amount: number; billingType: import('../lib/PortalData').BillingType; dueDate?: string; recurring?: boolean }) {
  return request<{ created: number; skipped: number; skippedCustom?: number; totalStudents: number; recurring?: boolean }>('/invoices/bulk', { method: 'POST', body: JSON.stringify(invoice) })
}

export function getRecurringInvoices() {
  return request<Array<{ id: string; scope: 'all' | 'student'; studentId?: string | null; studentName?: string | null; billingType: import('../lib/PortalData').BillingType; amount: number; anchorDate: string; nextDueDate: string; active: boolean }>>('/invoices/recurring')
}

export function toggleRecurringInvoice(id: string, active: boolean) {
  return request(`/invoices/recurring/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) })
}

export function runRecurringInvoices() {
  return request<{ created: number }>('/invoices/recurring/run', { method: 'POST' })
}

export function updateInvoice(id: string, invoice: { learnerId: string; period: string; amount: number; billingType: import('../lib/PortalData').BillingType; dueDate?: string }) {
  return request(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(invoice) })
}

export function deleteInvoice(id: string) {
  return request(`/invoices/${id}`, { method: 'DELETE' })
}

export function toggleInvoice(id: string) {
  return request(`/invoices/${id}/toggle`, { method: 'PATCH' })
}

export function confirmPayment(id: string, paymentMethod: import('../lib/PortalData').PaymentMethod, paymentProof?: string) {
  return request(`/invoices/${id}/confirm-payment`, { method: 'POST', body: JSON.stringify({ paymentMethod, paymentProof }) })
}
