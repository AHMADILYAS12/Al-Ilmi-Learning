import { pool } from '../db.js'
import { hashPassword, newId } from '../lib/auth.js'
import { parseTimeRange } from '../lib/format.js'

export async function ensureDemoSeed() {
  if (process.env.DEMO_SEED !== 'true') return
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM users')
  if (rows[0].count > 0) return

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const admin = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'admin') RETURNING id`,
      [newId(), 'Admin Al-Ilmi', 'admin@alilmi.test', hashPassword(process.env.DEMO_ADMIN_PASSWORD ?? 'admin123')],
    )
    await client.query('INSERT INTO user_usernames (username, user_id) VALUES ($1,$2)', ['admin', admin.rows[0].id])
    const tutorUser = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'tutor') RETURNING id`,
      [newId(), 'Tutor Demo', 'tutor@alilmi.test', hashPassword(process.env.DEMO_TUTOR_PASSWORD ?? 'tutor123')],
    )
    await client.query('INSERT INTO user_usernames (username, user_id) VALUES ($1,$2)', ['tutor', tutorUser.rows[0].id])
    const tutor = await client.query(
      `INSERT INTO tutors (id, user_id) VALUES ($1,$2) RETURNING id`,
      [newId(), tutorUser.rows[0].id],
    )
    const nadiaUser = await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) VALUES ($1,$2,$3,$4,'siswa') RETURNING id`,
      [newId(), 'Nadia Putri', 'nadia@example.test', hashPassword(process.env.DEMO_SISWA_PASSWORD ?? 'siswa123')],
    )
    await client.query('INSERT INTO user_usernames (username, user_id) VALUES ($1,$2)', ['nadia', nadiaUser.rows[0].id])
    const nadia = await client.query(
      `INSERT INTO students (id, user_id, full_name, email, level) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [newId(), nadiaUser.rows[0].id, 'Nadia Putri', 'nadia@example.test', 'SD kelas 5'],
    )

    const classGroups = [
      { level: 'TK', day: 'Senin', time: '09.00-10.00', subject: 'Calistung' },
      { level: 'SD kelas 1', day: 'Senin', time: '10.30-11.30', subject: 'Matematika Dasar' },
      { level: 'SD kelas 2', day: 'Senin', time: '13.00-14.00', subject: 'Bahasa Indonesia' },
      { level: 'SD kelas 3', day: 'Selasa', time: '09.00-10.00', subject: 'Matematika' },
      { level: 'SD kelas 4', day: 'Selasa', time: '13.00-14.00', subject: 'IPA' },
      { level: 'SD kelas 5', day: 'Rabu', time: '13.00-14.00', subject: 'Matematika' },
      { level: 'SD kelas 6', day: 'Rabu', time: '15.00-16.00', subject: 'Bahasa Indonesia' },
      { level: 'SMP kelas 7', day: 'Kamis', time: '13.00-14.00', subject: 'Matematika' },
      { level: 'SMP kelas 8', day: 'Kamis', time: '15.00-16.00', subject: 'IPA' },
      { level: 'SMP kelas 9', day: 'Jumat', time: '13.00-14.00', subject: 'Bahasa Inggris' },
    ]

    const lessonIds = {}
    for (const group of classGroups) {
      const range = parseTimeRange(group.time)
      const { rows: lessonRows } = await client.query(
        `INSERT INTO lessons (id, day, start_time, end_time, level, subject, tutor_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [newId(), group.day, range.start, range.end, group.level, group.subject, tutor.rows[0].id],
      )
      lessonIds[group.level] = lessonRows[0].id
    }

    await client.query(
      `INSERT INTO announcements (id, title, message, audience, published_at) VALUES ($1,$2,$3,$4,$5)`,
      [newId(), 'Selamat datang di portal Al-Ilmi', 'Periksa jadwal, nilai, tagihan, dan catatan belajar secara berkala melalui akun Anda.', 'all', '2026-12-01T00:00:00Z'],
    )

    void admin
    void nadia
    void lessonIds
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
