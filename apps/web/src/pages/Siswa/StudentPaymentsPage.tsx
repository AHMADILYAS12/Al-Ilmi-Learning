import { useState } from 'react'
import { formatRupiah, type PaymentMethod } from '../../lib/PortalData'
import { useStudentData } from './StudentDataContext'

export default function StudentPaymentsPage() {
  const { invoices, confirmPayment } = useStudentData()
  const [methods, setMethods] = useState<Record<string, PaymentMethod | ''>>({})
  const unpaid = invoices.filter((invoice) => invoice.status !== 'Lunas').reduce((sum, invoice) => sum + invoice.amount, 0)

  return (
    <section className="mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2>Tagihan</h2>
          <p className="mt-1 text-sm text-slate-600">Pilih metode pembayaran saat mengirim konfirmasi.</p>
        </div>
        <p className="shrink-0 rounded-full border border-amber-900/25 bg-[#fffdf5] px-3 py-1.5 text-sm font-semibold text-amber-950">Belum lunas: {formatRupiah(unpaid)}</p>
      </div>
      <div className="mt-4 divide-y divide-slate-200">
        {invoices.map((invoice) => (
          <article key={invoice.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-800">Periode {invoice.period}</p>
              <p className="mt-1 text-sm text-slate-600">{formatRupiah(invoice.amount)} · {invoice.status}</p>
              <p className="mt-1 text-xs text-slate-600">Jenis: {invoice.billingType ?? 'Bulanan'}{invoice.dueDate ? ` - Jatuh tempo: ${invoice.dueDate}` : ''}</p>
              {invoice.paymentMethod && <p className="mt-1 text-xs font-medium text-emerald-900">Metode: {invoice.paymentMethod}</p>}
            </div>
            {invoice.status === 'Menunggu' && (
              <div className="flex flex-wrap items-end gap-2">
                <label className="text-xs font-semibold text-slate-700">Metode pembayaran
                  <select
                    value={methods[invoice.id] ?? ''}
                    onChange={(event) => {
                      const value = event.currentTarget.value as PaymentMethod | ''
                      setMethods((current) => ({ ...current, [invoice.id]: value }))
                    }}
                    className="mt-1 block min-h-10 rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2 text-sm"
                  >
                    <option value="">Pilih metode</option>
                    <option value="Cash">Cash</option>
                    <option value="Transfer rekening">TF via rekening</option>
                    <option value="E-wallet">TF via e-wallet</option>
                  </select>
                </label>
                <button
                  type="button"
                  disabled={!methods[invoice.id]}
                  onClick={() => {
                    const method = methods[invoice.id]
                    if (method) confirmPayment(invoice.id, method)
                  }}
                  className="rounded border border-emerald-900 bg-gradient-to-b from-emerald-700 to-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Kirim konfirmasi
                </button>
              </div>
            )}
          </article>
        ))}
        {invoices.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada tagihan untuk akun ini.</p>}
      </div>
    </section>
  )
}
