type Feature = {
  title: string
  description: string
}

// Ubah daftar keunggulan di sini. Warna sticky note berganti otomatis tiap urutan.
const features: readonly Feature[] = [
  {
    title: 'Kelas kecil',
    description: 'Maksimal 12 siswa per kelas supaya tutor sempat memperhatikan kesulitan tiap siswa.',
  },
  {
    title: 'Tutor terseleksi',
    description: 'Setiap tutor lolos tes materi dan simulasi mengajar sebelum memegang kelas.',
  },
  {
    title: 'Laporan untuk orang tua',
    description: 'Kehadiran, nilai latihan, dan catatan tutor bisa dilihat kapan saja lewat akun.',
  },
  {
    title: 'Jadwal dan tagihan tertata',
    description: 'Jadwal, absensi, dan pembayaran dikelola dalam satu sistem, tanpa catatan tercecer.',
  },
]

type KeunggulanProps = {
  /** true: dipakai sebagai halaman sendiri (/keunggulan), isi di tengah layar.
      false (bawaan): dipakai sebagai bagian di Beranda. */
  tengah?: boolean
}

export default function Keunggulan({ tengah = false }: KeunggulanProps) {
  return (
    <section
      id="keunggulan"
      className={`sk-bagian ${tengah ? 'sk-page flex min-h-[calc(100dvh-4.75rem)]! items-center' : ''}`}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="sk-judul">
          <h2>Kenapa belajar di Al-Ilmi</h2>
        </div>

        <ul className="mt-14 grid gap-10 sm:grid-cols-2">
          {features.map(({ title, description }) => (
            <li key={title} className="sk-tempel">
              <h3 className="sk-tulisan">{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}