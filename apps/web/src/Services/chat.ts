import { request } from './client'

export type ChatContact = { id: string; name: string; role: 'admin' | 'tutor' | 'siswa' }
export type ChatConversation = { id: string; updatedAt: string; recipientId: string; recipientName: string; recipientRole: 'admin' | 'tutor' | 'siswa'; lastMessage?: string | null; lastMessageAt?: string | null }
export type ChatMessage = { id: string; senderId: string; senderName: string; senderRole: 'admin' | 'tutor' | 'siswa'; body: string; createdAt: string }

export function getChatContacts() {
  return request<ChatContact[]>('/chat/contacts')
}

export function getChatConversations() {
  return request<ChatConversation[]>('/chat/conversations')
}

export function getChatMessages(conversationId: string) {
  return request<ChatMessage[]>(`/chat/conversations/${conversationId}/messages`)
}

export function startChatConversation(recipientId: string, message: string) {
  return request<{ conversationId: string; message: ChatMessage }>('/chat/conversations', { method: 'POST', body: JSON.stringify({ recipientId, message }) })
}

export function sendChatMessage(conversationId: string, message: string) {
  return request<ChatMessage>(`/chat/conversations/${conversationId}/messages`, { method: 'POST', body: JSON.stringify({ message }) })
}
