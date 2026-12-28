import { useCallback, useEffect, useState } from 'react'
import { auditApi, type AuditLog, type AuditSummary } from '../../Services'
import { AdminStat } from './AdminPage'

const PAGE_SIZE = 10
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

function statusBadge(status: string) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${status === 'Berhasil' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
      {status}
    </span>
  )
}

export default function AuditLogPanel() {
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
    <section className="p-5 sm:p-6">
      <div className="sk-app-settings-head">
        <div>
          <p className="sk-app-kicker">Keamanan</p>
          <h2>Log aktivitas</h2>
          <p>Jejak login, perubahan data, dan aktivitas administrator. Password, token, dan isi formulir sensitif tidak dicatat.</p>
        </div>
        <button type="button" onClick={() => { setLoading(true); void load() }} className="cursor-pointer rounded-lg border border-[#8c6d43]/35 bg-white/75 px-3 py-2 text-sm font-semibold text-[#063a2b] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a6a4e]">Muat ulang</button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat label="Total aktivitas" value={summary.total} detail="Seluruh entri tercatat" />
        <AdminStat label="Login gagal" value={summary.loginGagal} detail="Percobaan masuk ditolak" />
        <AdminStat label="Aktivitas admin" value={summary.aktivitasAdmin} detail="Aksi administrator" />
        <AdminStat label="24 jam terakhir" value={summary.terakhir24Jam} detail={`Termasuk ${summary.gagal} aktivitas gagal`} />
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-3">
        <label className="min-w-[180px] flex-1 text-xs font-semibold text-[#44556a] sm:flex-none">Peran
          <select value={role} onChange={(event) => { setLoading(true); setRole(event.currentTarget.value); setOffset(0) }} className="mt-1 block w-full rounded-lg border border-[#8c6d43]/35 bg-white/75 px-3 py-2 text-sm font-medium text-[#1f2f44]">
            <option value="">Semua peran</option>
            <option value="admin">Admin</option>
            <option value="tutor">Tutor</option>
            <option value="siswa">Siswa / orang tua</option>
            <option value="Pengunjung">Pengunjung</option>
          </select>
        </label>
        <label className="min-w-[180px] flex-1 text-xs font-semibold text-[#44556a] sm:flex-none">Status
          <select value={status} onChange={(event) => { setLoading(true); setStatus(event.currentTarget.value); setOffset(0) }} className="mt-1 block w-full rounded-lg border border-[#8c6d43]/35 bg-white/75 px-3 py-2 text-sm font-medium text-[#1f2f44]">
            <option value="">Semua status</option>
            <option value="Berhasil">Berhasil</option>
            <option value="Gagal">Gagal</option>
          </select>
        </label>
      </div>

      {error && (
        <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-300 bg-rose-50/80 px-3 py-2 text-sm text-[#9f1239]">
          <span>{error}</span>
          <button type="button" onClick={() => { setLoading(true); void load() }} className="cursor-pointer rounded-lg border border-rose-300 bg-white/80 px-3 py-2 text-sm font-semibold text-[#9f1239] hover:bg-white">Coba lagi</button>
        </div>
      )}
      {loading && <p role="status" className="mt-4 text-sm text-[#44556a]">Memuat log aktivitas...</p>}

      {!loading && !error && (
        <>
          <div className="mt-5 space-y-3 xl:hidden">
            {logs.map((log) => (
              <article key={log.id} className="sk-app-tile p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#1f2f44]">{log.actorName || log.actorEmail || 'Pengunjung'}</p>
                    <p className="sk-tile-sub mt-0.5">{roleLabel(log.actorRole)}{log.actorEmail && log.actorName ? ` · ${log.actorEmail}` : ''}</p>
                  </div>
                  {statusBadge(log.status)}
                </div>
                <p className="mt-2 text-sm font-medium text-[#1f2f44]">{log.action}</p>
                {log.detail && <p className="sk-tile-sub mt-1">{log.detail}</p>}
                <p className="sk-tile-label mt-2 text-xs">{formatTime(log.occurredAt)}</p>
              </article>
            ))}
            {logs.length === 0 && <p className="sk-app-tile p-6 text-center text-sm text-[#44556a]">Belum ada entri log untuk filter ini.</p>}
          </div>

          <div className="mt-5 hidden overflow-hidden rounded-xl border border-[#8c6d43]/22 xl:block">
            <table className="w-full table-fixed text-left text-sm">
              <colgroup>
                <col className="w-[19%]" /><col className="w-[22%]" /><col className="w-[17%]" /><col className="w-[11%]" /><col className="w-[31%]" />
              </colgroup>
              <thead className="bg-white/45">
                <tr className="border-b border-[#8c6d43]/20 text-xs font-semibold text-[#44556a]">
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Identitas pengguna</th>
                  <th className="px-4 py-3">Aksi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#8c6d43]/15">
                {logs.map((log) => (
                  <tr key={log.id} className="align-top">
                    <td className="px-4 py-3 text-[#44556a]">{formatTime(log.occurredAt)}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1f2f44]">{log.actorName || log.actorEmail || 'Pengunjung'}</p>
                      <p className="sk-tile-sub mt-0.5">{roleLabel(log.actorRole)}{log.actorEmail && log.actorName ? ` · ${log.actorEmail}` : ''}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#1f2f44]">{log.action}</td>
                    <td className="px-4 py-3">{statusBadge(log.status)}</td>
                    <td className="sk-tile-sub px-4 py-3">{log.detail ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {logs.length === 0 && <p className="py-8 text-center text-sm text-[#44556a]">Belum ada entri log untuk filter ini.</p>}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#44556a]">
            <span>Menampilkan {total === 0 ? 0 : offset + 1}-{Math.min(offset + PAGE_SIZE, total)} dari {total} entri</span>
            <div className="flex gap-2">
              <button type="button" disabled={offset === 0} onClick={() => { setLoading(true); setOffset((prev) => Math.max(prev - PAGE_SIZE, 0)) }} className="cursor-pointer rounded-lg border border-[#8c6d43]/35 bg-white/75 px-3 py-2 font-semibold text-[#1f2f44] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40">Sebelumnya</button>
              <button type="button" disabled={offset + PAGE_SIZE >= total} onClick={() => { setLoading(true); setOffset((prev) => prev + PAGE_SIZE) }} className="cursor-pointer rounded-lg border border-[#8c6d43]/35 bg-white/75 px-3 py-2 font-semibold text-[#1f2f44] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40">Berikutnya</button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
