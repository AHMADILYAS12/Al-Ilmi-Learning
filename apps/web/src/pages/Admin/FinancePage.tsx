import { useState, type FormEvent } from 'react'
import { formatRupiah } from '../../lib/PortalData'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import FinanceReportsNav from './FinanceReportsNav'

export default function FinancePage() {
  const { data, addInvoice, toggleInvoice } = useAdminData()
  const [range, setRange] = useState('Semua periode')
  const [billingType, setBillingType] = useState<'Harian' | 'Mingguan' | 'Bulanan'>('Bulanan')
  const income = data.invoices.filter((invoice) => invoice.status === 'Lunas').reduce((sum, item) => sum + item.amount, 0)
  const expenses = (data.expenses ?? []).reduce((sum, item) => sum + item.amount, 0)
  const invoices = data.invoices.filter((invoice) => range === 'Semua periode' || invoice.period === range)
  const periods = [...new Set(data.invoices.map((invoice) => invoice.period))]

  async function submitInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const ok = await addInvoice({
      learnerId: String(values.get('learner') ?? ''),
      period: String(values.get('period') ?? ''),
      amount: Number(values.get('amount')),
      billingType,
      dueDate: String(values.get('dueDate') ?? ''),
    })
    if (ok) {
      form.reset()
      setBillingType('Bulanan')
    }
  }

  return (
    <AdminPage title="Pemasukan" description="Buat tagihan siswa dan catat pembayaran yang diterima.">
      <div className="space-y-6">
        <FinanceReportsNav />
        <div className="grid gap-4 sm:grid-cols-3">
          <article className="sk-app-stat p-5"><p className="text-sm text-slate-600">Pemasukan lunas</p><p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(income)}</p></article>
          <article className="sk-app-stat p-5"><p className="text-sm text-slate-600">Pengeluaran</p><p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(expenses)}</p></article>
          <article className="sk-app-stat p-5"><p className="text-sm text-slate-600">Saldo tercatat</p><p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(income - expenses)}</p></article>
        </div>

        <form onSubmit={submitInvoice} className="p-5 sm:p-6">
          <h2>Input pemasukan</h2>
          <p className="mt-1 text-sm text-slate-600">Buat tagihan harian, mingguan, atau bulanan. Pemasukan tercatat setelah status pembayaran ditandai lunas.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="block text-sm font-medium">Siswa<select name="learner" required className={ADMIN_FIELD}>{data.learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.name}</option>)}</select></label>
            <label className="block text-sm font-medium">Jenis tagihan
              <select value={billingType} onChange={(event) => setBillingType(event.currentTarget.value as 'Harian' | 'Mingguan' | 'Bulanan')} className={ADMIN_FIELD}>
                <option value="Harian">Harian</option>
                <option value="Mingguan">Mingguan</option>
                <option value="Bulanan">Bulanan</option>
              </select>
            </label>
            <label className="block text-sm font-medium">Periode<input name="period" required placeholder={billingType === 'Harian' ? '22 Des 2026' : billingType === 'Mingguan' ? 'Minggu 1 Jan 2027' : 'Januari 2027'} className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Jatuh tempo (opsional)<input name="dueDate" type="date" className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Nominal (rupiah)<input name="amount" type="number" min="1000" step="1000" required className={ADMIN_FIELD} /></label>
            <button type="submit" disabled={!data.learners.length} className="self-end rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Simpan tagihan</button>
          </div>
        </form>

        <section className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div><h2>Data pemasukan</h2><p className="mt-1 text-sm text-slate-600">Perbarui status setelah menerima pembayaran.</p></div>
            <label className="flex flex-wrap items-center gap-2 text-sm font-medium">Periode<select value={range} onChange={(event) => setRange(event.currentTarget.value)} className="rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2"><option>Semua periode</option>{periods.map((period) => <option key={period}>{period}</option>)}</select></label>
          </div>
          <div className="divide-y divide-slate-200">
            {invoices.map((invoice) => {
              const learner = data.learners.find((item) => item.id === invoice.learnerId)
              return (
                <article key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{learner?.name ?? 'Siswa'} · {invoice.period}</p>
                    <p className="text-sm">{formatRupiah(invoice.amount)}</p>
                    <p className="mt-1 text-xs text-slate-600">Jenis: {invoice.billingType ?? 'Bulanan'}{invoice.dueDate ? ` - Jatuh tempo: ${invoice.dueDate}` : ''}</p>
                    <p className="mt-1 text-xs text-slate-600">Metode: {invoice.paymentMethod ?? 'Belum dipilih'}</p>
                  </div>
                  <button type="button" onClick={() => { void toggleInvoice(invoice.id) }} className="shrink-0 rounded border border-emerald-800 px-3 py-2 text-xs font-semibold">{invoice.status}</button>
                </article>
              )
            })}
            {invoices.length === 0 && <p className="p-5 text-sm text-slate-600">Belum ada pemasukan atau tagihan pada periode ini.</p>}
          </div>
        </section>
      </div>
    </AdminPage>
  )
}
