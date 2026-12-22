import { useCallback, useEffect, useState } from 'react'
import { auditApi, type AuditLog, type AuditSummary } from '../../Services'
import AdminPage, { AdminStat } from './AdminPage'

const PAGE_SIZE = 25
const EMPTY_SUMMARY: AuditSummary = { total: 0, gagal: 0, loginGagal: 0, aktivitasAdmin: 0, terakhir24Jam: 0 }

function formatTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

function roleLabel(role: string | null) {
  if (role === 'admin') return 'Admin'
  if (role === 'tutor') return 'Tutor'
  if (role === 'siswa') return 'Siswa / orang tua'
  return role ?? 'Tidak diketahui'
}

export default function AuditLogPage() {
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [offset, setOffset] = useState(0)
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [total, setTotal] = useState(0)
  const [summary, setSummary] = useState<AuditSummary>(EMPTY_SUMMARY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [page, ringkasan] = await Promise.all([
        auditApi.getAuditLogs({ role, status, limit: PAGE_SIZE, offset }),
        auditApi.getAuditSummary(),
      ])
      setError('')
      setLogs(page.logs)
      setTotal(page.total)
      setSummary(ringkasan)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Log aktivitas tidak dapat dimuat.')
    } finally {
      setLoading(false)
    }
  }, [role, status, offset])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <AdminPage title="Log Aktivitas" description="Jejak login, perubahan data, dan aktivitas administrator. Password dan token tidak dicatat.">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminStat label="Total aktivitas" value={summary.total} detail="Seluruh entri yang tercatat" />
          <AdminStat label="Login gagal" value={summary.loginGagal} detail="Percobaan masuk yang ditolak" />
          <AdminStat label="Aktivitas admin" value={summary.aktivitasAdmin} detail="Aksi yang dilakukan administrator" />
          <AdminStat label="24 jam terakhir" value={summary.terakhir24Jam} detail={`Termasuk ${summary.gagal} aktivitas gagal`} />
        </div>

        <section className="p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2>Riwayat aktivitas</h2>
              <p className="mt-1 text-sm text-slate-600">Menampilkan waktu, identitas pengguna, aksi, dan hasilnya.</p>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-xs font-semibold text-slate-600">Peran
                <select value={role} onChange={(event) => { setLoading(true); setRole(event.currentTarget.value); setOffset(0) }} className="mt-1 block rounded-lg border border-amber-900/30 bg-[#fffdf5] px-3 py-2 text-sm font-medium text-slate-800">
                  <option value="">Semua peran</option>
                  <option value="admin">Admin</option>
                  <option value="tutor">Tutor</option>
                  <option value="siswa">Siswa / orang tua</option>
                  <option value="Pengunjung">Pengunjung</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Status
                <select value={status} onChange={(event) => { setLoading(true); setStatus(event.currentTarget.value); setOffset(0) }} className="mt-1 block rounded-lg border border-amber-900/30 bg-[#fffdf5] px-3 py-2 text-sm font-medium text-slate-800">
                  <option value="">Semua status</option>
                  <option value="Berhasil">Berhasil</option>
                  <option value="Gagal">Gagal</option>
                </select>
              </label>
              <button type="button" onClick={() => { setLoading(true); void load() }} className="rounded-lg border border-emerald-900/30 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-100">Muat ulang</button>
            </div>
          </div>

        {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">{error}</p>}
        {loading && <p className="mt-4 text-sm text-slate-600">Memuat log aktivitas…</p>}

        {!loading && !error && (
          <>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-amber-900/20 text-xs uppercase tracking-wide text-slate-500">
                    <th className="py-3 pr-4 font-semibold">Waktu</th>
                    <th className="py-3 pr-4 font-semibold">Identitas pengguna</th>
                    <th className="py-3 pr-4 font-semibold">Aksi</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 font-semibold">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/10">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 pr-4 whitespace-nowrap text-slate-600">{formatTime(log.occurredAt)}</td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-slate-800">{log.actorName || log.actorEmail || 'Pengunjung'}</p>
                        <p className="text-xs text-slate-500">{roleLabel(log.actorRole)}{log.actorEmail && log.actorName ? ` • ${log.actorEmail}` : ''}</p>
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-800">{log.action}</td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${log.status === 'Berhasil' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-slate-600">{log.detail ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {logs.length === 0 && <p className="py-6 text-center text-sm text-slate-600">Belum ada entri log untuk filter ini.</p>}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
              <span>Menampilkan {total === 0 ? 0 : offset + 1}–{Math.min(offset + PAGE_SIZE, total)} dari {total} entri</span>
              <div className="flex gap-2">
                <button type="button" disabled={offset === 0} onClick={() => { setLoading(true); setOffset((prev) => Math.max(prev - PAGE_SIZE, 0)) }} className="rounded-lg border border-amber-900/30 px-3 py-1.5 font-semibold disabled:opacity-40">Sebelumnya</button>
                <button type="button" disabled={offset + PAGE_SIZE >= total} onClick={() => { setLoading(true); setOffset((prev) => prev + PAGE_SIZE) }} className="rounded-lg border border-amber-900/30 px-3 py-1.5 font-semibold disabled:opacity-40">Berikutnya</button>
              </div>
            </div>
          </>
        )}
        </section>
      </div>
    </AdminPage>
  )
}
