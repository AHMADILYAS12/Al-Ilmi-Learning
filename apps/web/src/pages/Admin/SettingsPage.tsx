import AdminPage from './AdminPage'
import { useAdminData } from './AdminDataContext'
import AccountSettingsPanel from '../../components/AccountSettingsPanel'
import BackupDataPanel from '../../components/BackupDataPanel'
import AuditLogPanel from './AuditLogPanel'
import type { PortalData } from '../../lib/PortalData'

const ringkasan = [
  { label: 'Siswa', value: (data: PortalData) => data.learners.length },
  { label: 'Jadwal', value: (data: PortalData) => data.lessons.length },
  { label: 'Tagihan', value: (data: PortalData) => data.invoices.length },
  { label: 'Pengeluaran', value: (data: PortalData) => (data.expenses ?? []).length },
]

export default function SettingsPage() {
  const { resetDemoData, data } = useAdminData()

  return (
    <AdminPage title="Pengaturan" description="Pengaturan akun, keamanan, dan data portal.">
      <div className="sk-settings mx-auto max-w-6xl space-y-6">
        <AccountSettingsPanel role="admin" />

        <div className="grid items-stretch gap-6 xl:grid-cols-2">
          <section className="flex flex-col p-5 sm:p-6">
            <div className="sk-app-settings-head">
              <div>
                <p className="sk-app-kicker">Data</p>
                <h2>Ringkasan data portal</h2>
                <p>Data operasional disimpan di database melalui API. Gunakan ringkasan ini untuk memastikan data utama tersedia.</p>
              </div>
            </div>
            <dl className="mt-5 grid flex-1 content-start gap-3 sm:grid-cols-2">
              {ringkasan.map((item) => (
                <div key={item.label} className="sk-app-tile p-4">
                  <dt className="sk-tile-label text-xs font-semibold sm:text-sm">{item.label}</dt>
                  <dd className="mt-1.5 text-xl font-bold tracking-tight text-[#1f2f44] tabular-nums sm:mt-2 sm:text-2xl">{item.value(data)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="flex flex-col p-5 sm:p-6">
            <div className="sk-app-settings-head">
              <div>
                <p className="sk-app-kicker">Pemeliharaan</p>
                <h2>Reset data contoh</h2>
                <p>Mengembalikan data demo ke kondisi awal di database. Tindakan ini hanya untuk kebutuhan pengujian.</p>
              </div>
            </div>
            <div className="mt-5 flex flex-1 flex-col justify-between rounded-lg border border-rose-300/70 bg-rose-50/60 p-4">
              <div>
                <p className="text-sm font-semibold text-[#9f1239]">Sebelum melanjutkan</p>
                <p className="sk-tile-sub mt-1">Pastikan tidak ada data uji penting yang masih dibutuhkan, karena data contoh akan dibuat ulang.</p>
              </div>
              <button type="button" onClick={() => { void resetDemoData() }} className="mt-4 inline-flex w-fit cursor-pointer items-center rounded-lg border border-rose-400 bg-white/85 px-4 py-2.5 text-sm font-semibold text-[#9f1239] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9f1239]">Reset data portal</button>
            </div>
          </section>
        </div>

        <BackupDataPanel role="admin" />
        <AuditLogPanel />
      </div>
    </AdminPage>
  )
}
