import { useState, type FormEvent } from 'react'
import { formatRupiah } from '../../lib/PortalData'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import FinanceReportsNav from './FinanceReportsNav'

type ExpenseForm = { description: string; date: string; amount: string }
const emptyForm: ExpenseForm = { description: '', date: '', amount: '' }

export default function ExpensesPage() {
  const { data, addExpense, updateExpense, removeExpense } = useAdminData()
  const [form, setForm] = useState<ExpenseForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const expenses = data.expenses ?? []
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  function startEdit(id: string) {
    const expense = expenses.find((item) => item.id === id)
    if (!expense) return
    setEditingId(id)
    setForm({ description: expense.description, date: expense.date, amount: String(expense.amount) })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payload = { description: form.description, date: form.date, amount: Number(form.amount) }
    const ok = editingId ? await updateExpense(editingId, payload) : await addExpense(payload)
    if (ok) resetForm()
  }

  return (
    <AdminPage title="Pengeluaran" description="Catat, ubah, dan hapus biaya operasional yang sudah dikeluarkan.">
      <div className="space-y-6">
        <FinanceReportsNav />
        <article className="sk-app-stat p-5">
          <p className="text-sm text-slate-600">Total pengeluaran</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(total)}</p>
          <p className="mt-1 text-xs text-slate-600">{expenses.length} catatan pengeluaran</p>
        </article>

        <form onSubmit={submitExpense} className="p-5 sm:p-6">
          <h2>{editingId ? 'Ubah pengeluaran' : 'Input pengeluaran'}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="block text-sm font-medium">Keperluan<input value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required placeholder="Keperluan operasional" className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Tanggal<input value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} type="date" required className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Nominal (rupiah)<input value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} type="number" min="1000" step="1000" required className={ADMIN_FIELD} /></label>
            <div className="flex items-end gap-2">
              <button type="submit" className="rounded-lg px-4 py-2.5 text-sm font-semibold">{editingId ? 'Simpan perubahan' : 'Simpan pengeluaran'}</button>
              {editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Batal</button>}
            </div>
          </div>
        </form>

        <section className="p-5 sm:p-6">
          <h2>Data pengeluaran</h2>
          <div className="mt-3 divide-y divide-slate-200">
            {expenses.map((expense) => (
              <article key={expense.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0 flex-1"><p className="font-semibold">{expense.description}</p><p className="text-sm text-slate-600">{expense.date}</p></div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{formatRupiah(expense.amount)}</span>
                  <button type="button" onClick={() => startEdit(expense.id)} className="rounded border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">Ubah</button>
                  <button type="button" onClick={() => { if (editingId === expense.id) resetForm(); void removeExpense(expense.id) }} className="rounded border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-700">Hapus</button>
                </div>
              </article>
            ))}
            {!expenses.length && <p className="py-4 text-sm text-slate-600">Belum ada pengeluaran. Catat pengeluaran pertama melalui formulir di atas.</p>}
          </div>
        </section>
      </div>
    </AdminPage>
  )
}
