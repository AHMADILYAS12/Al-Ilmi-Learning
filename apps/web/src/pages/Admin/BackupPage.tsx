import BackupDataPanel from '../../components/BackupDataPanel'
import AdminPage from './AdminPage'

export default function BackupPage() {
  return (
    <AdminPage title="Backup data" description="Unduh salinan data portal yang dapat diakses admin.">
      <BackupDataPanel role="admin" />
    </AdminPage>
  )
}
