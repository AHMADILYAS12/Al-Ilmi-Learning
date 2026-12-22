import { useState } from 'react'
import { formatRupiah } from '../../lib/PortalData'
import AnimatedBar from '../../components/AnimatedBar'
import AdminPage, { AdminStat } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import FinanceReportsNav from './FinanceReportsNav'

type Mode = 'Harian' | 'Mingguan' | 'Bulanan'
type Bucket = { key: string; label: string; income: number; expenses: number; present: number; excused: number; absent: number }

const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

function dayKey(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function startOfWeek(date: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

function invoiceDate(invoice: { dueDate?: string; period: string }) {
  if (invoice.dueDate) return invoice.dueDate
  const match = invoice.period.match(/(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(\d{4})/i)
  if (!match) return ''
  const month = monthNames.findIndex((name) => name.toLowerCase() === match[1].toLowerCase()) + 1
  if (month < 1) return ''
  return `${match[2]}-${String(month).padStart(2, '0')}-01`
}

function buildBuckets(mode: Mode): Bucket[] {
  const now = new Date()
  if (mode === 'Harian') {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - index))
      return { key: dayKey(date), label: new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(date), income: 0, expenses: 0, present: 0, excused: 0, absent: 0 }
    })
  }
  if (mode === 'Mingguan') {
    const current = startOfWeek(now)
    return Array.from({ length: 6 }, (_, index) => {
      const start = new Date(current)
      start.setDate(current.getDate() - (5 - index) * 7)
      const end = new Date(start)
      end.setDate(start.getDate() + 6)
      return { key: dayKey(start), label: `${start.getDate()}/${start.getMonth() + 1}`, income: 0, expenses: 0, present: 0, excused: 0, absent: 0, end: dayKey(end) } as Bucket & { end: string }
    }).map((bucket) => bucket as Bucket)
  }
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    return { key: monthKey(date), label: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date), income: 0, expenses: 0, present: 0, excused: 0, absent: 0 }
  })
}

function inBucket(mode: Mode, bucketKey: string, date: string) {
  if (!date) return false
  if (mode === 'Bulanan') return date.startsWith(bucketKey)
  if (mode === 'Harian') return date === bucketKey
  const start = new Date(`${bucketKey}T00:00:00`)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const value = new Date(`${date}T00:00:00`)
  return value >= start && value <= end
}

export default function ReportsPage() {
  const { data } = useAdminData()
  const [mode, setMode] = useState<Mode>('Bulanan')
  const paid = data.invoices.filter((item) => item.status === 'Lunas')
  const waiting = data.invoices.filter((item) => item.status !== 'Lunas')
  const income = paid.reduce((sum, item) => sum + item.amount, 0)
  const expenses = (data.expenses ?? []).reduce((sum, item) => sum + item.amount, 0)
  const attendance = data.attendance.reduce((summary, item) => {
    summary[item.status] = (summary[item.status] ?? 0) + 1
    return summary
  }, {} as Record<string, number>)

  const buckets = buildBuckets(mode).map((bucket) => ({
    ...bucket,
    income: data.invoices
      .filter((invoice) => invoice.status === 'Lunas' && inBucket(mode, bucket.key, invoiceDate(invoice)))
      .reduce((sum, invoice) => sum + invoice.amount, 0),
    expenses: (data.expenses ?? [])
      .filter((expense) => inBucket(mode, bucket.key, expense.date))
      .reduce((sum, expense) => sum + expense.amount, 0),
    present: data.attendance.filter((record) => inBucket(mode, bucket.key, record.date ?? '') && record.status === 'Hadir').length,
    excused: data.attendance.filter((record) => inBucket(mode, bucket.key, record.date ?? '') && record.status === 'Izin').length,
    absent: data.attendance.filter((record) => inBucket(mode, bucket.key, record.date ?? '') && record.status === 'Tidak hadir').length,
  }))
  const maxMoney = Math.max(...buckets.flatMap((bucket) => [bucket.income, bucket.expenses]), 1)
  const maxAttendance = Math.max(...buckets.flatMap((bucket) => [bucket.present, bucket.excused, bucket.absent]), 1)
  const printedOn = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date())

  return (
    <AdminPage title="Laporan" description="Ringkasan dihitung dari data portal yang tersimpan di browser ini.">
      <div className="space-y-6">
        <FinanceReportsNav />
        <div className="print-hidden flex flex-wrap items-center justify-between gap-3">
          <label className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-900/25 bg-[#fffdf5] px-3 py-2 shadow-sm">
            <span className="text-sm font-bold text-slate-900">Tampilan grafik</span>
            <select value={mode} onChange={(event) => setMode(event.currentTarget.value as Mode)} className="rounded-md border border-amber-900/40 bg-white px-3 py-2 text-sm font-medium text-slate-900">
              <option value="Harian">Harian</option>
              <option value="Mingguan">Mingguan</option>
              <option value="Bulanan">Bulanan</option>
            </select>
          </label>
          <button type="button" onClick={() => window.print()} className="rounded-lg border border-amber-950 bg-gradient-to-b from-amber-800 to-amber-950 px-4 py-2.5 text-sm font-semibold text-white shadow hover:from-amber-700 hover:to-amber-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-900">
            Cetak laporan
          </button>
        </div>
        <p className="print-only">Dicetak pada {printedOn}</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat label="Siswa" value={data.learners.length} detail="Terdaftar di portal" />
        <AdminStat label="Kelas" value={data.lessons.length} detail="Jadwal yang dibuat" />
        <AdminStat label="Tagihan belum lunas" value={waiting.length} detail={formatRupiah(waiting.reduce((sum, item) => sum + item.amount, 0))} />
        <AdminStat label="Saldo tercatat" value={formatRupiah(income - expenses)} detail="Pembayaran lunas dikurangi biaya" />
      </div>

        <section className="p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2>Arus kas ({mode.toLowerCase()})</h2><p className="mt-1 text-sm text-slate-600">Pembayaran lunas dibandingkan pengeluaran pada periode {mode.toLowerCase()}.</p></div>
            <div className="flex gap-4 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-emerald-700" />Pemasukan</span><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-amber-500" />Pengeluaran</span></div>
          </div>
          <div role="img" aria-label={`Grafik arus kas ${mode.toLowerCase()}`} className="mt-5">
            <div aria-hidden="true" className="grid h-56 items-end gap-3 border-b border-amber-900/30 bg-[linear-gradient(to_top,rgba(140,110,70,0.12)_1px,transparent_1px)] bg-size-[100%_25%] px-2 sm:gap-6 sm:px-6" style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }}>
              {buckets.map((bucket, index) => (
                <div key={bucket.key} className="flex h-full flex-col items-center justify-end gap-2">
                  <div className="flex h-[82%] w-full items-end justify-center gap-1.5 sm:gap-3">
                    <AnimatedBar value={bucket.income} maximum={maxMoney} delay={index * 0.08} title={`Pemasukan ${formatRupiah(bucket.income)}`} className="w-5 rounded-t-sm border border-emerald-900/30 bg-gradient-to-t from-emerald-800 to-emerald-500 shadow-sm sm:w-8" />
                    <AnimatedBar value={bucket.expenses} maximum={maxMoney} delay={index * 0.08 + 0.04} title={`Pengeluaran ${formatRupiah(bucket.expenses)}`} className="w-5 rounded-t-sm border border-amber-900/30 bg-gradient-to-t from-amber-600 to-amber-300 shadow-sm sm:w-8" />
                  </div>
                  <span className="pb-2 text-xs font-semibold text-slate-600">{bucket.label}</span>
                </div>
              ))}
            </div>
            <div className="sr-only">{buckets.map((bucket) => `${bucket.label}: pemasukan ${formatRupiah(bucket.income)}, pengeluaran ${formatRupiah(bucket.expenses)}.`).join(' ')}</div>
          </div>
        </section>

        <section className="p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2>Kehadiran ({mode.toLowerCase()})</h2><p className="mt-1 text-sm text-slate-600">Jumlah absensi hadir, izin, dan tidak hadir menurut tanggal kelas.</p></div>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-sky-700" />Hadir</span><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-amber-500" />Izin</span><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-rose-500" />Tidak hadir</span></div>
          </div>
          <div role="img" aria-label={`Grafik absensi ${mode.toLowerCase()}`} className="mt-3">
            <div aria-hidden="true" className="grid h-52 items-end gap-1 border-b border-amber-900/30 bg-[linear-gradient(to_top,rgba(140,110,70,0.12)_1px,transparent_1px)] bg-size-[100%_25%] px-1 sm:gap-6 sm:px-6" style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }}>
              {buckets.map((bucket, index) => (
                <div key={bucket.key} className="flex h-full flex-col items-center justify-end gap-2">
                  <div className="flex h-[82%] w-full items-end justify-center gap-1.5 sm:gap-3">
                    <AnimatedBar value={bucket.present} maximum={maxAttendance} delay={index * 0.08} title={`${bucket.present} hadir`} className="w-5 rounded-t-sm border border-sky-900/30 bg-gradient-to-t from-sky-800 to-sky-500 shadow-sm sm:w-8" />
                    <AnimatedBar value={bucket.excused} maximum={maxAttendance} delay={index * 0.08 + 0.04} title={`${bucket.excused} izin`} className="w-4 rounded-t-sm border border-amber-900/30 bg-gradient-to-t from-amber-600 to-amber-300 shadow-sm sm:w-7" />
                    <AnimatedBar value={bucket.absent} maximum={maxAttendance} delay={index * 0.08 + 0.08} title={`${bucket.absent} tidak hadir`} className="w-4 rounded-t-sm border border-rose-900/20 bg-gradient-to-t from-rose-600 to-rose-300 shadow-sm sm:w-7" />
                  </div>
                  <span className="pb-2 text-xs font-semibold text-slate-600">{bucket.label}</span>
                </div>
              ))}
            </div>
            <div className="sr-only">{buckets.map((bucket) => `${bucket.label}: ${bucket.present} hadir, ${bucket.excused} izin, ${bucket.absent} tidak hadir.`).join(' ')}</div>
          </div>
        </section>

        <section className="p-5 sm:p-6">
          <h2>Rekap pembayaran</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <article className="sk-app-stat p-4"><p className="text-sm text-slate-600">Pembayaran lunas</p><p className="mt-2 text-xl font-bold">{formatRupiah(income)}</p><p className="mt-1 text-xs text-slate-600">{paid.length} tagihan</p></article>
            <article className="sk-app-stat p-4"><p className="text-sm text-slate-600">Menunggu pembayaran</p><p className="mt-2 text-xl font-bold">{formatRupiah(waiting.reduce((sum, item) => sum + item.amount, 0))}</p><p className="mt-1 text-xs text-slate-600">{waiting.length} tagihan</p></article>
            <article className="sk-app-stat p-4"><p className="text-sm text-slate-600">Pengeluaran</p><p className="mt-2 text-xl font-bold">{formatRupiah(expenses)}</p><p className="mt-1 text-xs text-slate-600">{data.expenses?.length ?? 0} catatan</p></article>
          </div>
        </section>
        <section className="p-5 sm:p-6">
          <h2>Rekap absensi</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><AdminStat label="Hadir" value={attendance.Hadir ?? 0} detail="Catatan tutor"/><AdminStat label="Izin" value={attendance.Izin ?? 0} detail="Catatan tutor"/><AdminStat label="Tidak hadir" value={attendance['Tidak hadir'] ?? 0} detail="Catatan tutor"/><AdminStat label="Semua absensi" value={data.attendance.length} detail="Seluruh tanggal dan kelas"/></div>
        </section>
      </div>
    </AdminPage>
  )
}
