import AccountSettingsPanel from '../../components/AccountSettingsPanel'
import BackupDataPanel from '../../components/BackupDataPanel'

export default function TutorSettingsPage() {
  return (
    <div className="mt-6 grid gap-6">
      <AccountSettingsPanel role="tutor" />
      <BackupDataPanel role="tutor" />
    </div>
  )
}
