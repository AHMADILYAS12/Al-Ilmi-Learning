import { useState, type FormEvent } from 'react'
import { formatRupiah } from '../../lib/PortalData'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import FinanceReportsNav from './FinanceReportsNav'

export default function FinancePage() {
  const { data, addInvoice, toggleInvoice } = useAdminData()
  const [range, setRange] = useState('Semua periode')
  const income = data.invoices.filter((invoice) => invoice.status === 'Lunas').reduce((sum, item) => sum + item.amount, 0)
  const expenses = (data.expenses ?? []).reduce((sum, item) => sum + item.amount, 0)
  const invoices = data.invoices.filter((invoice) => range === 'Semua periode' || invoice.period === range)
  const periods = [...new Set(data.invoices.map((invoice) => invoice.period))]

  async function submitInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (await addInvoice({ learnerId: String(values.get('learner') ?? ''), period: String(values.get('period') ?? ''), amount: Number(values.get('amount')) })) form.reset()
  }

  return (
    <AdminPage title="Pemasukan" description="Buat tagihan siswa dan catat pembayaran yang diterima.">
      <FinanceReportsNav />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <article className="sk-app-stat p-5"><p>Pemasukan lunas</p><p className="mt-2 text-2xl font-bold">{formatRupiah(income)}</p></article>
        <article className="sk-app-stat p-5"><p>Pengeluaran</p><p className="mt-2 text-2xl font-bold">{formatRupiah(expenses)}</p></article>
        <article className="sk-app-stat p-5"><p>Saldo tercatat</p><p className="mt-2 text-2xl font-bold">{formatRupiah(income - expenses)}</p></article>
      </div>

      <form onSubmit={submitInvoice} className="mt-6 p-5 sm:p-6">
        <h2>Input pemasukan</h2>
        <p className="mt-1 text-sm text-slate-600">Buat tagihan untuk siswa. Pemasukan tercatat setelah status pembayaran ditandai lunas.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="block text-sm font-medium">Siswa<select name="learner" required className={ADMIN_FIELD}>{data.learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.name}</option>)}</select></label>
          <label className="block text-sm font-medium">Periode<input name="period" required placeholder="Januari 2027" className={ADMIN_FIELD} /></label>
          <label className="block text-sm font-medium">Nominal (rupiah)<input name="amount" type="number" min="1" step="1000" required className={ADMIN_FIELD} /></label>
          <button type="submit" disabled={!data.learners.length} className="mt-auto rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Simpan tagihan</button>
        </div>
      </form>

      <section className="mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div><h2>Data pemasukan</h2><p className="mt-1 text-sm text-slate-600">Perbarui status setelah menerima pembayaran.</p></div>
          <label className="text-sm font-medium">Periode<select value={range} onChange={(event) => setRange(event.currentTarget.value)} className="ml-2 rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2"><option>Semua periode</option>{periods.map((period) => <option key={period}>{period}</option>)}</select></label>
        </div>
        <div className="divide-y divide-slate-200">
          {invoices.map((invoice) => {
            const learner = data.learners.find((item) => item.id === invoice.learnerId)
            return <article key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="font-semibold">{learner?.name ?? 'Siswa'}  {invoice.period}</p><p className="text-sm">{formatRupiah(invoice.amount)}</p><p className="mt-1 text-xs text-slate-600">Metode: {invoice.paymentMethod ?? 'Belum dipilih'}</p></div><button type="button" onClick={() => { void toggleInvoice(invoice.id) }} className="rounded border border-emerald-800 px-3 py-2 text-xs font-semibold">{invoice.status}  ubah</button></article>
          })}
          {invoices.length === 0 && <p className="p-5 text-sm text-slate-600">Belum ada pemasukan atau tagihan pada periode ini.</p>}
        </div>
      </section>
    </AdminPage>
  )
}
