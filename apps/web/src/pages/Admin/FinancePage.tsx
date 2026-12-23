import { useEffect, useState, type FormEvent } from 'react'
import { formatRupiah } from '../../lib/PortalData'
import { api } from '../../Services'
import AdminPage, { ADMIN_FIELD } from './AdminPage'
import { useAdminData } from './AdminDataContext'
import FinanceReportsNav from './FinanceReportsNav'

type InvoiceForm = { learnerId: string; period: string; amount: string; billingType: 'Harian' | 'Mingguan' | 'Bulanan'; dueDate: string }
type Recurring = { id: string; scope: 'all' | 'student'; studentId?: string | null; studentName?: string | null; billingType: 'Harian' | 'Mingguan' | 'Bulanan'; amount: number; anchorDate: string; nextDueDate: string; active: boolean }

const emptyForm: InvoiceForm = { learnerId: '', period: '', amount: '', billingType: 'Bulanan', dueDate: '' }

export default function FinancePage() {
  const { data, addInvoice, addInvoicesBulk, updateInvoice, removeInvoice, toggleInvoice, message, setMessage } = useAdminData()
  const [range, setRange] = useState('Semua periode')
  const [form, setForm] = useState<InvoiceForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [target, setTarget] = useState<'all' | 'one'>('all')
  const [autoNext, setAutoNext] = useState(true)
  const [recurring, setRecurring] = useState<Recurring[]>([])
  const [recurringLoading, setRecurringLoading] = useState(true)
  const income = data.invoices.filter((invoice) => invoice.status === 'Lunas').reduce((sum, item) => sum + item.amount, 0)
  const expenses = (data.expenses ?? []).reduce((sum, item) => sum + item.amount, 0)
  const invoices = data.invoices.filter((invoice) => range === 'Semua periode' || invoice.period === range)
  const periods = [...new Set(data.invoices.map((invoice) => invoice.period))]

  async function loadRecurring() {
    setRecurringLoading(true)
    try {
      setRecurring(await api.getRecurringInvoices())
    } catch {
      // jangan timpa pesan aksi utama
    } finally {
      setRecurringLoading(false)
    }
  }

  useEffect(() => { void loadRecurring() }, [data.invoices.length, message])

  function resetForm() {
    setEditingId(null)
    setForm((current) => ({ ...emptyForm, learnerId: current.learnerId || data.learners[0]?.id || '' }))
  }

  function startEdit(id: string) {
    const invoice = data.invoices.find((item) => item.id === id)
    if (!invoice) return
    setEditingId(id)
    setTarget('one')
    setForm({
      learnerId: invoice.learnerId,
      period: invoice.period,
      amount: String(invoice.amount),
      billingType: invoice.billingType ?? 'Bulanan',
      dueDate: invoice.dueDate ?? '',
    })
  }

  async function submitInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const base = {
      period: form.period,
      amount: Number(form.amount),
      billingType: form.billingType,
      dueDate: form.dueDate,
    }
    let ok = false
    if (editingId) {
      ok = await updateInvoice(editingId, { ...base, learnerId: form.learnerId || data.learners[0]?.id || '' })
    } else if (target === 'all') {
      ok = await addInvoicesBulk({ scope: 'all', ...base, recurring: autoNext })
    } else {
      ok = await addInvoice({ ...base, learnerId: form.learnerId || data.learners[0]?.id || '', recurring: autoNext })
    }
    if (ok) {
      setEditingId(null)
      setForm({ ...emptyForm, learnerId: form.learnerId || data.learners[0]?.id || '' })
      void loadRecurring()
    }
  }

  async function toggleRecurring(item: Recurring) {
    try {
      await api.toggleRecurringInvoice(item.id, !item.active)
      setMessage(item.active ? 'Tagihan otomatis dinonaktifkan.' : 'Tagihan otomatis diaktifkan.')
      await loadRecurring()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal mengubah tagihan otomatis.')
    }
  }

  async function runNow() {
    try {
      const result = await api.runRecurringInvoices()
      setMessage(result.created > 0 ? `Tagihan otomatis dibuat: ${result.created} tagihan.` : 'Tidak ada tagihan otomatis baru yang perlu dibuat.')
      await loadRecurring()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal menjalankan tagihan otomatis.')
    }
  }

  return (
    <AdminPage title="Pemasukan" description="Buat, ubah, hapus, dan verifikasi tagihan siswa.">
      <div className="space-y-6">
        <FinanceReportsNav />
        <div className="grid gap-4 sm:grid-cols-3">
          <article className="sk-app-stat p-5"><p className="text-sm text-slate-600">Pemasukan lunas</p><p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(income)}</p></article>
          <article className="sk-app-stat p-5"><p className="text-sm text-slate-600">Pengeluaran</p><p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(expenses)}</p></article>
          <article className="sk-app-stat p-5"><p className="text-sm text-slate-600">Saldo tercatat</p><p className="mt-2 text-2xl font-bold tracking-tight">{formatRupiah(income - expenses)}</p></article>
        </div>

        <form onSubmit={submitInvoice} className="p-5 sm:p-6">
          <h2>{editingId ? 'Ubah tagihan' : 'Input pemasukan'}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {editingId
              ? 'Perbarui data tagihan siswa yang dipilih.'
              : 'Pilih jenis tagihan harian, mingguan, atau bulanan. Untuk target semua siswa, tagihan dibuat otomatis untuk setiap siswa dengan nominal yang sama.'}
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {!editingId && (
              <label className="block text-sm font-medium">Terapkan untuk
                <select value={target} onChange={(event) => setTarget(event.target.value as 'all' | 'one')} className={ADMIN_FIELD}>
                  <option value="all">Semua siswa (otomatis)</option>
                  <option value="one">Satu siswa</option>
                </select>
              </label>
            )}
            {(editingId || target === 'one') && (
              <label className="block text-sm font-medium">Siswa
                <select value={form.learnerId || data.learners[0]?.id || ''} onChange={(event) => setForm((current) => ({ ...current, learnerId: event.target.value }))} required className={ADMIN_FIELD}>
                  {data.learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.name}</option>)}
                </select>
              </label>
            )}
            <label className="block text-sm font-medium">Jenis tagihan
              <select value={form.billingType} onChange={(event) => setForm((current) => ({ ...current, billingType: event.target.value as InvoiceForm['billingType'] }))} className={ADMIN_FIELD}>
                <option value="Harian">Harian</option>
                <option value="Mingguan">Mingguan</option>
                <option value="Bulanan">Bulanan</option>
              </select>
            </label>
            <label className="block text-sm font-medium">Periode<input value={form.period} onChange={(event) => setForm((current) => ({ ...current, period: event.target.value }))} required placeholder={form.billingType === 'Harian' ? '22 Des 2026' : form.billingType === 'Mingguan' ? 'Minggu 1 Jan 2027' : 'Januari 2027'} className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Jatuh tempo (opsional)<input value={form.dueDate} onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))} type="date" className={ADMIN_FIELD} /></label>
            <label className="block text-sm font-medium">Nominal per siswa (rupiah)<input value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} type="number" min="1000" step="1000" required className={ADMIN_FIELD} /></label>
            {!editingId && (
              <label className="flex items-start gap-3 rounded-lg border border-amber-900/15 bg-[#fffdf8] px-3 py-3 text-sm sm:col-span-2 xl:col-span-3">
                <input type="checkbox" checked={autoNext} onChange={(event) => setAutoNext(event.target.checked)} className="mt-1 size-4" />
                <span>
                  <span className="font-medium text-slate-900">Buat otomatis untuk periode berikutnya</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-600">Sistem akan membuat tagihan {form.billingType.toLowerCase()} berikutnya secara otomatis sesuai nominal ini, jadi admin tidak perlu input berulang.</span>
                </span>
              </label>
            )}
            <div className="flex items-end gap-2">
              <button type="submit" disabled={!data.learners.length} className="rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50">{editingId ? 'Simpan perubahan' : target === 'all' ? 'Buat tagihan semua siswa' : 'Simpan tagihan'}</button>
              {editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Batal</button>}
            </div>
          </div>
          {!editingId && target === 'all' && <p className="mt-4 text-xs leading-5 text-slate-500">Sistem akan melewati siswa yang sudah memiliki tagihan dengan jenis dan periode yang sama.</p>}
        </form>

        <section className="overflow-hidden p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2>Tagihan otomatis</h2>
              <p className="mt-1 text-sm text-slate-600">Aturan yang akan membuat tagihan periode berikutnya secara otomatis.</p>
            </div>
            <button type="button" onClick={() => { void runNow() }} className="rounded-lg border border-emerald-900/25 bg-[#fffdf5] px-3 py-2 text-sm font-semibold text-emerald-900">Buat tagihan jatuh tempo sekarang</button>
          </div>
          {recurringLoading ? <p className="pt-4 text-sm text-slate-600">Memuat pengaturan tagihan otomatis...</p> : recurring.length === 0 ? (
            <p className="pt-4 text-sm text-slate-600">Belum ada aturan tagihan otomatis. Centang opsi otomatis saat membuat tagihan.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-amber-900/10">
              {recurring.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{item.scope === 'all' ? 'Semua siswa' : item.studentName ?? 'Satu siswa'} · {item.billingType}</p>
                    <p className="mt-1 text-xs text-slate-600">{formatRupiah(item.amount)} per siswa · tagihan berikutnya: {item.nextDueDate}</p>
                  </div>
                  <button type="button" onClick={() => { void toggleRecurring(item) }} className={`rounded border px-3 py-2 text-xs font-semibold ${item.active ? 'border-emerald-800 text-emerald-900' : 'border-slate-300 text-slate-700'}`}>{item.active ? 'Aktif' : 'Nonaktif'}</button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div><h2>Data pemasukan</h2><p className="mt-1 text-sm text-slate-600">Perbarui status, ubah, atau hapus tagihan.</p></div>
            <label className="flex flex-wrap items-center gap-2 text-sm font-medium">Periode<select value={range} onChange={(event) => setRange(event.target.value)} className="rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2"><option>Semua periode</option>{periods.map((period) => <option key={period}>{period}</option>)}</select></label>
          </div>
          <div className="divide-y divide-slate-200">
            {invoices.map((invoice) => {
              const learner = data.learners.find((item) => item.id === invoice.learnerId)
              return (
                <article key={invoice.id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{learner?.name ?? 'Siswa'} · {invoice.period}</p>
                    <p className="text-sm">{formatRupiah(invoice.amount)}</p>
                    <p className="mt-1 text-xs text-slate-600">Jenis: {invoice.billingType ?? 'Bulanan'}{invoice.dueDate ? ` · Jatuh tempo: ${invoice.dueDate}` : ''}</p>
                    <p className="mt-1 text-xs text-slate-600">Metode: {invoice.paymentMethod ?? 'Belum dipilih'}</p>
                    {invoice.paymentProof && (
                      <a href={invoice.paymentProof} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-emerald-900 underline underline-offset-2">
                        <img src={invoice.paymentProof} alt={`Bukti pembayaran ${learner?.name ?? 'siswa'}`} className="h-12 w-12 rounded border border-amber-900/20 object-cover" />
                        Lihat bukti pembayaran
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => { void toggleInvoice(invoice.id) }} className="rounded border border-emerald-800 px-3 py-2 text-xs font-semibold">{invoice.status}</button>
                    <button type="button" onClick={() => startEdit(invoice.id)} className="rounded border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">Ubah</button>
                    <button type="button" onClick={() => { if (editingId === invoice.id) resetForm(); void removeInvoice(invoice.id) }} className="rounded border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-700">Hapus</button>
                  </div>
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
