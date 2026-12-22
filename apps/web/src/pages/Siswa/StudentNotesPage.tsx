import { useStudentData } from './StudentDataContext'

export default function StudentNotesPage() {
  const { notes } = useStudentData()
  return (
    <section className="mt-6 p-5 sm:p-6">
      <h2>Catatan perkembangan</h2>
      <p className="mt-1 text-sm text-slate-600">Catatan yang dibagikan tutor tentang kegiatan belajar.</p>
      <div className="mt-4 divide-y divide-slate-200">
        {notes.map((note) => (
          <article key={note.id} className="py-4">
            <p className="text-xs font-semibold text-emerald-900">{note.date}</p>
            <p className="mt-2 leading-7 text-slate-700">{note.text}</p>
          </article>
        ))}
        {notes.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada catatan. Tutor akan menambahkan laporan setelah kelas.</p>}
      </div>
    </section>
  )
}
