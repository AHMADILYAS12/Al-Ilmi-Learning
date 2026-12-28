import AccountSettingsPanel from '../../components/AccountSettingsPanel'
import BackupDataPanel from '../../components/BackupDataPanel'

export default function TutorSettingsPage() {
  return (
    <div className="sk-settings space-y-6">
      <AccountSettingsPanel role="tutor" />
      <BackupDataPanel role="tutor" />
    </div>
  )
}
