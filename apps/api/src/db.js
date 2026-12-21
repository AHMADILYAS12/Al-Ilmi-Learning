import pg from 'pg'
import 'dotenv/config'

const { Pool } = pg

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : undefined,
})

pool.on('error', (error) => {
  console.error('Kesalahan koneksi PostgreSQL:', error.message)
})
