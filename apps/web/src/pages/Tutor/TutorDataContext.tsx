import { createContext, useContext, type ReactNode } from 'react'
import { api } from '../../Services'
import { getSession } from '../../lib/Auth'
import { usePortalData } from '../../lib/usePortalData'
import type { PortalData } from '../../lib/PortalData'

type AttendanceRecord = { learnerId: string; status: 'Hadir' | 'Tidak hadir' }

type TutorDataValue = {
  data: PortalData
  lessons: PortalData['lessons']
  learners: PortalData['learners']
  notes: PortalData['notes']
  grades: NonNullable<PortalData['grades']>
  attendance: PortalData['attendance']
  message: string
  loading: boolean
  refresh: () => Promise<void>
  recordClassAttendance: (lessonId: string, date: string, records: AttendanceRecord[]) => Promise<void>
  addLearningNote: (learnerId: string, text: string) => Promise<boolean>
  addGrade: (learnerId: string, lessonId: string, assessment: string, score: number, date: string) => Promise<boolean>
}

const TutorDataContext = createContext<TutorDataValue | null>(null)

export function TutorDataProvider({ children }: { children: ReactNode }) {
  const session = getSession()
  const { data, message, setMessage, loading, refresh, submit } = usePortalData('Gagal memuat data tutor.')

  const lessons = data.lessons.filter((lesson) => lesson.tutor === session?.name)
  const levels = new Set(lessons.map((lesson) => lesson.level))
  const learners = data.learners.filter((learner) => levels.has(learner.level) || learner.level === 'Belum dipilih')
  const lessonIds = new Set(lessons.map((lesson) => lesson.id))
  const attendance = data.attendance.filter((record) => lessonIds.has(record.lessonId))
  const learnerIds = new Set(learners.map((learner) => learner.id))
  const notes = data.notes.filter((note) => learnerIds.has(note.learnerId))
  const grades = (data.grades ?? []).filter((grade) => learnerIds.has(grade.learnerId))

  async function recordClassAttendance(lessonId: string, date: string, records: AttendanceRecord[]) {
    const lesson = lessons.find((item) => item.id === lessonId)
    const roster = learners.filter((learner) => learner.level === lesson?.level || learner.level === 'Belum dipilih')
    const rosterIds = new Set(roster.map((learner) => learner.id))
    const validRecords = records.filter((record) => rosterIds.has(record.learnerId))
    if (!lessonIds.has(lessonId) || !lesson || !date || validRecords.length !== roster.length) {
      setMessage('Pilih kelas dan tanggal, lalu lengkapi status kehadiran seluruh siswa.')
      return
    }
    await submit(
      () => api.saveAttendance({ lessonId, date, records: validRecords }),
      `Absensi ${lesson.subject} untuk ${validRecords.length} siswa tersimpan.`,
      'Gagal menyimpan absensi.',
    )
  }

  async function addLearningNote(learnerId: string, text: string) {
    const cleanText = text.trim()
    if (!learnerIds.has(learnerId) || !cleanText) {
      setMessage('Pilih siswa dari kelas yang Anda ajar dan isi catatannya.')
      return false
    }
    return submit(
      () => api.addNote({ learnerId, text: cleanText }),
      'Catatan belajar tersimpan dan akan terlihat di portal siswa.',
      'Gagal menyimpan catatan.',
    )
  }

  async function addGrade(learnerId: string, lessonId: string, assessment: string, score: number, date: string) {
    const learner = learners.find((item) => item.id === learnerId)
    return submit(
      () => api.addGrade({ learnerId, lessonId, assessment: assessment.trim(), score, date }),
      `Nilai ${learner?.name ?? 'siswa'} tersimpan dan dapat dilihat di akun siswa.`,
      'Gagal menyimpan nilai.',
    )
  }

  return <TutorDataContext.Provider value={{ data, lessons, learners, notes, grades, attendance, message, loading, refresh, recordClassAttendance, addLearningNote, addGrade }}>{children}</TutorDataContext.Provider>
}

export function useTutorData() {
  const context = useContext(TutorDataContext)
  if (!context) throw new Error('useTutorData harus dipakai di dalam TutorDataProvider.')
  return context
}