import { useEffect, useMemo, useState } from 'react'
import { api } from '../../Services'
import type { ChatContact, ChatConversation, ChatMessage } from '../../Services/chat'
import { getSession, roleLabels, type Role } from '../../lib/Auth'

type Props = { role: Role; compact?: boolean }

function roleTag(role: Role) {
  return role === 'siswa' ? 'Siswa' : roleLabels[role]
}

export default function ChatPanel({ role, compact = false }: Props) {
  const session = getSession()
  const [contacts, setContacts] = useState<ChatContact[]>([])
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [activeId, setActiveId] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [recipientId, setRecipientId] = useState('')
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadLists(selectId?: string) {
    const [nextContacts, nextConversations] = await Promise.all([api.getChatContacts(), api.getChatConversations()])
    setContacts(nextContacts)
    setConversations(nextConversations)
    const target = selectId || activeId || nextConversations[0]?.id || ''
    setActiveId(target)
    return target
  }

  async function loadMessages(conversationId: string) {
    if (!conversationId) { setMessages([]); return }
    const next = await api.getChatMessages(conversationId)
    setMessages(next)
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const target = await loadLists()
        if (alive && target) await loadMessages(target)
      } catch (error) {
        if (alive) setStatus(error instanceof Error ? error.message : 'Gagal memuat pesan.')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (!activeId) return
    const timer = window.setInterval(() => { void loadMessages(activeId).catch(() => {}) }, 5000)
    return () => window.clearInterval(timer)
  }, [activeId])

  useEffect(() => {
    if (!activeId) return
    void loadMessages(activeId).catch((error) => setStatus(error instanceof Error ? error.message : 'Gagal memuat pesan.'))
  }, [activeId])

  const activeConversation = useMemo(() => conversations.find((item) => item.id === activeId) ?? null, [conversations, activeId])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const message = draft.trim()
    if (!message) return
    setStatus('')
    try {
      if (activeId) {
        const sent = await api.sendChatMessage(activeId, message)
        setMessages((prev) => [...prev, sent])
      } else {
        if (!recipientId) { setStatus('Pilih penerima terlebih dahulu.'); return }
        const result = await api.startChatConversation(recipientId, message)
        setActiveId(result.conversationId)
        setMessages([result.message])
        await loadLists(result.conversationId)
      }
      setDraft('')
      await loadLists(activeId || undefined)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Gagal mengirim pesan.')
    }
  }

  function startNew() {
    setActiveId('')
    setMessages([])
    setRecipientId('')
    setDraft('')
  }

  return (
    <div className={compact ? "grid gap-3" : "grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]"}>
      <section className={compact ? "p-3" : "p-4 sm:p-5"}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2>Pesan</h2>
            <p className="mt-1 text-sm text-slate-600">Kirim pesan atau laporan ke {role === 'siswa' ? 'guru/admin' : 'siswa/guru/admin'}.</p>
          </div>
          <button type="button" onClick={startNew} className="rounded border border-amber-900/30 bg-[#fffdf5] px-3 py-2 text-sm font-semibold">Baru</button>
        </div>
        <div className="mt-4 space-y-2">
          {conversations.map((item) => (
            <button key={item.id} type="button" onClick={() => setActiveId(item.id)} className={`w-full rounded border px-3 py-3 text-left ${activeId === item.id ? 'border-emerald-700 bg-emerald-50' : 'border-amber-900/20 bg-[#fffdf5] hover:bg-amber-50'}`}>
              <p className="font-semibold text-slate-900">{item.recipientName}</p>
              <p className="mt-0.5 text-xs text-slate-500">{roleTag(item.recipientRole)}{item.lastMessageAt ? ` • ${item.lastMessageAt}` : ''}</p>
              <p className="mt-1 truncate text-sm text-slate-600">{item.lastMessage || 'Belum ada pesan.'}</p>
            </button>
          ))}
          {!loading && conversations.length === 0 && <p className="text-sm text-slate-600">Belum ada percakapan.</p>}
        </div>
      </section>

      <section className={compact ? "flex min-h-[280px] flex-col p-3" : "flex min-h-[420px] flex-col p-4 sm:p-5"}>
        <div className="border-b border-amber-900/15 pb-3">
          <h2>{activeConversation ? activeConversation.recipientName : 'Percakapan baru'}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {activeConversation ? `${roleTag(activeConversation.recipientRole)} • ${session?.name ?? ''}` : 'Pilih penerima lalu tulis pesan atau laporan.'}
          </p>
        </div>

        {!activeConversation && !activeId && (
          <label className="mt-4 block text-sm font-medium">Penerima
            <select value={recipientId} onChange={(e) => setRecipientId(e.target.value)} className="mt-1 w-full rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5">
              <option value="">Pilih penerima</option>
              {contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.name} ({roleTag(contact.role)})</option>)}
            </select>
          </label>
        )}

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded border border-amber-900/10 bg-[#fffdf8] p-3">
          {messages.map((msg) => {
            const mine = session?.id ? msg.senderId === session.id : (msg.senderName === session?.name && msg.senderRole === role)
            return (
              <div key={msg.id} className={'max-w-[85%] rounded-lg px-3 py-2 ' + (mine ? 'ml-auto bg-emerald-100 text-emerald-950' : 'bg-white border border-amber-900/10 text-slate-800')}>
                <p className="text-[11px] font-semibold opacity-70">{msg.senderName} - {roleTag(msg.senderRole)}</p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6">{msg.body}</p>
                <p className="mt-1 text-[11px] opacity-60">{msg.createdAt}</p>
              </div>
            )
          })}
          {!loading && activeId && messages.length === 0 && <p className="text-sm text-slate-600">Belum ada pesan.</p>}
          {!activeId && <p className="text-sm text-slate-600">Tulis pesan pertama untuk memulai percakapan.</p>}
        </div>

        {status && <p role="status" className="mt-3 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">{status}</p>}

        <form onSubmit={handleSend} className="mt-4 flex gap-2">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder="Tulis pesan atau laporan..." className="min-w-0 flex-1 rounded border border-amber-900/40 bg-[#fffefb] px-3 py-2.5 text-sm" />
          <button type="submit" className="self-end rounded-lg border border-emerald-900 bg-gradient-to-b from-emerald-700 to-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow">Kirim</button>
        </form>
      </section>
    </div>
  )
}


