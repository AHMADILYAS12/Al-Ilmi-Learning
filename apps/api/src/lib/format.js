// Karakter kontrol selain tab (\t), baris baru (\n), dan carriage return (\r).
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/

export function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

/** Validasi teks bebas: wajib terisi, tanpa karakter kontrol, dan dibatasi panjang.
 *  Markup tidak dihapus agar teks seperti "x < y" tetap utuh; keamanan XSS
 *  dijaga oleh output encoding React saat merender data sebagai teks. */
export function cleanField(value, maxLength, label = 'Isian') {
  const text = cleanText(value)
  if (!text) throw Object.assign(new Error(`${label} wajib diisi.`), { status: 400 })
  if (CONTROL_CHARS.test(text)) {
    throw Object.assign(new Error(`${label} mengandung karakter tidak diizinkan.`), { status: 400 })
  }
  if (text.length > maxLength) {
    throw Object.assign(new Error(`${label} maksimal ${maxLength} karakter.`), { status: 400 })
  }
  return text
}

/** Validasi tanggal kalender yang benar dalam format YYYY-MM-DD. */
export function cleanDate(value, label = 'Tanggal') {
  const text = cleanText(value)
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00Z`) : null
  if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
    throw Object.assign(new Error(`${label} tidak valid.`), { status: 400 })
  }
  return text
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function cleanUsername(value) {
  return cleanText(value).toLowerCase()
}

export function isUsername(value) {
  return /^[a-z0-9][a-z0-9_.-]{2,29}$/.test(value)
}


export function mapMoney(value) {
  return typeof value === 'string' ? Number(value) : value
}

export function mapLesson(row) {
  return {
    id: row.id,
    day: row.day,
    time: `${String(row.start_time).slice(0, 5)}-${String(row.end_time).slice(0, 5)}`,
    level: row.level,
    subject: row.subject,
    tutor: row.tutor_name ?? 'Belum ditetapkan',
  }
}

export function parseTimeRange(value) {
  const match = cleanText(value).match(/^(\d{1,2})[.:](\d{2})\s*-\s*(\d{1,2})[.:](\d{2})$/)
  if (!match) return null
  const [, sh, sm, eh, em] = match
  const start = `${sh.padStart(2, '0')}:${sm}:00`
  const end = `${eh.padStart(2, '0')}:${em}:00`
  if (end <= start) return null
  return { start, end }
}
