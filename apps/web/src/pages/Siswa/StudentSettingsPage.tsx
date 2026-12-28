import AccountSettingsPanel from '../../components/AccountSettingsPanel'
import BackupDataPanel from '../../components/BackupDataPanel'

export default function StudentSettingsPage() {
  return (
    <div className="sk-settings space-y-6">
      <AccountSettingsPanel role="siswa" />
      <BackupDataPanel role="siswa" />
    </div>
  )
}
