import { request } from './client'

export function addInvoice(invoice: { learnerId: string; period: string; amount: number; billingType: import('../lib/PortalData').BillingType; dueDate?: string }) {
  return request('/invoices', { method: 'POST', body: JSON.stringify(invoice) })
}

export function toggleInvoice(id: string) {
  return request(`/invoices/${id}/toggle`, { method: 'PATCH' })
}

export function confirmPayment(id: string, paymentMethod: import('../lib/PortalData').PaymentMethod) {
  return request(`/invoices/${id}/confirm-payment`, { method: 'POST', body: JSON.stringify({ paymentMethod }) })
}
