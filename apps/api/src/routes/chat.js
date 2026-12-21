import { Router } from 'express'
import { pool } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { cleanText } from '../lib/format.js'
import { newId } from '../lib/auth.js'
import { requireAuth } from '../middleware/auth.js'

export const chatRouter = Router()

async function ensureParticipant(conversationId, userId) {
  const { rows } = await pool.query(
    'SELECT 1 FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2',
    [conversationId, userId],
  )
  return rows.length > 0
}

chatRouter.get('/chat/contacts', requireAuth, asyncHandler(async (req, res) => {
  const role = req.user.role
  let rows
  if (role === 'siswa') {
    ({ rows } = await pool.query(`SELECT id, full_name AS name, role FROM users WHERE role IN ('tutor','admin') ORDER BY role, full_name`))
  } else if (role === 'tutor') {
    ({ rows } = await pool.query(`SELECT id, full_name AS name, role FROM users WHERE role IN ('siswa','admin') ORDER BY role, full_name`))
  } else {
    ({ rows } = await pool.query(`SELECT id, full_name AS name, role FROM users WHERE role IN ('siswa','tutor','admin') AND id <> $1 ORDER BY role, full_name`, [req.user.id]))
  }
  res.json(rows)
}))

chatRouter.get('/chat/conversations', requireAuth, asyncHandler(async (req, res) => {
  const { rows } = await pool.query(`
    SELECT c.id,
      to_char(c.updated_at, 'YYYY-MM-DD HH24:MI') AS "updatedAt",
      u.id AS "recipientId",
      u.full_name AS "recipientName",
      u.role AS "recipientRole",
      m.body AS "lastMessage",
      to_char(m.created_at, 'YYYY-MM-DD HH24:MI') AS "lastMessageAt"
    FROM conversations c
    JOIN conversation_participants me ON me.conversation_id = c.id AND me.user_id = $1
    JOIN conversation_participants other ON other.conversation_id = c.id AND other.user_id <> $1
    JOIN users u ON u.id = other.user_id
    LEFT JOIN LATERAL (
      SELECT body, created_at FROM messages
      WHERE conversation_id = c.id
      ORDER BY created_at DESC LIMIT 1
    ) m ON true
    ORDER BY c.updated_at DESC
  `, [req.user.id])
  res.json(rows)
}))

chatRouter.get('/chat/conversations/:id/messages', requireAuth, asyncHandler(async (req, res) => {
  const conversationId = cleanText(req.params.id)
  const allowed = await ensureParticipant(conversationId, req.user.id)
  if (!allowed) return res.status(404).json({ message: 'Percakapan tidak ditemukan.' })
  const { rows } = await pool.query(`
    SELECT m.id, m.sender_id AS "senderId", u.full_name AS "senderName", u.role AS "senderRole",
      m.body, to_char(m.created_at, 'YYYY-MM-DD HH24:MI') AS "createdAt"
    FROM messages m JOIN users u ON u.id = m.sender_id
    WHERE m.conversation_id = $1
    ORDER BY m.created_at ASC
  `, [conversationId])
  res.json(rows)
}))

chatRouter.post('/chat/conversations', requireAuth, asyncHandler(async (req, res) => {
  const recipientId = cleanText(req.body?.recipientId)
  const body = cleanText(req.body?.message)
  if (!recipientId || !body) return res.status(400).json({ message: 'Penerima dan pesan wajib diisi.' })
  if (recipientId === req.user.id) return res.status(400).json({ message: 'Penerima tidak valid.' })

  const recipient = await pool.query('SELECT id, role FROM users WHERE id = $1', [recipientId])
  if (!recipient.rows[0]) return res.status(404).json({ message: 'Penerima tidak ditemukan.' })

  const role = req.user.role
  const recipientRole = recipient.rows[0].role
  const allowed =
    (role === 'siswa' && (recipientRole === 'tutor' || recipientRole === 'admin')) ||
    (role === 'tutor' && (recipientRole === 'siswa' || recipientRole === 'admin')) ||
    role === 'admin'
  if (!allowed) return res.status(403).json({ message: 'Akses tidak diizinkan.' })

  const existing = await pool.query(`
    SELECT c.id
    FROM conversations c
    JOIN conversation_participants a ON a.conversation_id = c.id AND a.user_id = $1
    JOIN conversation_participants b ON b.conversation_id = c.id AND b.user_id = $2
    LIMIT 1
  `, [req.user.id, recipientId])

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    let conversationId = existing.rows[0]?.id
    if (!conversationId) {
      conversationId = newId()
      await client.query('INSERT INTO conversations (id) VALUES ($1)', [conversationId])
      await client.query(
        `INSERT INTO conversation_participants (conversation_id, user_id, role) VALUES ($1,$2,$3), ($1,$4,$5)`,
        [conversationId, req.user.id, role, recipientId, recipientRole],
      )
    }
    const msg = await client.query(
      `INSERT INTO messages (id, conversation_id, sender_id, body) VALUES ($1,$2,$3,$4)
       RETURNING id, sender_id AS "senderId", body, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS "createdAt"`,
      [newId(), conversationId, req.user.id, body],
    )
    await client.query('UPDATE conversations SET updated_at = now() WHERE id = $1', [conversationId])
    await client.query('COMMIT')
    res.status(201).json({ conversationId, message: { ...msg.rows[0], senderName: req.user.name ?? '', senderRole: role } })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

chatRouter.post('/chat/conversations/:id/messages', requireAuth, asyncHandler(async (req, res) => {
  const conversationId = cleanText(req.params.id)
  const body = cleanText(req.body?.message)
  if (!body) return res.status(400).json({ message: 'Pesan wajib diisi.' })
  const allowed = await ensureParticipant(conversationId, req.user.id)
  if (!allowed) return res.status(404).json({ message: 'Percakapan tidak ditemukan.' })

  const { rows } = await pool.query(
    `INSERT INTO messages (id, conversation_id, sender_id, body) VALUES ($1,$2,$3,$4)
     RETURNING id, sender_id AS "senderId", body, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS "createdAt"`,
    [newId(), conversationId, req.user.id, body],
  )
  await pool.query('UPDATE conversations SET updated_at = now() WHERE id = $1', [conversationId])
  res.status(201).json({ ...rows[0], senderName: req.user.name ?? '', senderRole: req.user.role })
}))
