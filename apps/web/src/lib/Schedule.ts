export type ScheduleSession = { time: string; className: string; subject: string }
export type ScheduleGroup = { days: readonly string[]; sessions: readonly ScheduleSession[] }

// Ubah jadwal HANYA di sini. Jadwal lengkap dan ringkasan ikut berubah.
export const scheduleGroups: readonly ScheduleGroup[] = [
  {
    days: ['Senin', 'Selasa', 'Rabu'],
    sessions: [
      { time: '13.00–14.00', className: 'SD kelas 1, kelas 2', subject: 'Matematika' },
      { time: '14.00–15.00', className: 'TK', subject: 'Baca' },
      { time: '15.00–16.00', className: 'SMP', subject: 'Matematika' },
    ],
  },
  {
    days: ['Kamis', 'Jumat', 'Sabtu'],
    sessions: [
      { time: '13.00–14.00', className: 'SD kelas 3, kelas 4', subject: 'Matematika' },
      { time: '14.00–15.00', className: 'TK', subject: 'Baca' },
      { time: '15.00–16.00', className: 'SD kelas 5, kelas 6', subject: 'Matematika' },
    ],
  },
]

/** Contoh: "Senin – Rabu" */
export function groupLabel(group: ScheduleGroup) {
  return `${group.days[0]} – ${group.days[group.days.length - 1]}`
}

/** Daftar datar per hari. Nama hari hanya di baris pertama tiap hari (baris lain diisi spasi). */
export const scheduleRows = scheduleGroups.flatMap((group) =>
  group.days.flatMap((day) =>
    group.sessions.map((session, index) => ({ day: index === 0 ? day : ' ', ...session })),
  ),
)