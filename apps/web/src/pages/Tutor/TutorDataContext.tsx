import { createContext, useContext, useState, type ReactNode } from 'react'
import { getSession } from '../../lib/Auth'
import { getPortalData, savePortalData, type PortalData } from '../../lib/PortalData'

type TutorDataValue = {
  data: PortalData
  lessons: PortalData['lessons']
  learners: PortalData['learners']
  notes: PortalData['notes']
  grades: NonNullable<PortalData['grades']>
  attendance: PortalData['attendance']
  message: string
  recordClassAttendance: (lessonId: string, date: string, records: { learnerId: string; status: 'Hadir' | 'Tidak hadir' }[]) => void
  addLearningNote: (learnerId: string, text: string) => boolean
  addGrade: (learnerId: string, lessonId: string, assessment: string, score: number, date: string) => boolean
}

const TutorDataContext = createContext<TutorDataValue | null>(null)

export function TutorDataProvider({ children }: { children: ReactNode }) {
  const session = getSession()
  const [data, setData] = useState<PortalData>(() => getPortalData(session))
  const [message, setMessage] = useState('')
  const lessons = data.lessons.filter((lesson) => lesson.tutor === session?.name)
  const levels = new Set(lessons.map((lesson) => lesson.level))
  const learners = data.learners.filter((learner) => levels.has(learner.level) || learner.level === 'Belum dipilih')
  const lessonIds = new Set(lessons.map((lesson) => lesson.id))
  const attendance = data.attendance.filter((record) => lessonIds.has(record.lessonId))
  const learnerIds = new Set(learners.map((learner) => learner.id))
  const notes = data.notes.filter((note) => learnerIds.has(note.learnerId))
  const grades = (data.grades ?? []).filter((grade) => learnerIds.has(grade.learnerId))

  function commit(next: PortalData) {
    setData(next)
    savePortalData(next)
  }

  function recordClassAttendance(lessonId: string, date: string, records: { learnerId: string; status: 'Hadir' | 'Tidak hadir' }[]) {
    const lesson = lessons.find((item) => item.id === lessonId)
    const roster = learners.filter((learner) => learner.level === lesson?.level || learner.level === 'Belum dipilih')
    const rosterIds = new Set(roster.map((learner) => learner.id))
    const validRecords = records.filter((record) => rosterIds.has(record.learnerId) && learnerIds.has(record.learnerId))
    if (!lessonIds.has(lessonId) || !lesson || !date || validRecords.length !== roster.length) {
      setMessage('Pilih kelas dan tanggal, lalu lengkapi status kehadiran seluruh siswa.')
      return
    }
    const filtered = data.attendance.filter((record) => record.lessonId !== lessonId || record.date !== date)
    commit({ ...data, attendance: [...filtered, ...validRecords.map((record) => ({ ...record, lessonId, date }))] })
    setMessage(`Absensi ${lesson.subject} untuk ${validRecords.length} siswa tersimpan.`)
  }

  function addLearningNote(learnerId: string, text: string) {
    const cleanText = text.trim()
    if (!learnerIds.has(learnerId) || !cleanText) {
      setMessage('Pilih siswa dari kelas yang Anda ajar dan isi catatannya.')
      return false
    }
    commit({
      ...data,
      notes: [{ id: `note-${Date.now()}`, learnerId, date: new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }), text: cleanText }, ...data.notes],
    })
    setMessage('Catatan belajar tersimpan dan akan terlihat di portal siswa.')
    return true
  }

  function addGrade(learnerId: string, lessonId: string, assessment: string, score: number, date: string) {
    const lesson = lessons.find((item) => item.id === lessonId)
    const learner = learners.find((item) => item.id === learnerId)
    const cleanAssessment = assessment.trim()
    if (!lesson || !learner || (learner.level !== lesson.level && learner.level !== 'Belum dipilih') || !cleanAssessment || !Number.isFinite(score) || score < 0 || score > 100 || !date) {
      setMessage('Lengkapi kelas, siswa, penilaian, tanggal, dan nilai 0–100.')
      return false
    }
    const nextGrade = { id: `grade-${Date.now()}`, learnerId, lessonId, assessment: cleanAssessment, score, date }
    commit({ ...data, grades: [nextGrade, ...(data.grades ?? [])] })
    setMessage(`Nilai ${learner.name} tersimpan dan dapat dilihat di akun siswa.`)
    return true
  }

  return <TutorDataContext.Provider value={{ data, lessons, learners, notes, grades, attendance, message, recordClassAttendance, addLearningNote, addGrade }}>{children}</TutorDataContext.Provider>
}

export function useTutorData() {
  const context = useContext(TutorDataContext)
  if (!context) throw new Error('useTutorData harus dipakai di dalam TutorDataProvider.')
  return context
}
