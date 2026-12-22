import type { Role } from '../../lib/Auth'
import ChatPanel from './ChatPanel'
import AdminPage from '../Admin/AdminPage'

export default function RoleChatPage({ role }: { role: Role }) {
  if (role === 'admin') {
    return (
      <AdminPage title="Pesan" description="Kirim laporan atau pesan antar siswa, guru, dan admin.">
        <ChatPanel role={role} />
      </AdminPage>
    )
  }

  return (
    <div className="mt-6">
      <ChatPanel role={role} />
    </div>
  )
}
