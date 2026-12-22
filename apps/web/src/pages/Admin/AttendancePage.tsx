import { useState } from 'react'
import AdminPage from './AdminPage'
import { useAdminData } from './AdminDataContext'
import StudentAttendanceNav from './StudentAttendanceNav'

export default function AttendancePage() {
  const { data, resetDemoData } = useAdminData()
  const [query, setQuery] = useState('')
  const records = data.attendance.filter((record) => {
    const learner = data.learners.find((item) => item.id === record.learnerId)
    const lesson = data.lessons.find((item) => item.id === record.lessonId)
    const text = `${learner?.name ?? ''} ${lesson?.subject ?? ''} ${record.status}`.toLowerCase()
    return text.includes(query.trim().toLowerCase())
  }).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

  return (
    <AdminPage title="Absensi" description="Pantau catatan kehadiran yang diisi tutor.">
      <div className="space-y-6">
        <StudentAttendanceNav />
        <section className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4"><h2>Riwayat kehadiran</h2><p className="mt-1 text-sm text-slate-600">Daftar ini mengikuti absensi kelas dan siswa.</p></div>
          <label className="block border-b border-slate-200 px-5 py-4 text-sm font-medium">Cari nama, mata pelajaran, atau status<input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Contoh: Nadia, Matematika, Izin" className="mt-1 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5" /></label>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead><tr><th className="px-5 py-3">Tanggal</th><th className="px-5 py-3">Siswa</th><th className="px-5 py-3">Kelas</th><th className="px-5 py-3">Tutor</th><th className="px-5 py-3">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-200">
                {records.map((record, index) => {
                  const learner = data.learners.find((item) => item.id === record.learnerId)
                  const lesson = data.lessons.find((item) => item.id === record.lessonId)
                  return <tr key={`${record.lessonId}-${record.learnerId}-${record.date ?? index}`}><td className="px-5 py-4">{record.date || 'Tanggal tidak dicatat'}</td><th className="px-5 py-4 font-semibold">{learner?.name}</th><td className="px-5 py-4">{lesson?.subject} - {lesson?.level}</td><td className="px-5 py-4">{lesson?.tutor}</td><td className="px-5 py-4"><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold">{record.status}</span></td></tr>
                })}
                {records.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-9 text-center text-slate-600">
                    {query.trim()
                      ? 'Tidak ada absensi yang cocok dengan pencarian.'
                      : data.attendance.length === 0
                        ? <div><p>Data absensi di browser ini kosong.</p><button type="button" onClick={resetDemoData} className="mt-3 rounded-lg border border-amber-900 bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-200">Pulihkan data demo</button></div>
                        : 'Belum ada catatan kehadiran yang cocok.'}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminPage>
  )
}
