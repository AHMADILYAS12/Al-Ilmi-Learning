import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { formatRupiah } from '../../lib/PortalData'
import AnimatedBar from '../../components/AnimatedBar'
import StudentAttendanceChart from '../../components/StudentAttendanceChart'
import AdminPage, { AdminStat } from './AdminPage'
import { useAdminData } from './AdminDataContext'

const tautanPanel = 'text-sm font-semibold text-[#063a2b] underline underline-offset-4 hover:text-[#0a6a4e]'
const kartuStat = 'block h-full rounded-sm transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a6a4e]'

export default function AdminDashboard() {
  const reduceMotion = useReducedMotion()
  const { data, toggleInvoice } = useAdminData()
  const pending = data.invoices.filter((invoice) => invoice.status !== 'Lunas')
  const income = data.invoices.filter((invoice) => invoice.status === 'Lunas').reduce((sum, invoice) => sum + invoice.amount, 0)
  const expenses = (data.expenses ?? []).reduce((sum, expense) => sum + expense.amount, 0)
  const recentAttendance = [...data.attendance].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).slice(0, 5)
  const learnersByLevel = Object.entries(data.learners.reduce<Record<string, number>>((counts, learner) => {
    counts[learner.level] = (counts[learner.level] ?? 0) + 1
    return counts
  }, {})).sort(([levelA], [levelB]) => {
    const order = (level: string) => level === 'TK' ? 0 : level.startsWith('SD') ? 1 : level.startsWith('SMP') ? 2 : 3
    return order(levelA) - order(levelB) || levelA.localeCompare(levelB, 'id')
  })
  const levelColors = ['#0a7c58', '#d6a619', '#3977a3', '#b86a43', '#71834b', '#8567a0']
  let nextAngle = 0
  const learnerSegments = learnersByLevel.map(([level, count], index) => {
    const start = nextAngle
    nextAngle += data.learners.length ? (count / data.learners.length) * 100 : 0
    return { level, count, color: levelColors[index % levelColors.length], start, end: nextAngle }
  })
  const studentDonut = learnerSegments.length
    ? `conic-gradient(${learnerSegments.map((segment) => `${segment.color} ${segment.start}% ${segment.end}%`).join(', ')})`
    : 'conic-gradient(#d8cfbb 0% 100%)'
  const financeMonths = [
    { key: '2026-08', label: 'Agu', period: 'Agustus 2026' },
    { key: '2026-09', label: 'Sep', period: 'September 2026' },
    { key: '2026-10', label: 'Okt', period: 'Oktober 2026' },
    { key: '2026-11', label: 'Nov', period: 'November 2026' },
    { key: '2026-12', label: 'Des', period: 'Desember 2026' },
  ].map((month) => ({
    ...month,
    income: data.invoices.filter((invoice) => invoice.period === month.period && invoice.status === 'Lunas').reduce((sum, invoice) => sum + invoice.amount, 0),
    expenses: (data.expenses ?? []).filter((expense) => expense.date.startsWith(month.key)).reduce((sum, expense) => sum + expense.amount, 0),
  }))
  const maxFinanceValue = Math.max(...financeMonths.flatMap((month) => [month.income, month.expenses]), 1)

  return (
    <AdminPage title="Ringkasan" description="Halo, admin. Ini ringkasan operasional Al-Ilmi.">
      <div className="space-y-5">
        {/* Grafik tetap di paling atas, dua panel sejajar dan sama tinggi. */}
        <div className="grid items-stretch gap-5 lg:grid-cols-2">
          <section className="flex flex-col p-5 sm:p-6">
            <div className="sk-app-panel-head">
              <div><h2>Grafik keuangan</h2><p>Pemasukan lunas dan pengeluaran per bulan.</p></div>
              <Link to="/admin/keuangan" className={tautanPanel}>Buka keuangan</Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-[#44556a]">
              <span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-emerald-700" />Pemasukan</span>
              <span className="inline-flex items-center gap-2"><i className="size-3 rounded-sm bg-amber-500" />Pengeluaran</span>
            </div>
            <div role="img" aria-label={`Grafik keuangan: ${financeMonths.map((month) => `${month.period}, pemasukan ${formatRupiah(month.income)}, pengeluaran ${formatRupiah(month.expenses)}`).join('; ')}`} className="mt-3 flex flex-1 items-end">
              <div aria-hidden="true" className="grid h-48 w-full grid-cols-5 items-end gap-1 border-b border-[#8c6d43]/40 bg-[linear-gradient(to_top,rgba(140,110,70,0.12)_1px,transparent_1px)] bg-size-[100%_25%] px-1 sm:gap-3 sm:px-3">
                {financeMonths.map((month, index) => (
                  <div key={month.key} className="flex h-full flex-col items-center justify-end gap-2">
                    <div className="flex h-[82%] w-full items-end justify-center gap-1">
                      <AnimatedBar value={month.income} maximum={maxFinanceValue} delay={index * 0.08} title={`Pemasukan ${formatRupiah(month.income)}`} className="w-3 rounded-t-sm border border-emerald-900/30 bg-gradient-to-t from-emerald-800 to-emerald-500 shadow-sm sm:w-7" />
                      <AnimatedBar value={month.expenses} maximum={maxFinanceValue} delay={index * 0.08 + 0.04} title={`Pengeluaran ${formatRupiah(month.expenses)}`} className="w-3 rounded-t-sm border border-amber-900/30 bg-gradient-to-t from-amber-600 to-amber-300 shadow-sm sm:w-7" />
                    </div>
                    <span className="pb-2 text-[11px] font-semibold text-[#44556a]">{month.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="flex flex-col p-5 sm:p-6">
            <div className="sk-app-panel-head">
              <div><h2>Daftar siswa per jenjang</h2><p>Proporsi dari seluruh siswa terdaftar.</p></div>
              <Link to="/admin/siswa" className={tautanPanel}>Daftar siswa</Link>
            </div>
            <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-4 xl:flex-row xl:justify-start xl:gap-6">
              <motion.div role="img" aria-label={`Diagram siswa per jenjang: ${learnersByLevel.map(([level, count]) => `${level}, ${count} siswa`).join('; ') || 'belum ada siswa'}`} className="relative size-36 shrink-0 rounded-full border border-[#8c6d43]/40 shadow-[inset_0_2px_4px_rgba(30,20,8,0.2),0_5px_10px_rgba(38,23,7,0.18)] xl:size-40" style={{ backgroundImage: studentDonut }} initial={reduceMotion ? false : { opacity: 0, scale: 0.82, rotate: -24 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true, amount: 0.4 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.7, ease: 'easeOut' }}>
                <div aria-hidden="true" className="absolute inset-[25%] grid place-content-center rounded-full border border-[#8c6d43]/30 bg-[#fffcf5]/90 text-center shadow-inner">
                  <span className="text-2xl font-bold leading-none text-[#1f2f44] tabular-nums">{data.learners.length}</span>
                  <span className="mt-1 text-[10px] font-semibold text-[#44556a]">siswa</span>
                </div>
              </motion.div>
              <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2 xl:flex xl:min-w-40 xl:flex-1 xl:flex-col xl:gap-y-2.5">
                {learnerSegments.map((segment) => (
                  <li key={segment.level} className="flex items-center justify-between gap-3 text-sm">
                    <span className="inline-flex items-center gap-2 text-[#243247]"><i aria-hidden="true" className="size-3 rounded-full border border-black/10" style={{ backgroundColor: segment.color }} />{segment.level}</span>
                    <span className="font-semibold tabular-nums text-[#1f2f44]">{segment.count}</span>
                  </li>
                ))}
                {learnerSegments.length === 0 && <li className="col-span-2 text-sm text-[#44556a]">Belum ada data siswa.</li>}
              </ul>
            </div>
          </section>
        </div>

        {/* Ringkasan angka: empat kartu sama tinggi, angka panjang tidak memaksa baris baru. */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link to="/admin/siswa" className={kartuStat}><AdminStat label="Siswa terdaftar" value={data.learners.length} detail="Akun siswa dan data demo" /></Link>
          <Link to="/admin/jadwal" className={kartuStat}><AdminStat label="Jadwal kelas" value={data.lessons.length} detail="Sesi yang tercatat" /></Link>
          <Link to="/admin/keuangan" className={kartuStat}><AdminStat label="Tagihan menunggu" value={pending.length} detail={formatRupiah(pending.reduce((sum, item) => sum + item.amount, 0))} /></Link>
          <Link to="/admin/keuangan" className={kartuStat}><AdminStat label="Saldo tercatat" value={formatRupiah(income - expenses)} detail="Pemasukan lunas dikurangi pengeluaran" /></Link>
        </div>

        <StudentAttendanceChart attendance={data.attendance} />

        {/* Dua daftar operasional sejajar pada layar lebar; pada layar sempit ditumpuk agar teks tidak terpotong. */}
        <div className="grid items-stretch gap-5 xl:grid-cols-2">
          <section className="flex flex-col p-5 sm:p-6">
            <div className="sk-app-panel-head">
              <h2>Tagihan untuk ditinjau</h2>
              <Link to="/admin/keuangan" className={tautanPanel}>Buka keuangan</Link>
            </div>
            <div className="mt-3 flex-1 divide-y divide-[#8c6d43]/20">
              {pending.slice(0, 5).map((invoice) => {
                const learner = data.learners.find((item) => item.id === invoice.learnerId)
                return (
                  <article key={invoice.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#1f2f44]">{learner?.name ?? 'Siswa'}</p>
                      <p className="text-sm text-[#44556a]">{invoice.period} · {formatRupiah(invoice.amount)} · {invoice.status}</p>
                    </div>
                    <button type="button" onClick={() => { void toggleInvoice(invoice.id) }} className="min-h-11 shrink-0 rounded-lg border border-[#0a6a4e] bg-white/50 px-3 py-2 text-sm font-semibold text-[#063a2b] hover:bg-white/80">Tandai lunas</button>
                  </article>
                )
              })}
              {pending.length === 0 && <p className="py-4 text-sm text-[#44556a]">Tidak ada tagihan yang menunggu.</p>}
            </div>
          </section>

          <section className="flex flex-col p-5 sm:p-6">
            <div className="sk-app-panel-head">
              <h2>Absensi terbaru</h2>
              <Link to="/admin/absensi" className={tautanPanel}>Lihat semua</Link>
            </div>
            <div className="mt-3 flex-1 divide-y divide-[#8c6d43]/20">
              {recentAttendance.map((record, index) => {
                const learner = data.learners.find((item) => item.id === record.learnerId)
                const lesson = data.lessons.find((item) => item.id === record.lessonId)
                return (
                  <article key={`${record.lessonId}-${record.learnerId}-${record.date ?? index}`} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#1f2f44]">{learner?.name ?? 'Siswa'}</p>
                      <p className="text-sm text-[#44556a]">{lesson?.subject ?? 'Kelas'} · {record.date || 'Tanggal tidak dicatat'}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-100/80 px-3 py-1 text-xs font-semibold text-amber-900">{record.status}</span>
                  </article>
                )
              })}
              {recentAttendance.length === 0 && <p className="py-4 text-sm text-[#44556a]">Tutor belum mengisi absensi.</p>}
            </div>
          </section>
        </div>
      </div>
    </AdminPage>
  )
}
