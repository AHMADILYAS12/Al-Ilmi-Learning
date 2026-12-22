import { request } from './client'

export type AuditLog = {
  id: string
  actorId: string | null
  actorName: string | null
  actorEmail: string | null
  actorRole: string | null
  action: string
  targetType: string | null
  targetId: string | null
  status: 'Berhasil' | 'Gagal'
  detail: string | null
  occurredAt: string
}

export type AuditSummary = {
  total: number
  gagal: number
  loginGagal: number
  aktivitasAdmin: number
  terakhir24Jam: number
}

export function getAuditLogs(params: { role?: string; status?: string; limit?: number; offset?: number } = {}) {
  const query = new URLSearchParams()
  if (params.role) query.set('role', params.role)
  if (params.status) query.set('status', params.status)
  if (params.limit) query.set('limit', String(params.limit))
  if (params.offset) query.set('offset', String(params.offset))
  const suffix = query.toString() ? `?${query.toString()}` : ''
  return request<{ logs: AuditLog[]; total: number }>(`/audit-logs${suffix}`)
}

export function getAuditSummary() {
  return request<AuditSummary>('/audit-logs/summary')
}
