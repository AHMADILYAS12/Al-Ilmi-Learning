import AdminPage from './AdminPage'
import { useAdminData } from './AdminDataContext'
import AccountSettingsPanel from '../../components/AccountSettingsPanel'

export default function SettingsPage() {
  const { resetDemoData, data } = useAdminData()

  return (
    <AdminPage title="Pengaturan" description="Informasi penyimpanan dan pengelolaan data demo.">
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-2"><AccountSettingsPanel role="admin" /></div>
        <section className="p-5 sm:p-6"><h2>Penyimpanan data</h2><p className="mt-3 leading-7 text-slate-700">Portal memakai localStorage pada browser ini. Perubahan tidak tersinkron ke perangkat lain. Akun demo juga disimpan lokal, sehingga backend dan penyimpanan aman diperlukan sebelum dipakai untuk data operasional.</p><dl className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3"><dt className="text-sm text-slate-600">Siswa</dt><dd className="mt-1 font-semibold">{data.learners.length}</dd></div><div className="rounded border border-amber-900/20 bg-[#fffdf5] p-3"><dt className="text-sm text-slate-600">Jadwal</dt><dd className="mt-1 font-semibold">{data.lessons.length}</dd></div></dl></section>
        <section className="p-5 sm:p-6"><h2>Reset data contoh</h2><p className="mt-3 leading-7 text-slate-700">Mengembalikan siswa, jadwal, absensi, catatan, tagihan, dan pengeluaran ke data awal demo. Akun admin, tutor, dan siswa tidak ikut dihapus.</p><button type="button" onClick={resetDemoData} className="mt-5 rounded-lg border border-rose-400 px-4 py-2.5 text-sm font-semibold text-rose-900 hover:bg-rose-50">Reset data portal</button></section>
      </div>
    </AdminPage>
  )
}
