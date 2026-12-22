import { type FormEvent } from 'react'
import { formatRupiah } from '../../lib/PortalData'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import FinanceReportsNav from './FinanceReportsNav'

export default function ExpensesPage() {
  const { data, addExpense } = useAdminData()
  const expenses = data.expenses ?? []
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  async function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (await addExpense({ description: String(values.get('description') ?? ''), date: String(values.get('date') ?? ''), amount: Number(values.get('amount')) })) form.reset()
  }

  return (
    <AdminPage title="Pengeluaran" description="Catat dan tinjau biaya operasional yang sudah dikeluarkan.">
      <div className="space-y-6">
        <FinanceReportsNav />
        <article className="sk-app-stat p-5">
          <p className="text-sm text-slate-600">Total pengeluaran</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(total)}</p>
          <p className="mt-1 text-xs text-slate-600">{expenses.length} catatan pengeluaran</p>
        </article>

        <form onSubmit={submitExpense} className="p-5 sm:p-6">
          <h2>Input pengeluaran</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="block text-sm font-medium">Keperluan<input name="description" required placeholder="Keperluan operasional" className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Tanggal<input name="date" type="date" required className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Nominal (rupiah)<input name="amount" type="number" min="1000" step="1000" required className={ADMIN_FIELD} /></label>
            <button type="submit" className="self-end rounded-lg px-4 py-2.5 text-sm font-semibold">Simpan pengeluaran</button>
          </div>
        </form>

        <section className="p-5 sm:p-6">
          <h2>Data pengeluaran</h2>
          <div className="mt-3 divide-y divide-slate-200">
            {expenses.map((expense) => (
              <article key={expense.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1"><p className="font-semibold">{expense.description}</p><p className="text-sm text-slate-600">{expense.date}</p></div>
                <span className="font-semibold">{formatRupiah(expense.amount)}</span>
              </article>
            ))}
            {!expenses.length && <p className="py-4 text-sm text-slate-600">Belum ada pengeluaran. Catat pengeluaran pertama melalui formulir di atas.</p>}
          </div>
        </section>
      </div>
    </AdminPage>
  )
}
