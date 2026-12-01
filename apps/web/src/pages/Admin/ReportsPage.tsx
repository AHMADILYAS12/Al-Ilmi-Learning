import { formatRupiah } from '../../lib/PortalData'
import AnimatedBar from '../../components/AnimatedBar'
import AdminPage, { AdminStat } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import FinanceReportsNav from './FinanceReportsNav'

const periods = [
  { key: '2026-08', label: 'Agu', invoicePeriod: 'Agustus 2026' },
  { key: '2026-09', label: 'Sep', invoicePeriod: 'September 2026' },
  { key: '2026-10', label: 'Okt', invoicePeriod: 'Oktober 2026' },
  { key: '2026-11', label: 'Nov', invoicePeriod: 'November 2026' },
  { key: '2026-12', label: 'Des', invoicePeriod: 'Desember 2026' },
]

export default function ReportsPage() {
  const { data } = useAdminData()
  const paid = data.invoices.filter((item) => item.status === 'Lunas')
  const waiting = data.invoices.filter((item) => item.status !== 'Lunas')
  const income = paid.reduce((sum, item) => sum + item.amount, 0)
  const expenses = (data.expenses ?? []).reduce((sum, item) => sum + item.amount, 0)
  const attendance = data.attendance.reduce((summary, item) => {
    summary[item.status] = (summary[item.status] ?? 0) + 1
    return summary
  }, {} as Record<string, number>)

  const monthly = periods.map((period) => ({
    ...period,
    income: data.invoices
      .filter((invoice) => invoice.period === period.invoicePeriod && invoice.status === 'Lunas')
      .reduce((sum, invoice) => sum + invoice.amount, 0),
    expenses: (data.expenses ?? [])
      .filter((expense) => expense.date.startsWith(period.key))
      .reduce((sum, expense) => sum + expense.amount, 0),
    present: data.attendance.filter((record) => record.date?.startsWith(period.key) && record.status === 'Hadir').length,
    excused: data.attendance.filter((record) => record.date?.startsWith(period.key) && record.status === 'Izin').length,
    absent: data.attendance.filter((record) => record.date?.startsWith(period.key) && record.status === 'Tidak hadir').length,
  }))
  const maxMoney = Math.max(...monthly.flatMap((month) => [month.income, month.expenses]), 1)
  const maxAttendance = Math.max(...monthly.flatMap((month) => [month.present, month.excused, month.absent]), 1)
  const printedOn = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date())

  return (
    <AdminPage title="Laporan" description="Ringkasan dihitung dari data portal yang tersimpan di browser ini.">
      <FinanceReportsNav />
      <div className="print-hidden mt-5 flex justify-end">
        <button type="button" onClick={() => window.print()} className="rounded-lg border border-amber-950 bg-gradient-to-b from-amber-800 to-amber-950 px-4 py-2.5 text-sm font-semibold text-white shadow hover:from-amber-700 hover:to-amber-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-900">
          Cetak laporan
        </button>
      </div>
      <p className="print-only">Dicetak pada {printedOn}</p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat label="Siswa" value={data.learners.length} detail="Terdaftar di portal" />
        <AdminStat label="Kelas" value={data.lessons.length} detail="Jadwal yang dibuat" />
        <AdminStat label="Tagihan belum lunas" value={waiting.length} detail={formatRupiah(waiting.reduce((sum, item) => sum + item.amount, 0))} />
        <AdminStat label="Saldo tercatat" value={formatRupiah(income - expenses)} detail="Pembayaran lunas dikurangi biaya" />
      </div>

      <section className="mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2>Arus kas per bulan</h2><p className="mt-1 text-sm text-slate-600">Pembayaran lunas dibandingkan pengeluaran, Agustus–Desember 2026.</p></div>
          <div className="flex gap-4 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-emerald-700" />Pemasukan</span><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-amber-500" />Pengeluaran</span></div>
        </div>
        <div role="img" aria-label={`Grafik arus kas: ${monthly.map((month) => `${month.invoicePeriod}, pemasukan ${formatRupiah(month.income)}, pengeluaran ${formatRupiah(month.expenses)}`).join('; ')}`} className="mt-5">
          <div aria-hidden="true" className="grid h-56 grid-cols-5 items-end gap-3 border-b border-amber-900/30 bg-[linear-gradient(to_top,rgba(140,110,70,0.12)_1px,transparent_1px)] bg-size-[100%_25%] px-2 sm:gap-6 sm:px-6">
            {monthly.map((month, index) => (
              <div key={month.key} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="flex h-[82%] w-full items-end justify-center gap-1.5 sm:gap-3">
                  <AnimatedBar value={month.income} maximum={maxMoney} delay={index * 0.08} title={`Pemasukan ${formatRupiah(month.income)}`} className="w-5 rounded-t-sm border border-emerald-900/30 bg-gradient-to-t from-emerald-800 to-emerald-500 shadow-sm sm:w-8" />
                  <AnimatedBar value={month.expenses} maximum={maxMoney} delay={index * 0.08 + 0.04} title={`Pengeluaran ${formatRupiah(month.expenses)}`} className="w-5 rounded-t-sm border border-amber-900/30 bg-gradient-to-t from-amber-600 to-amber-300 shadow-sm sm:w-8" />
                </div>
                <span className="pb-2 text-xs font-semibold text-slate-600">{month.label}</span>
              </div>
            ))}
          </div>
          <div className="sr-only">{monthly.map((month) => `${month.invoicePeriod}: pemasukan ${formatRupiah(month.income)}, pengeluaran ${formatRupiah(month.expenses)}.`).join(' ')}</div>
        </div>
      </section>

      <section className="mt-6 p-5 sm:p-6">
        <div><h2>Kehadiran per bulan</h2><p className="mt-1 text-sm text-slate-600">Jumlah absensi hadir, izin, dan tidak hadir menurut tanggal kelas.</p></div>
        <div className="mt-5 flex flex-wrap gap-4 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-sky-700" />Hadir</span><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-amber-500" />Izin</span><span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-rose-500" />Tidak hadir</span></div>
        <div role="img" aria-label={`Grafik absensi: ${monthly.map((month) => `${month.invoicePeriod}, ${month.present} hadir, ${month.excused} izin, ${month.absent} tidak hadir`).join('; ')}`} className="mt-3">
          <div aria-hidden="true" className="grid h-52 grid-cols-5 items-end gap-1 border-b border-amber-900/30 bg-[linear-gradient(to_top,rgba(140,110,70,0.12)_1px,transparent_1px)] bg-size-[100%_25%] px-1 sm:gap-6 sm:px-6">
            {monthly.map((month, index) => (
              <div key={month.key} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="flex h-[82%] w-full items-end justify-center gap-1.5 sm:gap-3">
                  <AnimatedBar value={month.present} maximum={maxAttendance} delay={index * 0.08} title={`${month.present} hadir`} className="w-5 rounded-t-sm border border-sky-900/30 bg-gradient-to-t from-sky-800 to-sky-500 shadow-sm sm:w-8" />
                  <AnimatedBar value={month.excused} maximum={maxAttendance} delay={index * 0.08 + 0.04} title={`${month.excused} izin`} className="w-4 rounded-t-sm border border-amber-900/30 bg-gradient-to-t from-amber-600 to-amber-300 shadow-sm sm:w-7" />
                  <AnimatedBar value={month.absent} maximum={maxAttendance} delay={index * 0.08 + 0.08} title={`${month.absent} tidak hadir`} className="w-4 rounded-t-sm border border-rose-900/20 bg-gradient-to-t from-rose-600 to-rose-300 shadow-sm sm:w-7" />
                </div>
                <span className="pb-2 text-xs font-semibold text-slate-600">{month.label}</span>
              </div>
            ))}
          </div>
          <div className="sr-only">{monthly.map((month) => `${month.invoicePeriod}: ${month.present} hadir, ${month.excused} izin, ${month.absent} tidak hadir.`).join(' ')}</div>
        </div>
      </section>

      <section className="mt-6 p-5 sm:p-6"><h2>Rekap pembayaran</h2><div className="mt-4 grid gap-4 sm:grid-cols-3"><article className="sk-app-stat p-4"><p className="text-sm">Pembayaran lunas</p><p className="mt-2 text-xl font-bold">{formatRupiah(income)}</p><p className="mt-1 text-xs">{paid.length} tagihan</p></article><article className="sk-app-stat p-4"><p className="text-sm">Menunggu pembayaran</p><p className="mt-2 text-xl font-bold">{formatRupiah(waiting.reduce((sum, item) => sum + item.amount, 0))}</p><p className="mt-1 text-xs">{waiting.length} tagihan</p></article><article className="sk-app-stat p-4"><p className="text-sm">Pengeluaran</p><p className="mt-2 text-xl font-bold">{formatRupiah(expenses)}</p><p className="mt-1 text-xs">{data.expenses?.length ?? 0} catatan</p></article></div></section>
      <section className="mt-6 p-5 sm:p-6"><h2>Rekap absensi</h2><div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><AdminStat label="Hadir" value={attendance.Hadir ?? 0} detail="Catatan tutor"/><AdminStat label="Izin" value={attendance.Izin ?? 0} detail="Catatan tutor"/><AdminStat label="Tidak hadir" value={attendance['Tidak hadir'] ?? 0} detail="Catatan tutor"/><AdminStat label="Semua absensi" value={data.attendance.length} detail="Seluruh tanggal dan kelas"/></div></section>
    </AdminPage>
  )
}
