import { pool } from '../db.js'

function deny(status, message) {
  throw Object.assign(new Error(message), { status })
}

export async function assertTutorScope(tutorUserId, { lessonId, learnerId }, client = pool) {
  const tutor = await client.query('SELECT id FROM tutors WHERE user_id = $1', [tutorUserId])
  if (!tutor.rowCount) deny(403, 'Akun tutor tidak ditemukan.')
  const tutorId = tutor.rows[0].id

  if (lessonId) {
    const lesson = await client.query('SELECT id, level, tutor_id FROM lessons WHERE id = $1', [lessonId])
    if (!lesson.rowCount) deny(404, 'Jadwal tidak ditemukan.')
    if (lesson.rows[0].tutor_id !== tutorId) deny(403, 'Jadwal ini bukan milik akun tutor Anda.')

    if (learnerId) {
      const access = await client.query(
        `SELECT 1 FROM enrollments e WHERE e.student_id = $1 AND e.lesson_id = $2
         UNION
         SELECT 1 FROM students s WHERE s.id = $1 AND (s.level = $3 OR s.level = 'Belum dipilih')
         LIMIT 1`,
        [learnerId, lessonId, lesson.rows[0].level],
      )
      if (!access.rowCount) deny(403, 'Siswa ini tidak terdaftar pada jadwal Anda.')
    }
    return tutorId
  }

  if (learnerId) {
    const access = await client.query(
      `SELECT 1 FROM enrollments e JOIN lessons l ON l.id = e.lesson_id
       WHERE e.student_id = $1 AND l.tutor_id = $2
       UNION
       SELECT 1 FROM students s JOIN lessons l ON l.level = s.level OR s.level = 'Belum dipilih'
       WHERE s.id = $1 AND l.tutor_id = $2
       LIMIT 1`,
      [learnerId, tutorId],
    )
    if (!access.rowCount) deny(403, 'Siswa ini bukan bagian dari kelas Anda.')
  }

  return tutorId
}
