import { useState } from 'react'
import { useTutorData } from './TutorDataContext'
import TutorNoteComposer from '../../components/TutorNoteComposer'

export default function TutorNotesPage() {
  const { learners, notes } = useTutorData()
  const [learnerFilter, setLearnerFilter] = useState('Semua siswa')
  const visibleNotes = notes.filter((note) => learnerFilter === 'Semua siswa' || note.learnerId === learnerFilter)
  const groupedNotes = visibleNotes.reduce<Record<string, typeof visibleNotes>>((groups, note) => {
    const learner = learners.find((item) => item.id === note.learnerId)
    const category = learner?.level || 'Kelas belum dipilih'
    if (!groups[category]) groups[category] = []
    groups[category].push(note)
    return groups
  }, {})
  const categories = Object.entries(groupedNotes).sort(([a], [b]) => a.localeCompare(b, 'id'))

  return (
    <div className="mt-6 space-y-6">
      <TutorNoteComposer />
      <section className="p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2>Catatan perkembangan</h2><p className="mt-1 text-sm text-slate-600">Riwayat catatan yang dibagikan kepada siswa.</p></div>
          <label className="flex flex-wrap items-center gap-2 text-sm font-medium">Tampilkan catatan
            <select value={learnerFilter} onChange={(event) => setLearnerFilter(event.currentTarget.value)} className="rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2">
              <option value="Semua siswa">Semua siswa</option>
              {learners.map((learner) => <option key={learner.id} value={learner.id}>{learner.name}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 space-y-3">
          {categories.map(([category, categoryNotes]) => (
            <details key={category} className="overflow-hidden rounded border border-amber-900/25 bg-[#fffdf5]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-slate-800 marker:hidden">
                <span>{category}</span>
                <span className="rounded-full border border-amber-900/20 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-600">{categoryNotes.length} catatan</span>
              </summary>
              <div className="divide-y divide-amber-900/10 border-t border-amber-900/15 px-4">
                {categoryNotes.map((note) => (
                  <article key={note.id} className="py-4">
                    <p className="text-xs font-semibold text-emerald-900">{learners.find((learner) => learner.id === note.learnerId)?.name ?? 'Siswa'} - {note.date}</p>
                    <p className="mt-2 leading-7 text-slate-700">{note.text}</p>
                  </article>
                ))}
              </div>
            </details>
          ))}
          {categories.length === 0 && <p className="py-5 text-sm text-slate-600">Belum ada catatan untuk pilihan ini.</p>}
        </div>
      </section>

    </div>
  )
}
