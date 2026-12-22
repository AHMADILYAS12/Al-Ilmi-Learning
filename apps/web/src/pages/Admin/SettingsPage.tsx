import AdminPage from './AdminPage'
import { useAdminData } from './AdminDataContext'
import AccountSettingsPanel from '../../components/AccountSettingsPanel'
import BackupDataPanel from '../../components/BackupDataPanel'

export default function SettingsPage() {
  const { resetDemoData, data } = useAdminData()

  return (
    <AdminPage title="Pengaturan" description="Pengaturan akun dan data portal.">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-2"><AccountSettingsPanel role="admin" /></div>
        <section className="p-5 sm:p-6">
          <h2>Data portal</h2>
          <p className="mt-3 leading-7 text-slate-700">Data admin, siswa, jadwal, keuangan, absensi, nilai, dan catatan disimpan di database melalui API.</p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3"><dt className="text-sm text-slate-600">Siswa</dt><dd className="mt-1 font-semibold">{data.learners.length}</dd></div>
            <div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3"><dt className="text-sm text-slate-600">Jadwal</dt><dd className="mt-1 font-semibold">{data.lessons.length}</dd></div>
          </dl>
        </section>
        <section className="p-5 sm:p-6">
          <h2>Reset data contoh</h2>
          <p className="mt-3 leading-7 text-slate-700">Mengembalikan data demo ke kondisi awal di database. Gunakan hanya untuk kebutuhan pengujian.</p>
          <button type="button" onClick={() => { void resetDemoData() }} className="mt-5 cursor-pointer rounded-lg border border-rose-400 px-4 py-2.5 text-sm font-semibold text-rose-900 hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Reset data portal</button>
        </section>
        <div className="lg:col-span-2"><BackupDataPanel role="admin" /></div>
      </div>
    </AdminPage>
  )
}
