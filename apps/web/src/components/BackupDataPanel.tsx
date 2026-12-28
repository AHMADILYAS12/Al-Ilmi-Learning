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
      <div className="sk-app-settings-head">
        <div>
          <p className="sk-app-kicker">Cadangan</p>
          <h2>Cadangkan data</h2>
          <p>Unduh salinan data yang dapat diakses oleh peran {roleLabels[role]} dalam format JSON.</p>
        </div>
        <button
          type="button"
          onClick={download}
          disabled={loading || Boolean(error) || !hasData}
          className="cursor-pointer rounded-lg border border-[#0a6a4e] bg-[#0a6a4e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#08543e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08543e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Unduh cadangan
        </button>
      </div>

      {loading && <p role="status" className="mt-5 text-sm text-[#44556a]">Menyiapkan data cadangan...</p>}

      {error && (
        <div role="alert" className="mt-5 rounded-lg border border-rose-300 bg-rose-50/80 px-4 py-3 text-sm text-[#9f1239]">
          <p>{error}</p>
          <button type="button" onClick={retry} className="mt-3 cursor-pointer rounded-lg border border-rose-300 bg-white/80 px-3 py-2 text-sm font-semibold text-[#9f1239] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9f1239]">
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && !hasData && (
        <p className="sk-app-tile mt-5 px-4 py-3 text-sm text-[#44556a]">
          Belum ada data untuk peran ini. Cadangan dapat diunduh setelah data tersedia.
        </p>
      )}

      {!loading && !error && hasData && (
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {sections.map((section) => (
            <div key={section.label} className="sk-app-tile p-3 sm:p-4">
              <dt className="sk-tile-label text-xs sm:text-sm">{section.label}</dt>
              <dd className="mt-1.5 text-xl font-bold tracking-tight text-[#1f2f44] tabular-nums sm:mt-2 sm:text-2xl">{section.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {message && <p role="status" className="mt-4 text-sm font-medium text-[#065f46]">{message}</p>}
    </section>
  )
}
