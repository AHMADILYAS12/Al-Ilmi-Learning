#!/usr/bin/env node
import 'dotenv/config'
import crypto from 'node:crypto'
import { execFile, execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { promisify } from 'node:util'
import pg from 'pg'
import { backupFileName, decryptDump, encryptDump, getBackupKey } from '../src/lib/backupCrypto.js'

const run = promisify(execFile)
const MAX_DUMP_BYTES = 256 * 1024 * 1024

const CORE_TABLES = [
  'users', 'user_usernames', 'students', 'tutors', 'lessons', 'attendance',
  'learning_notes', 'grades', 'invoices', 'expenses', 'announcements',
  'conversations', 'conversation_participants', 'messages', 'audit_logs',
]

function backupDir() {
  return process.env.BACKUP_DIR
    ? String(process.env.BACKUP_DIR)
    : join(process.cwd(), 'backups')
}

function hardenDir(dir) {
  mkdirSync(dir, { recursive: true })
  if (process.platform === 'win32') {
    const user = process.env.USERNAME || process.env.USERPROFILE?.split('\\').pop()
    if (user) {
      try {
        execFileSync('icacls', [dir, '/inheritance:r', '/grant:r', `${user}:(OI)(CI)F`, '/grant:r', 'SYSTEM:(OI)(CI)F'], { stdio: 'ignore' })
      } catch (error) {
        console.warn(`Peringatan: gagal mengunci ACL folder backup: ${error.message}`)
      }
    }
  } else {
    try { execFileSync('chmod', ['700', dir], { stdio: 'ignore' }) } catch { /* abaikan bila tidak didukung */ }
  }
}

function hardenFile(file) {
  try { execFileSync('chmod', ['600', file], { stdio: 'ignore' }) } catch { /* Windows memakai ACL folder */ }
}

function findPgBin() {
  const exe = process.platform === 'win32' ? 'pg_dump.exe' : 'pg_dump'
  const candidates = []
  if (process.env.PG_BIN) candidates.push(process.env.PG_BIN)
  for (const dir of (process.env.PATH ?? '').split(process.platform === 'win32' ? ';' : ':')) {
    if (dir) candidates.push(dir)
  }
  if (process.platform === 'win32') {
    const root = 'C:\\Program Files\\PostgreSQL'
    if (existsSync(root)) {
      readdirSync(root)
        .filter((name) => /^\d+(\.\d+)?$/.test(name))
        .sort((a, b) => Number(b) - Number(a))
        .forEach((name) => candidates.push(join(root, name, 'bin')))
    }
  } else {
    const root = '/usr/lib/postgresql'
    if (existsSync(root)) {
      readdirSync(root)
        .sort((a, b) => Number(b) - Number(a))
        .forEach((name) => candidates.push(join(root, name, 'bin')))
    }
    candidates.push('/usr/bin')
  }
  for (const dir of candidates) {
    if (existsSync(join(dir, exe))) return dir
  }
  throw new Error('pg_dump tidak ditemukan. Setel PG_BIN ke folder bin PostgreSQL (mis. C:\\Program Files\\PostgreSQL\\18\\bin).')
}

function parseConnection(urlString, overrideDbName) {
  const url = new URL(urlString)
  return {
    host: url.hostname,
    port: url.port || '5432',
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: overrideDbName ?? decodeURIComponent(url.pathname.replace(/^\//, '')),
  }
}

function toolEnv(cfg) {
  return { ...process.env, PGPASSWORD: cfg.password, PGCLIENTENCODING: 'UTF8' }
}

function connectionArgs(cfg) {
  return ['--host', cfg.host, '--port', cfg.port, '--username', cfg.user, '--dbname', cfg.database]
}

async function runTool(tool, args, options = {}) {
  try {
    const result = await run(tool, args, {
      encoding: 'buffer',
      maxBuffer: MAX_DUMP_BYTES,
      windowsHide: true,
      env: options.env ?? process.env,
    })
    return result.stdout
  } catch (error) {
    const stderr = error.stderr ? Buffer.from(error.stderr).toString('utf8').trim() : ''
    throw new Error(`${tool} gagal: ${stderr || error.message}`)
  }
}

async function writeAudit(action, status, detail) {
  const url = process.env.DATABASE_URL
  if (!url) return
  const pool = new pg.Pool({ connectionString: url })
  try {
    await pool.query(
      `INSERT INTO audit_logs (id, actor_role, action, target_type, status, detail)
       VALUES ($1, 'Sistem', $2, 'backup', $3, $4)`,
      [crypto.randomBytes(12).toString('base64url'), action, status, detail.slice(0, 300)],
    )
  } catch (error) {
    console.warn(`Peringatan: gagal mencatat audit backup: ${error.message}`)
  } finally {
    await pool.end()
  }
}

async function dumpDatabase(pgBin, cfg) {
  return runTool(join(pgBin, process.platform === 'win32' ? 'pg_dump.exe' : 'pg_dump'),
    ['--format=custom', '--no-owner', '--no-privileges', ...connectionArgs(cfg)],
    { env: toolEnv(cfg) })
}

async function restoreDump(pgBin, cfg, plaintext) {
  // pg_restore membaca berkas sementara berizin ketat; berkas teks mentah
  // dihapus segera setelah pemulihan selesai atau gagal.
  const stagingDir = mkdtempSync(join(tmpdir(), 'alilmi-restore-'))
  const dumpFile = join(stagingDir, 'dump.fc')
  writeFileSync(dumpFile, plaintext, { mode: 0o600 })
  hardenFile(dumpFile)
  try {
    return await runTool(join(pgBin, process.platform === 'win32' ? 'pg_restore.exe' : 'pg_restore'),
      ['--clean', '--if-exists', '--no-owner', '--no-privileges', '--exit-on-error', ...connectionArgs(cfg), dumpFile],
      { env: toolEnv(cfg) })
  } finally {
    rmSync(stagingDir, { recursive: true, force: true })
  }
}

function listBackups(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => /^\d{4}-\d{2}-\d{2}T.*\.dump\.enc$/.test(name))
    .sort()
}

function pruneBackups(dir, retention) {
  const files = listBackups(dir)
  const excess = files.slice(0, Math.max(files.length - retention, 0))
  for (const name of excess) {
    unlinkSync(join(dir, name))
    const meta = join(dir, `${name}.meta.json`)
    if (existsSync(meta)) unlinkSync(meta)
  }
  return excess
}

async function createBackup() {
  const key = getBackupKey()
  const cfg = parseConnection(process.env.DATABASE_URL)
  const dir = backupDir()
  hardenDir(dir)
  const pgBin = findPgBin()
  const plaintext = await dumpDatabase(pgBin, cfg)
  const encrypted = encryptDump(plaintext, key)
  const name = backupFileName(cfg.database)
  const file = join(dir, name)
  writeFileSync(file, encrypted, { mode: 0o600 })
  hardenFile(file)
  const meta = {
    file: name,
    database: cfg.database,
    createdAt: new Date().toISOString(),
    format: 'pg_dump custom (Fc)',
    encryption: 'AES-256-GCM (scrypt)',
    plaintextBytes: plaintext.length,
    encryptedBytes: encrypted.length,
  }
  writeFileSync(`${file}.meta.json`, JSON.stringify(meta, null, 2) + '\n', { mode: 0o600 })
  hardenFile(`${file}.meta.json`)
  const retention = Math.max(Number(process.env.BACKUP_RETENTION) || 10, 1)
  const removed = pruneBackups(dir, retention)
  await writeAudit('Backup database', 'Berhasil', `Berkas ${name} • AES-256-GCM • ${encrypted.length} byte`)
  return { name, file, meta, removed }
}

async function restoreFromBackup(fileName, targetConnectionString, actionLabel = 'Pulihkan database') {
  const key = getBackupKey()
  const dir = backupDir()
  const safeName = basename(String(fileName ?? ''))
  const file = join(dir, safeName)
  if (!/^\d{4}-\d{2}-\d{2}T.*\.dump\.enc$/.test(safeName) || !existsSync(file)) {
    throw new Error(`Berkas backup tidak ditemukan di folder backup: ${safeName}`)
  }
  const plaintext = decryptDump(readFileSync(file), key)
  const cfg = parseConnection(targetConnectionString ?? process.env.DATABASE_URL)
  const pgBin = findPgBin()
  await restoreDump(pgBin, cfg, plaintext)
  await writeAudit(actionLabel, 'Berhasil', `Dipulihkan dari ${safeName} ke database ${cfg.database}`)
  return { safeName, targetDatabase: cfg.database }
}

async function tableCounts(connectionString) {
  const pool = new pg.Pool({ connectionString })
  try {
    const counts = {}
    for (const table of CORE_TABLES) {
      const exists = await pool.query('SELECT to_regclass($1) AS reg', [`public.${table}`])
      counts[table] = exists.rows[0].reg
        ? Number((await pool.query(`SELECT count(*)::int AS total FROM public.${table}`)).rows[0].total)
        : null
    }
    return counts
  } finally {
    await pool.end()
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

function runPgCtl(pgctl, args) {
  // pg_ctl mewariskan deskriptor file ke proses postgres anak; stdioignore
  // mencegah exec menunggu pipe yang tidak pernah ditutup di Windows.
  const result = spawnSync(pgctl, args, { stdio: 'ignore', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`pg_ctl ${args.at(-1)} gagal dengan kode ${result.status}`)
}

/** Klaster PostgreSQL sementara untuk simulasi bila peran aplikasi tidak punya CREATEDB. */
async function startTempCluster(pgBin) {
  const initdb = join(pgBin, process.platform === 'win32' ? 'initdb.exe' : 'initdb')
  const pgctl = join(pgBin, process.platform === 'win32' ? 'pg_ctl.exe' : 'pg_ctl')
  if (!existsSync(initdb) || !existsSync(pgctl)) {
    throw new Error('Simulasi memerlukan initdb/pg_ctl pada folder PG_BIN, atau hak CREATEDB pada peran database.')
  }
  const dir = mkdtempSync(join(tmpdir(), 'alilmi-recovery-'))
  try {
    await run(initdb, ['-D', dir, '-U', 'postgres', '-A', 'trust', '--encoding=UTF8', '--no-instructions'], { windowsHide: true })
    const port = await freePort()
    runPgCtl(pgctl, ['-D', dir, '-o', `-p ${port} -h 127.0.0.1`, '-l', join(dir, 'postgres.log'), 'start'])
    const adminUrl = `postgres://postgres@127.0.0.1:${port}/postgres`
    const pool = new pg.Pool({ connectionString: adminUrl, connectionTimeoutMillis: 10000 })
    try {
      await pool.query('CREATE DATABASE alilmi_learning')
    } finally {
      await pool.end()
    }
    return {
      connectionString: (db) => `postgres://postgres@127.0.0.1:${port}/${db}`,
      async stop() {
        try { runPgCtl(pgctl, ['-D', dir, '-m', 'fast', 'stop']) } finally {
          rmSync(dir, { recursive: true, force: true })
        }
      },
    }
  } catch (error) {
    rmSync(dir, { recursive: true, force: true })
    throw error
  }
}

async function simulateRecovery() {
  const pgBin = findPgBin()
  const tempName = `alilmi_recovery_test_${crypto.randomBytes(4).toString('hex')}`
  const adminPool = new pg.Pool({ connectionString: process.env.DATABASE_URL.replace(/\/[^/?#]+(\?.*)?$/, '/postgres$1') })
  // Hitung patokan sebelum backup, karena pencatatan audit backup/simulasi
  // menambah baris baru pada database asli setelah dump diambil.
  const before = await tableCounts(process.env.DATABASE_URL)
  const backup = await createBackup()
  let cleanup = async () => {}
  let targetLabel = tempName
  try {
    let targetUrl
    try {
      await adminPool.query(`CREATE DATABASE "${tempName}"`)
      const url = new URL(process.env.DATABASE_URL)
      url.pathname = `/${tempName}`
      targetUrl = url.toString()
      cleanup = async () => {
        await adminPool.query(`DROP DATABASE IF EXISTS "${tempName}" WITH (FORCE)`)
      }
    } catch (error) {
      if (error.code !== '42501' && !/permission denied/i.test(error.message)) throw error
      await adminPool.end()
      const cluster = await startTempCluster(pgBin)
      targetUrl = cluster.connectionString('alilmi_learning')
      targetLabel = 'klaster PostgreSQL sementara'
      cleanup = cluster.stop
    }
    await restoreFromBackup(backup.name, targetUrl, 'Simulasi pemulihan database')
    const after = await tableCounts(targetUrl)
    for (const table of CORE_TABLES) {
      if (before[table] !== after[table]) {
        throw new Error(`Selisih jumlah baris pada tabel ${table}: asli ${before[table]}, pulihan ${after[table]}`)
      }
    }
    return { backup: backup.name, targetLabel, counts: after }
  } catch (error) {
    await writeAudit('Simulasi pemulihan database', 'Gagal', error.message)
    throw error
  } finally {
    try { await cleanup() } catch (error) {
      console.warn(`Peringatan: target simulasi belum dibersihkan: ${error.message}`)
    }
    try { await adminPool.end() } catch { /* koneksi sudah ditutup pada fallback klaster */ }
  }
}

async function main() {
  const [command, ...args] = process.argv.slice(2)
  if (!process.env.DATABASE_URL && command !== 'list') {
    throw new Error('DATABASE_URL wajib diisi.')
  }
  if (command === 'create') {
    const result = await createBackup()
    console.log(`Backup selesai: ${result.name}`)
    console.log(`Lokasi: ${result.file}`)
    console.log(`Ukuran: ${result.meta.plaintextBytes} byte -> ${result.meta.encryptedBytes} byte (terenkripsi)`)
    if (result.removed.length) console.log(`Dihapus sesuai retensi: ${result.removed.join(', ')}`)
  } else if (command === 'list') {
    const dir = backupDir()
    const files = listBackups(dir)
    if (!files.length) return console.log('Belum ada berkas backup.')
    for (const name of files) {
      const size = statSync(join(dir, name)).size
      console.log(`${name}  ${size} byte`)
    }
  } else if (command === 'restore') {
    const result = await restoreFromBackup(args[0], process.env.RESTORE_DATABASE_URL)
    console.log(`Pemulihan selesai dari ${result.safeName} ke database ${result.targetDatabase}.`)
  } else if (command === 'simulate') {
    const result = await simulateRecovery()
    console.log(`Simulasi pemulihan berhasil dari ${result.backup} ke ${result.targetLabel} (sudah dihapus).`)
    console.log('Jumlah baris tabel inti cocok:', JSON.stringify(result.counts))
  } else {
    console.log('Penggunaan: node scripts/backup.js <create|list|restore <berkas>|simulate>')
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
