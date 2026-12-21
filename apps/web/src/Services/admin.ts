import { request } from './client'

export function resetDemoData() {
  return request<{ ok: boolean }>('/admin/reset-demo', { method: 'POST' })
}
