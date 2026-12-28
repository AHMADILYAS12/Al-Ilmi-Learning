import { Link } from 'react-router-dom'
import { groupLabel, scheduleGroups } from '../lib/Schedule'

export default function JadwalRingkas() {
  return (
    <section id="jadwal" className="sk-bagian">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="sk-judul sk-judul-rapi">
          <h2>Jadwal kelas</h2>
          <p>Kelas berlangsung Senin-Sabtu, pukul 13.00-16.00. Jadwal per hari tersedia di halaman jadwal.</p>
        </header>

        <div className="sk-papan-klip mt-6">
          <span className="sk-penjepit" aria-hidden="true" />
          <div className="sk-kertas sk-lembar">
            <div className="overflow-x-auto">
              <table className="sk-tabel">
                <caption className="sr-only">Ringkasan jadwal kelas</caption>
                <thead>
                  <tr>
                    <th scope="col">Hari</th>
                    <th scope="col">Waktu</th>
                    <th scope="col">Kelas</th>
                    <th scope="col">Mata pelajaran</th>
                  </tr>
                </thead>
                <tbody>
                  {scheduleGroups.map((group) => {
                    const days = groupLabel(group)
                    return group.sessions.map(({ time, className, subject }, index) => (
                      <tr key={`${days}-${time}`}>
                        {index === 0 && (
                          <th scope="rowgroup" rowSpan={group.sessions.length} className="whitespace-nowrap">
                            {days}
                          </th>
                        )}
                        <td className="whitespace-nowrap">{time}</td>
                        <td>{className}</td>
                        <td>{subject}</td>
                      </tr>
                    ))
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <p className="sk-kertas sk-catatan-penghubung">
          <Link to="/jadwal">Lihat jadwal lengkap</Link>
        </p>
      </div>
    </section>
  )
}