import { useEffect, useState } from 'react'
import { api } from '../Services'
import { roleLabels, type Role } from '../lib/Auth'
import { emptyPortalData, type PortalData } from '../lib/PortalData'

export default function BackupDataPanel({ role }: { role: Role }) {
  const [data, setData] = useState<PortalData>(emptyPortalData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    api.portal()
      .then((portal) => {
        if (active) setData({ ...emptyPortalData, ...portal })
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Data cadangan tidak dapat dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function retry() {
    setLoading(true)
    setError('')
    setMessage('')
    api.portal()
      .then((portal) => setData({ ...emptyPortalData, ...portal }))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Data cadangan tidak dapat dimuat.'))
      .finally(() => setLoading(false))
  }

  const sections = [
    { label: 'Siswa', value: data.learners.length },
    { label: 'Jadwal', value: data.lessons.length },
    { label: 'Absensi', value: data.attendance.length },
    { label: 'Catatan', value: data.notes.length },
    { label: 'Nilai', value: data.grades?.length ?? 0 },
    { label: 'Tagihan', value: data.invoices.length },
    { label: 'Pengeluaran', value: data.expenses.length },
    { label: 'Pengumuman', value: data.announcements?.length ?? 0 },
  ]
  const hasData = sections.some((section) => section.value > 0)

  function download() {
    const payload = {
      aplikasi: 'Al-Ilmi Learning',
      peran: roleLabels[role],
      diunduhPada: new Date().toISOString(),
      data,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `al-ilmi-backup-${role}-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
    setMessage('Cadangan data berhasil diunduh.')
  }

  return (
    <section className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-amber-900/10 pb-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800">Cadangan</p>
          <h2 className="mt-2 text-lg font-semibold text-slate-900">Cadangkan data</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">Unduh salinan data yang dapat diakses oleh peran {roleLabels[role]} dalam format JSON.</p>
        </div>
        <button
          type="button"
          onClick={download}
          disabled={loading || Boolean(error) || !hasData}
          className="cursor-pointer rounded-lg border border-emerald-900/30 bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Unduh cadangan
        </button>
      </div>

      {loading && <p role="status" className="mt-5 text-sm text-slate-600">Menyiapkan data cadangan...</p>}

      {error && (
        <div role="alert" className="mt-5 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          <p>{error}</p>
          <button type="button" onClick={retry} className="mt-3 cursor-pointer rounded-lg border border-rose-400 bg-white px-3 py-2 text-sm font-semibold transition hover:bg-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && !hasData && (
        <p className="mt-5 rounded-lg border border-amber-900/20 bg-[#fffdf5] px-4 py-3 text-sm text-slate-700">
          Belum ada data untuk peran ini. Cadangan dapat diunduh setelah data tersedia.
        </p>
      )}

      {!loading && !error && hasData && (
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((section) => (
            <div key={section.label} className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-2.5 sm:p-4">
              <dt className="text-[11px] leading-tight text-slate-600 sm:text-sm">{section.label}</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-slate-900 sm:mt-2 sm:text-2xl">{section.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {message && <p role="status" className="mt-4 text-sm text-emerald-900">{message}</p>}
    </section>
  )
}
