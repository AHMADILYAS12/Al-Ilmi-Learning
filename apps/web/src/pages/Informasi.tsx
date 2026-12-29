import '@fontsource/andika/400.css'
import '@fontsource/andika/700.css'
import '@fontsource/gochi-hand/400.css'
import { Link } from 'react-router-dom'

type Section = {
  id: string
  label: string
}

type Fact = {
  label: string
  value: string
}

type Fee = {
  program: string
  level: string
  meetings: string
  monthly: string
}

type Faq = {
  question: string
  answer: string
}

const sections: readonly Section[] = [
  { id: 'profil', label: 'Profil' },
  { id: 'visi-misi', label: 'Visi dan misi' },
  { id: 'biaya', label: 'Biaya' },
  { id: 'tata-tertib', label: 'Tata tertib' },
  { id: 'faq', label: 'Pertanyaan umum' },
]

const facts: readonly Fact[] = [
  { label: 'Berdiri sejak', value: '2018' },
  { label: 'Jenjang', value: 'TK, SD, dan SMP' },
  { label: 'Jumlah siswa per kelas', value: 'Maksimal 30 siswa' },
  { label: 'Jam layanan', value: 'Senin–Sabtu, 08.00–18.00' },
]

const missions: readonly string[] = [
  'Menyusun materi sesuai kebutuhan tiap siswa melalui tes diagnostik.',
  'Menjaga kelas tetap kecil agar tutor bisa membimbing secara personal.',
  'Melaporkan kehadiran dan perkembangan belajar kepada orang tua secara rutin.',
  'Membangun kebiasaan belajar yang mandiri dan percaya diri.',
]

const fees: readonly Fee[] = [
  { program: 'Bimbel SD', level: 'Kelas 1–6', meetings: '2 kali seminggu', monthly: 'Rp 250.000' },
  { program: 'Bimbel SMP', level: 'Kelas 7–9', meetings: '3 kali seminggu', monthly: 'Rp 350.000' },
]

const rules: readonly string[] = [
  'Siswa hadir 10 menit sebelum kelas dimulai.',
  'Izin tidak hadir disampaikan paling lambat 2 jam sebelum kelas lewat akun atau WhatsApp.',
  'Pertemuan yang tidak hadir karena izin dapat diganti pada jadwal kelas lain yang tersedia.',
  'Pembayaran bulanan paling lambat tanggal 10 setiap bulan.',
  'Siswa menjaga ketertiban dan kebersihan ruang belajar.',
]

const faqs: readonly Faq[] = [
  {
    question: 'Apakah ada kelas percobaan?',
    answer: 'Ada. Siswa baru bisa mengikuti satu pertemuan percobaan setelah menyelesaikan tes diagnostik.',
  },
  {
    question: 'Bagaimana cara orang tua memantau perkembangan anak?',
    answer: 'Orang tua dapat masuk ke akun untuk melihat kehadiran, nilai latihan, dan catatan tutor.',
  },
  {
    question: 'Apakah jadwal bisa diubah?',
    answer: 'Bisa, selama kelas lain pada jenjang yang sama masih memiliki tempat kosong.',
  },
  {
    question: 'Apa saja yang termasuk dalam biaya bulanan?',
    answer: 'Biaya mencakup pertemuan kelas, modul latihan, dan laporan perkembangan bulanan.',
  },
]

export default function Informasi() {
  return (
    <div className="sk-page sk-info">
      <div className="mx-auto max-w-6xl px-4 pt-3 pb-8 sm:px-8">
        <div className="sk-info-grid grid gap-5">
          <nav
            aria-label="Daftar isi halaman"
            className="sk-info-index flex flex-wrap gap-1.5"
          >
            {sections.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="sk-info-index-link">
                {label}
              </a>
            ))}
          </nav>

          <div className="min-w-0 space-y-5">
            <section id="profil" className="scroll-mt-4">
              <h2 className="sk-tulisan">Profil</h2>
              <p className="sk-info-isi">
                Al-Ilmi Learning adalah bimbingan belajar yang menggabungkan kelas tatap muka berukuran kecil dengan sistem
                pengelolaan online. Jadwal, absensi, nilai latihan, dan pembayaran tercatat di satu tempat, sehingga siswa,
                orang tua, dan tutor selalu memegang informasi yang sama.
              </p>
              <dl className="sk-info-fakta">
                {facts.map(({ label, value }) => (
                  <div key={label} className="sk-kertas sk-info-fakta-kartu">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="visi-misi" className="scroll-mt-4">
              <h2 className="sk-tulisan">Visi dan misi</h2>
              <p className="sk-papan sk-info-visi">
                Menjadi tempat belajar yang membuat setiap siswa paham, bukan sekadar hafal.
              </p>
              <ul className="sk-info-daftar">
                {missions.map((mission) => (
                  <li key={mission}>{mission}</li>
                ))}
              </ul>
            </section>

            <section id="biaya" className="scroll-mt-4">
              <h2 className="sk-tulisan">Biaya</h2>
              <p className="sk-info-isi">Biaya pendaftaran Rp 150.000, dibayar sekali saat siswa mulai bergabung.</p>
              <div className="sk-papan-klip sk-info-klip">
                <div className="sk-kertas sk-lembar">
                  <table className="sk-tabel sk-info-tabel">
                    <caption className="sr-only">Biaya bulanan per program</caption>
                    <thead>
                      <tr>
                        <th scope="col">Program</th>
                        <th scope="col">Jenjang</th>
                        <th scope="col">Pertemuan</th>
                        <th scope="col" className="text-right">Per bulan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fees.map(({ program, level, meetings, monthly }) => (
                        <tr key={program}>
                          <th scope="row">{program}</th>
                          <td>{level}</td>
                          <td>{meetings}</td>
                          <td className="whitespace-nowrap text-right font-bold">{monthly}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section id="tata-tertib" className="scroll-mt-4">
              <h2 className="sk-tulisan">Tata tertib</h2>
              <ol className="sk-info-daftar sk-info-aturan">
                {rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ol>
            </section>

            <section id="faq" className="scroll-mt-4">
              <h2 className="sk-tulisan">Pertanyaan umum</h2>
              <div className="sk-kertas sk-info-faq">
                {faqs.map(({ question, answer }) => (
                  <details key={question} className="sk-info-faq-item">
                    <summary>
                      <span>{question}</span>
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="sk-info-panah">
                        <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className="sk-kain sk-info-ajakan">
              <div>
                <h3 className="sk-tulisan">Masih ada pertanyaan?</h3>
                <p>Hubungi kami lewat WhatsApp 0812-0000-0000 pada jam layanan.</p>
              </div>
              <Link to="/register" className="sk-btn sk-btn-pensil w-full sm:w-auto">
                Daftar sekarang
              </Link>
            </section>
          </div>
        </div>
      </div>

      <footer className="sk-hak-cipta text-center">© 2026 Al-Ilmi Learning</footer>
    </div>
  )
}
