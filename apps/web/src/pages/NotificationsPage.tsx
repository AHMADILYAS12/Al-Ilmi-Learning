import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getSession, type Role } from '../lib/Auth'
import type { Announcement, PortalData } from '../lib/PortalData'
import { buildNotices, dateLabel } from '../lib/Notifications'
import AdminPage from './Admin/AdminPage'
import { useAdminData } from './Admin/AdminDataContext'
import { useTutorData } from './Tutor/TutorDataContext'
import { useStudentData } from './Siswa/StudentDataContext'

function AnnouncementForm({ onPublish }: { onPublish: (announcement: Pick<Announcement, 'title' | 'message' | 'audience'>) => Promise<boolean> }) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (await onPublish({
      title: String(values.get('title') ?? ''),
      message: String(values.get('message') ?? ''),
      audience: String(values.get('audience') ?? 'all') as Announcement['audience'],
    })) form.reset()
  }

  return (
    <form onSubmit={submit} className="p-5 sm:p-6">
      <h2>Buat pengumuman</h2>
      <p className="mt-1 text-sm text-slate-600">Pengumuman masuk ke pusat notifikasi akun yang dipilih.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Judul
          <input name="title" required maxLength={100} className="mt-1 w-full rounded border border-amber-900/40 px-3 py-2.5" />
        </label>
        <label className="text-sm font-medium">
          Penerima
          <select name="audience" className="mt-1 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5">
            <option value="all">Semua role</option>
            <option value="siswa">Siswa</option>
            <option value="tutor">Tutor</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Isi pengumuman
          <textarea name="message" required rows={3} maxLength={600} className="mt-1 w-full rounded border border-amber-900/40 px-3 py-2.5" />
        </label>
      </div>
      <button type="submit" className="mt-4 rounded-lg px-4 py-2.5 text-sm font-semibold">Kirim pengumuman</button>
    </form>
  )
}

function NotificationList({ role, data, email, tutorName }: { role: Role; data: PortalData; email: string; tutorName?: string }) {
  const notices = buildNotices(role, data, email, tutorName)
  const storageKey = `alilmi-read-notices-${email.toLowerCase()}`
  const [readIds, setReadIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as string[] } catch { return [] }
  })

  function markRead(id: string) {
    const next = [...new Set([...readIds, id])]
    setReadIds(next)
    localStorage.setItem(storageKey, JSON.stringify(next))
  }

  return (
    <section className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2>Semua notifikasi</h2>
          <p className="mt-1 text-sm text-slate-600">Pengingat dan pembaruan akun ada di sini. Pilih notifikasi untuk membuka bagian terkait.</p>
        </div>
        <span className="shrink-0 rounded-full border border-amber-900/25 bg-[#fffdf5] px-3 py-1 text-sm">
          {notices.filter((notice) => !readIds.includes(notice.id)).length} belum dibaca
        </span>
      </div>
      <div className="mt-4 divide-y divide-amber-900/10">
        {notices.map((notice) => {
          const read = readIds.includes(notice.id)
          return (
            <Link key={notice.id} id={`notification-${notice.id}`} to={notice.href} onClick={() => markRead(notice.id)} className={`flex gap-3 py-4 transition hover:bg-amber-50/70 ${read ? 'opacity-70' : ''}`}>
              <span aria-hidden="true" className={`mt-1.5 size-2.5 shrink-0 rounded-full ${read ? 'bg-slate-300' : 'bg-emerald-700'}`} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-amber-900/20 bg-[#fffdf5] px-2.5 py-0.5 text-[11px] font-semibold text-amber-950">{notice.category}</span>
                  <span className="text-xs text-slate-500">{dateLabel(notice.date)}</span>
                </span>
                <span className="mt-1 block font-semibold text-slate-900">{notice.title}</span>
                <span className="mt-1 block whitespace-pre-wrap text-sm leading-6 text-slate-700">{notice.message}</span>
              </span>
            </Link>
          )
        })}
        {notices.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada notifikasi untuk akun ini.</p>}
      </div>
    </section>
  )
}

export function AdminNotificationsPage() {
  const { data, addAnnouncement } = useAdminData()
  const session = getSession()
  return (
    <AdminPage title="Notifikasi" description="Pantau tagihan yang perlu diperiksa, jadwal, dan pengumuman.">
      <div className="space-y-6">
        <AnnouncementForm onPublish={addAnnouncement} />
        <NotificationList role="admin" data={data} email={session?.email ?? ''} />
      </div>
    </AdminPage>
  )
}

export function TutorNotificationsPage() {
  const { data } = useTutorData()
  const session = getSession()
  return (
    <div className="mt-6">
      <NotificationList role="tutor" data={data} email={session?.email ?? ''} tutorName={session?.name} />
    </div>
  )
}

export function StudentNotificationsPage() {
  const { data, learner } = useStudentData()
  return (
    <div className="mt-6">
      <NotificationList role="siswa" data={data} email={learner?.email ?? ''} />
    </div>
  )
}
