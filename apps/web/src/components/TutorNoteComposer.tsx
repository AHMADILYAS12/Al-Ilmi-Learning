import { useState, type FormEvent } from 'react'
import { useTutorData } from '../pages/Tutor/TutorDataContext'

export default function TutorNoteComposer() {
  const { learners, addLearningNote } = useTutorData()
  const [learnerId, setLearnerId] = useState(learners[0]?.id ?? '')
  const [text, setText] = useState('')
  const learner = learners.find((item) => item.id === learnerId)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!await addLearningNote(learnerId, text)) return
    setText('')
  }

  return (
    <form onSubmit={submit} className="p-5 sm:p-6">
      <h2>Kirim catatan belajar</h2>
      <p className="mt-1 text-sm text-slate-600">Catatan muncul pada menu Catatan di akun siswa yang dipilih.</p>
      <label className="mt-4 block text-sm font-medium">Pilih siswa
        <select value={learnerId} onChange={(event) => setLearnerId(event.currentTarget.value)} required disabled={!learners.length} className="mt-1 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5 disabled:opacity-60">
          {learners.map((item) => <option key={item.id} value={item.id}>{item.name} - {item.level}</option>)}
        </select>
      </label>
      {learner ? (
        <div className="mt-3 rounded border border-amber-900/20 bg-[#fffdf5] px-3 py-2.5 text-sm">
          <p className="text-xs font-semibold text-slate-600">Akun penerima</p>
          <p className="mt-1 break-all font-semibold text-slate-900">{learner.email}</p>
        </div>
      ) : <p className="mt-3 rounded border border-amber-900/20 bg-amber-50 px-3 py-2.5 text-sm text-slate-700">Belum ada siswa pada kelas yang Anda ampu.</p>}
      <label className="mt-3 block text-sm font-medium">Catatan belajar
        <textarea value={text} onChange={(event) => setText(event.currentTarget.value)} required rows={5} placeholder="Tuliskan materi yang dipelajari dan perkembangan siswa." className="mt-1 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5" />
      </label>
      <button type="submit" disabled={!learner || !text.trim()} className="sk-btn sk-btn-pensil mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">Kirim ke akun siswa</button>
    </form>
  )
}
