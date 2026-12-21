import FloatingNavbar, { type NavigationItem } from './FloatingNavbar'
import { getSession, homePaths, roleLabels, type Role } from '../lib/Auth'

const mobileIndices: Record<Role, readonly number[]> = {
  admin: [0, 1, 3, 4],
  tutor: [0, 1, 2, 4],
  siswa: [0, 1, 2, 4],
}

const allRoleLinks: Record<Role, readonly NavigationItem[]> = {
  admin: [
    { label: 'Home', mobileLabel: 'Home', to: '/admin', icon: 'home' },
    { label: 'Siswa & absensi', mobileLabel: 'Siswa', to: '/admin/siswa', icon: 'users' },
    { label: 'Tutor', mobileLabel: 'Tutor', to: '/admin/tutor', icon: 'tutor' },
    { label: 'Jadwal', mobileLabel: 'Jadwal', to: '/admin/jadwal', icon: 'calendar' },
    { label: 'Keuangan & laporan', mobileLabel: 'Keuangan', to: '/admin/keuangan', icon: 'wallet' },
    { label: 'Pesan', to: '/admin/pesan', icon: 'chat' },
    { label: 'Pengaturan', to: '/admin/pengaturan', icon: 'settings' },
    { label: 'Backup data', to: '/admin/backup', icon: 'backup' },
  ],
  tutor: [
    { label: 'Home', mobileLabel: 'Home', to: '/tutor', icon: 'home' },
    { label: 'Jadwal', to: '/tutor/jadwal', icon: 'calendar' },
    { label: 'Absensi', to: '/tutor/absensi', icon: 'attendance' },
    { label: 'Nilai siswa', to: '/tutor/nilai', icon: 'book' },
    { label: 'Catatan belajar', to: '/tutor/catatan', icon: 'book' },
    { label: 'Pengaturan', to: '/tutor/pengaturan', icon: 'settings' },
    { label: 'Backup data', to: '/tutor/backup', icon: 'backup' },
  ],
  siswa: [
    { label: 'Home', mobileLabel: 'Home', to: '/siswa', icon: 'home' },
    { label: 'Jadwal & absensi', mobileLabel: 'Jadwal', to: '/siswa/jadwal', icon: 'calendar' },
    { label: 'Catatan tutor', mobileLabel: 'Catatan', to: '/siswa/catatan', icon: 'book' },
    { label: 'Nilai', mobileLabel: 'Nilai', to: '/siswa/nilai', icon: 'book' },
    { label: 'Pembayaran', to: '/siswa/pembayaran', icon: 'wallet' },
    { label: 'Pengaturan', to: '/siswa/pengaturan', icon: 'settings' },
    { label: 'Backup data', to: '/siswa/backup', icon: 'backup' },
  ],
}

export default function RoleNavbar({ role }: { role: Role }) {
  const session = getSession()
  const links = allRoleLinks[role]
  const mobileLinks = mobileIndices[role].map((index) => links[index])
  const mobilePaths = new Set(mobileLinks.map((item) => item.to))
  const moreLinks = links.filter((item) => !mobilePaths.has(item.to))
  return (
    <FloatingNavbar
      brandTo={homePaths[role]}
      brandLabel={`Navigasi ${roleLabels[role]}`}
      links={links}
      mobileLinks={mobileLinks}
      moreLinks={moreLinks}
      userName={session?.name}
      userEmail={session?.email}
      userRole={roleLabels[role]}
    />
  )
}
