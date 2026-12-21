import type { Role } from '../../lib/Auth'
import ChatPanel from './ChatPanel'
import AdminPage from '../Admin/AdminPage'

export default function RoleChatPage({ role }: { role: Role }) {
  if (role === 'admin') {
    return (
      <AdminPage title="Pesan" description="Kirim laporan atau pesan antar siswa, guru, dan admin.">
        <div className="mt-4">
          <header className="sk-app-heading p-5">
            <h1>Pesan</h1>
            <p className="mt-1 text-sm">Kirim laporan atau pesan antar siswa, guru, dan admin.</p>
          </header>
        </div>
        <div className="mt-4">
          <ChatPanel role={role} />
        </div>
      </AdminPage>
    )
  }

  return (
    <div className="mt-6">
      <header className="sk-app-heading p-5">
        <h1>Pesan</h1>
        <p className="mt-1 text-sm">Kirim laporan atau pesan antar siswa, guru, dan admin.</p>
      </header>
      <div className="mt-4">
        <ChatPanel role={role} />
      </div>
    </div>
  )
}
