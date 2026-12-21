import { scheduleRows } from '../lib/Schedule'

type JadwalProps = {
  /** true: dipakai sebagai halaman sendiri (/jadwal), isi di tengah layar.
      false (bawaan): dipakai sebagai bagian di Beranda. */
  tengah?: boolean
}

export default function Jadwal({ tengah = false }: JadwalProps) {
  return (
    // "!" perlu karena .sk-page memakai min-height: 100vh di luar @layer.
    // 4.75rem = perkiraan tinggi navbar; sesuaikan kalau navbar diubah.
    <section
      id="jadwal"
      className={`sk-bagian ${tengah ? 'sk-page flex min-h-[calc(100dvh-4.75rem)]! items-center' : ''}`}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="sk-judul">
          <h2>Jadwal kelas pekan ini</h2>
          <p>Jadwal lengkap tersedia di akun setelah pendaftaran.</p>
        </div>

        <div className="sk-papan-klip mt-16">
          <span className="sk-penjepit" aria-hidden="true" />
          <div className="sk-kertas sk-lembar">
            <div className="overflow-x-auto">
              <table className="sk-tabel">
                <caption className="sr-only">Jadwal kelas pekan ini</caption>
                <thead>
                  <tr>
                    <th scope="col">Hari</th>
                    <th scope="col">Waktu</th>
                    <th scope="col">Kelas</th>
                    <th scope="col">Mata pelajaran</th>
                  </tr>
                </thead>
                <tbody>
                  {scheduleRows.map(({ day, time, className, subject }, index) => (
                    <tr key={`${day.trim()}-${time}-${index}`}>
                      <th scope="row">{day}</th>
                      <td className="whitespace-nowrap">{time}</td>
                      <td>{className}</td>
                      <td>{subject}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}