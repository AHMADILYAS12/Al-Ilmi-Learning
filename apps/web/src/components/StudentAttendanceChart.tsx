import { motion, useReducedMotion } from 'framer-motion'
import type { Attendance } from '../lib/PortalData'

type MonthBucket = { key: string; label: string; hadir: number; izin: number; tidakHadir: number }

export default function StudentAttendanceChart({ attendance }: { attendance: Attendance[] }) {
  const reduceMotion = useReducedMotion()
  const now = new Date()
  const months: MonthBucket[] = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1)
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date),
      hadir: 0,
      izin: 0,
      tidakHadir: 0,
    }
  })

  attendance.forEach((record) => {
    if (!record.date) return
    const month = months.find((item) => item.key === record.date!.slice(0, 7))
    if (!month) return
    if (record.status === 'Hadir') month.hadir += 1
    else if (record.status === 'Izin') month.izin += 1
    else if (record.status === 'Tidak hadir') month.tidakHadir += 1
  })

  const maximum = Math.max(...months.map((month) => month.hadir + month.izin + month.tidakHadir), 1)
  const total = months.reduce((sum, month) => sum + month.hadir + month.izin + month.tidakHadir, 0)
  const description = months.map((month) => `${month.label}: ${month.hadir} hadir, ${month.izin} izin, ${month.tidakHadir} tidak hadir`).join('; ')

  return (
    <section className="p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2>Grafik kehadiran siswa</h2><p className="mt-1 text-sm text-slate-600">Rekap enam bulan terakhir dari absensi yang tercatat.</p></div>
        <span className="rounded-full border border-amber-900/25 bg-[#fffdf5] px-3 py-1 text-sm">{total} catatan</span>
      </div>
      <div role="img" aria-label={`Grafik kehadiran siswa: ${description}`} className="mt-5 space-y-3">
        {months.map((month, index) => {
          const monthTotal = month.hadir + month.izin + month.tidakHadir
          const width = `${(monthTotal / maximum) * 100}%`
          return (
            <div key={month.key} className="grid grid-cols-[2.5rem_minmax(0,1fr)_5.5rem] items-center gap-2 sm:grid-cols-[3.5rem_minmax(0,1fr)_6rem] sm:gap-3">
              <span className="text-xs font-semibold text-slate-600">{month.label}</span>
              <div aria-hidden="true" className="h-6 overflow-hidden rounded-sm border border-amber-900/20 bg-amber-50 shadow-inner">
                <motion.div className="flex h-full overflow-hidden" initial={reduceMotion ? false : { width: 0 }} animate={{ width }} transition={reduceMotion ? { duration: 0 } : { duration: 0.45, delay: index * 0.04, ease: 'easeOut' }}>
                  {monthTotal > 0 && <>
                    <div className="h-full bg-emerald-700" style={{ width: `${(month.hadir / monthTotal) * 100}%` }} />
                    <div className="h-full bg-amber-500" style={{ width: `${(month.izin / monthTotal) * 100}%` }} />
                    <div className="h-full bg-rose-700" style={{ width: `${(month.tidakHadir / monthTotal) * 100}%` }} />
                  </>}
                </motion.div>
              </div>
              <span className="text-right text-xs tabular-nums text-slate-600">{monthTotal} siswa</span>
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-slate-600">
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-emerald-700" />Hadir</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-amber-500" />Izin</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-rose-700" />Tidak hadir</span>
      </div>
      {!total && <p className="mt-3 text-sm text-slate-600">Belum ada data absensi untuk enam bulan terakhir.</p>}
    </section>
  )
}
