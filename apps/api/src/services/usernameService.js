import { cleanUsername } from '../lib/format.js'

/** Membuat username unik dari sumber (mis. bagian lokal email), maksimal 30 karakter. */
export async function uniqueUsername(client, source) {
  const cleaned = cleanUsername(source).replace(/[^a-z0-9_.-]/g, '') || 'siswa'
  const base = cleaned.length < 3 ? `siswa${cleaned}` : cleaned
  for (let n = 1; n < 1000; n += 1) {
    const suffix = n === 1 ? '' : `_${n}`
    const candidate = `${base.slice(0, 30 - suffix.length)}${suffix}`
    const { rowCount } = await client.query('SELECT 1 FROM user_usernames WHERE lower(username) = $1', [candidate])
    if (!rowCount) return candidate
  }
  const error = new Error('Username tidak tersedia.')
  error.status = 409
  throw error
}
