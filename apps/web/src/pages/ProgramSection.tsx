type Program = {
  name: string
  level: string
  subjects: string
  meetings: string
  duration: string
}

// Ubah daftar program di sini.
const programs: readonly Program[] = [
  {
    name: 'Bimbel TK',
    level: ' ',
    subjects: 'Membaca, berhitung, matematika dasar, dan bahasa Indonesia.',
    meetings: '6 kali seminggu',
    duration: '60 menit',
  },
  {
    name: 'Bimbel SD',
    level: 'Kelas 1–6',
    subjects: 'Membaca, berhitung, matematika dasar, dan bahasa Indonesia.',
    meetings: '6 kali seminggu',
    duration: '60 menit',
  },
  {
    name: 'Bimbel SMP',
    level: 'Kelas 7–9',
    subjects: 'Matematika, IPA, bahasa Inggris, dan persiapan ujian sekolah.',
    meetings: '6 kali seminggu',
    duration: '60 menit',
  },
]

type ProgramSectionProps = {
  /** true: dipakai sebagai halaman sendiri (/program), isi di tengah layar.
      false (bawaan): dipakai sebagai bagian di Beranda. */
  tengah?: boolean
}

export default function ProgramSection({ tengah = false }: ProgramSectionProps) {
  return (
    // "!" perlu karena .sk-page memakai min-height: 100vh di luar @layer.
    // 4.75rem = perkiraan tinggi navbar; sesuaikan kalau navbar diubah.
    <section
      id="program"
      className={`sk-bagian ${tengah ? 'sk-page flex min-h-[calc(100dvh-4.75rem)]! items-center' : ''}`}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="sk-judul">
          <h2>Program belajar</h2>
          <p>
            Pilih program sesuai jenjang. Setelah tes diagnostik, tutor menyesuaikan materi dengan kebutuhan siswa.
          </p>
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-2">
          {programs.map(({ name, level, subjects, meetings, duration }) => (
            <article key={name} className="sk-kertas sk-buku">
              <div className="sk-spiral" aria-hidden="true" />
              <div className="sk-buku-isi">
                <div className="flex flex-wrap items-center justify-between gap-x-3">
                  <h3 className="sk-tulisan">{name}</h3>
                  <span className="sk-cap">{level}</span>
                </div>
                <p>{subjects}</p>
                <dl>
                  <div>
                    <dt>Pertemuan</dt>
                    <dd>{meetings}</dd>
                  </div>
                  <div>
                    <dt>Durasi</dt>
                    <dd>{duration}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}