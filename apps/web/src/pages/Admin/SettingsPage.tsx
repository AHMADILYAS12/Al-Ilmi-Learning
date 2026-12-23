import AdminPage from './AdminPage'
import { useAdminData } from './AdminDataContext'
import AccountSettingsPanel from '../../components/AccountSettingsPanel'
import BackupDataPanel from '../../components/BackupDataPanel'
import AuditLogPanel from './AuditLogPanel'

export default function SettingsPage() {
  const { resetDemoData, data } = useAdminData()

  return (
    <AdminPage title="Pengaturan" description="Pengaturan akun, keamanan, dan data portal.">
      <div className="mx-auto max-w-7xl space-y-6">
        <AccountSettingsPanel role="admin" />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <section className="p-5 sm:p-6">
            <div className="border-b border-amber-900/10 pb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800">Data</p>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">Ringkasan data portal</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Data operasional disimpan di database melalui API. Gunakan ringkasan ini untuk memastikan data utama tersedia.</p>
            </div>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-3 sm:p-4"><dt className="text-xs text-slate-600 sm:text-sm">Siswa</dt><dd className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 sm:mt-2 sm:text-2xl">{data.learners.length}</dd></div>
              <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-3 sm:p-4"><dt className="text-xs text-slate-600 sm:text-sm">Jadwal</dt><dd className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 sm:mt-2 sm:text-2xl">{data.lessons.length}</dd></div>
              <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-3 sm:p-4"><dt className="text-xs text-slate-600 sm:text-sm">Tagihan</dt><dd className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 sm:mt-2 sm:text-2xl">{data.invoices.length}</dd></div>
              <div className="rounded-xl border border-amber-900/15 bg-[#fffdf8] p-3 sm:p-4"><dt className="text-xs text-slate-600 sm:text-sm">Pengeluaran</dt><dd className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 sm:mt-2 sm:text-2xl">{(data.expenses ?? []).length}</dd></div>
            </dl>
          </section>

          <section className="p-5 sm:p-6">
            <div className="border-b border-amber-900/10 pb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-800">Pemeliharaan</p>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">Reset data contoh</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Mengembalikan data demo ke kondisi awal di database. Tindakan ini hanya untuk kebutuhan pengujian.</p>
            </div>
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
              <p className="text-sm font-medium text-rose-950">Sebelum melanjutkan</p>
              <p className="mt-1 text-sm leading-6 text-rose-900/80">Pastikan tidak ada data uji penting yang masih dibutuhkan, karena data contoh akan dibuat ulang.</p>
              <button type="button" onClick={() => { void resetDemoData() }} className="mt-4 inline-flex cursor-pointer items-center rounded-lg border border-rose-400 bg-white px-4 py-2.5 text-sm font-semibold text-rose-900 shadow-sm transition hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Reset data portal</button>
            </div>
          </section>
        </div>

        <BackupDataPanel role="admin" />
        <AuditLogPanel />
      </div>
    </AdminPage>
  )
}
