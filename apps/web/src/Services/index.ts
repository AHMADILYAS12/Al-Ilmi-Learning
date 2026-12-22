export * as authApi from './auth'
export * as studentsApi from './students'
export * as tutorsApi from './tutors'
export * as lessonsApi from './lessons'
export * as invoicesApi from './invoices'
export * as expensesApi from './expenses'
export * as announcementsApi from './announcements'
export * as attendanceApi from './attendance'
export * as notesApi from './notes'
export * as gradesApi from './grades'
export * as adminApi from './admin'
export * as chatApi from './chat'
export * as auditApi from './audit'
export { getToken, getCsrfToken, setAuth, setCsrfToken, clearAuth } from './client'
export type { Session, AuthResponse } from './client'
export type { AuditLog, AuditSummary } from './audit'

import { request } from './client'
import * as authModule from './auth'
import * as studentsModule from './students'
import * as tutorsModule from './tutors'
import * as lessonsModule from './lessons'
import * as invoicesModule from './invoices'
import * as expensesModule from './expenses'
import * as announcementsModule from './announcements'
import * as attendanceModule from './attendance'
import * as notesModule from './notes'
import * as gradesModule from './grades'
import * as adminModule from './admin'
import * as chatModule from './chat'
import * as auditModule from './audit'

// Objek gabungan agar kode lama yang memakai api.namaFungsi() tetap jalan.
export const api = {
  ...authModule,
  ...studentsModule,
  ...tutorsModule,
  ...lessonsModule,
  ...invoicesModule,
  ...expensesModule,
  ...announcementsModule,
  ...attendanceModule,
  ...notesModule,
  ...gradesModule,
  ...adminModule,
  ...chatModule,
  ...auditModule,
  portal: () => request<import('../lib/PortalData').PortalData>('/portal'),
  tutors: () => request<{ id: string; name: string; email: string; username: string; role: 'tutor' }[]>('/tutors'),
}