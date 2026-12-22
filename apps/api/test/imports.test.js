import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROUTES_DIR = fileURLToPath(new URL('../src/routes/', import.meta.url))
const FORMAT_HELPERS = [
  'cleanText', 'cleanField', 'cleanDate', 'cleanUsername',
  'cleanMoney', 'mapMoney', 'isEmail', 'isUsername', 'parseTimeRange',
]

test('semua helper format yang dipakai router diimpor dengan benar', () => {
  const issues = []
  for (const file of readdirSync(ROUTES_DIR).filter((name) => name.endsWith('.js'))) {
    const source = readFileSync(join(ROUTES_DIR, file), 'utf8')
    const imported = source.match(/import\s*\{([^}]+)\}\s*from\s*['"]\.\.\/lib\/format\.js['"]/)?.[1]
      ?.split(',').map((name) => name.trim()) ?? []
    for (const helper of FORMAT_HELPERS) {
      const used = new RegExp(`\\b${helper}\\s*\\(`).test(source)
      if (used && !imported.includes(helper)) issues.push(`${file}: ${helper} tidak diimpor`)
    }
  }
  assert.deepEqual(issues, [])
})
