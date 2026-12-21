import BackupDataPanel from '../components/BackupDataPanel'
import type { Role } from '../lib/Auth'

export default function RoleBackupPage({ role }: { role: Extract<Role, 'tutor' | 'siswa'> }) {
  return (
    <div className="mt-6">
      <BackupDataPanel role={role} />
    </div>
  )
}
