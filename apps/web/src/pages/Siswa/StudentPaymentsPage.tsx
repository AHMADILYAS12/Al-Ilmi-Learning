import { useState, type ChangeEvent } from 'react'
import { formatRupiah, type PaymentMethod } from '../../lib/PortalData'
import { useStudentData } from './StudentDataContext'

const PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp']

async function readPaymentProof(file: File): Promise<string> {
  if (!PROOF_TYPES.includes(file.type)) throw new Error('Gunakan bukti pembayaran berformat JPG, PNG, atau WebP.')
  if (file.size > 2 * 1024 * 1024) throw new Error('Ukuran bukti pembayaran maksimal 2 MB.')

  const source = await new Promise<HTMLImageElement>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Bukti pembayaran tidak dapat dibaca.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('File tersebut bukan gambar yang valid.'))
      image.onload = () => resolve(image)
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })

  const maxSide = 1600
  const scale = Math.min(1, maxSide / Math.max(source.naturalWidth, source.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(source.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(source.naturalHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Bukti pembayaran belum dapat diproses di perangkat ini.')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.82)
}

export default function StudentPaymentsPage() {
  const { invoices, confirmPayment } = useStudentData()
  const [methods, setMethods] = useState<Record<string, PaymentMethod | ''>>({})
  const [proofs, setProofs] = useState<Record<string, string>>({})
  const [proofNames, setProofNames] = useState<Record<string, string>>({})
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState('')
  const unpaid = invoices.filter((invoice) => invoice.status !== 'Lunas').reduce((sum, invoice) => sum + invoice.amount, 0)

  async function handleProofChange(invoiceId: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    try {
      const proof = await readPaymentProof(file)
      setProofs((current) => ({ ...current, [invoiceId]: proof }))
      setProofNames((current) => ({ ...current, [invoiceId]: file.name }))
      setLocalErrors((current) => ({ ...current, [invoiceId]: '' }))
    } catch (error) {
      setLocalErrors((current) => ({ ...current, [invoiceId]: error instanceof Error ? error.message : 'Bukti pembayaran tidak dapat diproses.' }))
    }
  }

  async function submit(invoiceId: string) {
    const method = methods[invoiceId]
    if (!method) return
    const proof = proofs[invoiceId]
    if (method !== 'Cash' && !proof) {
      setLocalErrors((current) => ({ ...current, [invoiceId]: 'Unggah bukti pembayaran untuk transfer rekening atau e-wallet.' }))
      return
    }
    setBusyId(invoiceId)
    setLocalErrors((current) => ({ ...current, [invoiceId]: '' }))
    try {
      await confirmPayment(invoiceId, method, proof)
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2>Tagihan</h2>
          <p className="mt-1 text-sm text-slate-600">Pilih metode pembayaran. Untuk transfer rekening/e-wallet, unggah bukti pembayaran.</p>
        </div>
        <p className="shrink-0 rounded-full border border-amber-900/25 bg-[#fffdf5] px-3 py-1.5 text-sm font-semibold text-amber-950">Belum lunas: {formatRupiah(unpaid)}</p>
      </div>
      <div className="mt-4 divide-y divide-slate-200">
        {invoices.map((invoice) => {
          const method = methods[invoice.id] ?? ''
          const needsProof = method === 'Transfer rekening' || method === 'E-wallet'
          const proof = proofs[invoice.id] || invoice.paymentProof
          return (
            <article key={invoice.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800">Periode {invoice.period}</p>
                <p className="mt-1 text-sm text-slate-600">{formatRupiah(invoice.amount)} · {invoice.status}</p>
                <p className="mt-1 text-xs text-slate-600">Jenis: {invoice.billingType ?? 'Bulanan'}{invoice.dueDate ? ` · Jatuh tempo: ${invoice.dueDate}` : ''}</p>
                {invoice.paymentMethod && <p className="mt-1 text-xs font-medium text-emerald-900">Metode: {invoice.paymentMethod}</p>}
                {proof && (
                  <a href={proof} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-emerald-900 underline underline-offset-2">
                    <img src={proof} alt={`Bukti pembayaran ${invoice.period}`} className="h-12 w-12 rounded border border-amber-900/20 object-cover" />
                    Lihat bukti pembayaran
                  </a>
                )}
              </div>
              {invoice.status === 'Menunggu' && (
                <div className="w-full max-w-sm space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">Metode pembayaran
                    <select
                      value={method}
                      onChange={(event) => {
                        const value = event.currentTarget.value as PaymentMethod | ''
                        setMethods((current) => ({ ...current, [invoice.id]: value }))
                        setLocalErrors((current) => ({ ...current, [invoice.id]: '' }))
                      }}
                      className="mt-1 block min-h-10 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2 text-sm"
                    >
                      <option value="">Pilih metode</option>
                      <option value="Cash">Cash</option>
                      <option value="Transfer rekening">TF via rekening</option>
                      <option value="E-wallet">TF via e-wallet</option>
                    </select>
                  </label>
                  {needsProof && (
                    <label className="block text-xs font-semibold text-slate-700">Bukti pembayaran
                      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { void handleProofChange(invoice.id, event) }} className="mt-1 block w-full text-sm text-slate-700 file:mr-3 file:rounded file:border file:border-amber-900/30 file:bg-[#fffdf5] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-800" />
                      <p className="mt-1 text-[11px] font-normal text-slate-500">JPG/PNG/WebP, maksimal 2 MB. {proofNames[invoice.id] ? `Dipilih: ${proofNames[invoice.id]}` : ''}</p>
                    </label>
                  )}
                  {localErrors[invoice.id] && <p className="text-xs text-rose-700">{localErrors[invoice.id]}</p>}
                  <button
                    type="button"
                    disabled={!method || busyId === invoice.id || (needsProof && !proofs[invoice.id] && !invoice.paymentProof)}
                    onClick={() => { void submit(invoice.id) }}
                    className="rounded border border-emerald-900 bg-gradient-to-b from-emerald-700 to-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyId === invoice.id ? 'Mengirim...' : 'Kirim konfirmasi'}
                  </button>
                </div>
              )}
            </article>
          )
        })}
        {invoices.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada tagihan untuk akun ini.</p>}
      </div>
    </section>
  )
}
