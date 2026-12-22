export function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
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
