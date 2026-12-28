import '@fontsource/andika/400.css'
import '@fontsource/andika/700.css'
import '@fontsource/gochi-hand/400.css'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import HeroSlides from '../components/HeroSlides'
import JadwalSingkat from '../components/JadwalSingkat'
import Kontak from './Kontak'

/* ---------- Data: diselaraskan dengan halaman Informasi, Jadwal, dan Keunggulan ---------- */

const wadah = 'mx-auto w-full max-w-6xl px-5 sm:px-8'

const fakta = [
  { label: 'Jenjang', nilai: 'TK, SD, dan SMP' },
  { label: 'Jumlah siswa per kelas', nilai: 'Maksimal 12 siswa' },
  { label: 'Jam layanan', nilai: 'Senin–Sabtu, 08.00–18.00' },
  { label: 'Biaya pendaftaran', nilai: 'Rp 150.000, dibayar sekali' },
]

const program = [
  {
    jenjang: 'TK',
    judul: 'Membaca dan berhitung',
    isi: 'Membiasakan membaca, menulis, dan berhitung dengan pendampingan yang sabar.',
    fokus: 'Calistung dan kebiasaan belajar',
    mapel: 'Baca, Menulis',
  },
  {
    jenjang: 'SD',
    judul: 'Fondasi pelajaran sekolah',
    isi: 'Materi disesuaikan dengan kurikulum sekolah dan kebutuhan tiap siswa setelah tes diagnostik.',
    fokus: 'Matematika dan bahasa',
    mapel: 'Matematika, B. Indonesia',
  },
  {
    jenjang: 'SMP',
    judul: 'Pendampingan sampai ujian',
    isi: 'Membahas materi yang mulai berat, melatih soal, dan mempersiapkan ujian sekolah.',
    fokus: 'Pemahaman konsep dan latihan',
    mapel: 'Matematika, IPA, B. Inggris',
  },
]

const keunggulan = [
  {
    judul: 'Kelas kecil',
    isi: 'Maksimal 12 siswa per kelas supaya tutor sempat memperhatikan kesulitan tiap siswa.',
  },
  {
    judul: 'Materi sesuai kebutuhan',
    isi: 'Tutor mencari bagian yang belum dikuasai lewat tes diagnostik, lalu menyusun materi dari sana.',
  },
  {
    judul: 'Orang tua ikut memantau',
    isi: 'Kehadiran, nilai latihan, dan catatan tutor bisa dilihat kapan saja lewat akun.',
  },
  {
    judul: 'Jadwal dan tagihan tertata',
    isi: 'Jadwal, absensi, dan pembayaran dikelola dalam satu sistem, tanpa catatan tercecer.',
  },
]

const yangTercatat = [
  'Jadwal kelas per hari dan jam belajar',
  'Kehadiran serta izin tidak hadir',
  'Nilai latihan dan catatan tutor',
  'Tagihan dan riwayat pembayaran',
]

const tanyaJawab = [
  {
    tanya: 'Apakah ada kelas percobaan?',
    jawab: 'Ada. Siswa baru bisa mengikuti satu pertemuan percobaan setelah menyelesaikan tes diagnostik.',
  },
  {
    tanya: 'Bagaimana cara orang tua memantau perkembangan anak?',
    jawab: 'Orang tua dapat masuk ke akun untuk melihat kehadiran, nilai latihan, dan catatan tutor.',
  },
]

const JudulBagian = ({ children }: { children: ReactNode }) => (
  <header className="sk-judul sk-judul-rapi">{children}</header>
)

const Beranda = () => {
  return (
    <div className="sk-page sk-beranda">
      <div>
        {/* ===== HERO: satu titik fokus, papan tulis berbingkai ===== */}
        <section className="sk-hero" aria-labelledby="beranda-judul">
          <div className={wadah}>
            <div className="sk-bingkai">
              <div className="sk-papan">
                <div className="sk-hero-grid grid items-center gap-8">
                  <div>
                    <h1 id="beranda-judul" className="sk-judul-kapur">
                      <span className="sk-tulis">Tempat belajar yang membuat</span>{' '}
                      <span className="sk-tulis sk-tulis-2">setiap siswa paham</span>
                    </h1>
                    <p className="sk-teks-kapur">
                      Bimbel tatap muka kelas kecil untuk TK, SD, dan SMP. Jadwal, absensi, nilai latihan,
                      dan pembayaran tercatat di satu akun.
                    </p>
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <Link to="/register" className="sk-btn sk-btn-pensil w-full sm:w-auto">
                        Daftar kelas
                      </Link>
                      <a href="#program" className="sk-btn sk-btn-kapur w-full sm:w-auto">
                        Lihat program
                      </a>
                    </div>
                  </div>

                  <figure className="sk-foto-papan mx-auto w-full max-w-[16rem] lg:max-w-none">
                    <div className="sk-foto">
                      <HeroSlides overlay={false} />
                    </div>
                    <figcaption className="sk-tulisan">Al-Ilmi Learning</figcaption>
                  </figure>
                </div>
              </div>
            </div>

            {/* Rak kapur di bawah papan: detail identitas papan tulis */}
            <div className="sk-rak-kapur" aria-hidden="true">
              <span className="sk-kapur-batang" style={{ left: '2.5rem', transform: 'rotate(-3deg)' }} />
              <span className="sk-kapur-batang" style={{ left: '5.8rem', width: '34px', transform: 'rotate(5deg)' }} />
              <span className="sk-penghapus" />
            </div>
          </div>
        </section>

        {/* ===== RINGKASAN FAKTA: angka nyata dari halaman Informasi ===== */}
        <section className="sk-bagian" aria-label="Ringkasan Al-Ilmi Learning">
          <div className={wadah}>
            <dl className="sk-ringkasan">
              {fakta.map(({ label, nilai }) => (
                <div key={label} className="sk-kertas sk-ringkasan-kartu">
                  <dt>{label}</dt>
                  <dd>{nilai}</dd>
                </div>
              ))}
            </dl>
            <p className="sk-kertas sk-catatan-penghubung">
              Rincian biaya bulanan dan tata tertib ada di{' '}
              <Link to="/informasi#biaya">halaman Informasi</Link>.
            </p>
          </div>
        </section>

        {/* ===== PROGRAM: buku tulis sejajar ===== */}
        <section id="program" className="sk-bagian">
          <div className={wadah}>
            <JudulBagian>
              <h2>Program per jenjang</h2>
              <p>Setiap siswa mengikuti tes diagnostik agar materi disesuaikan dengan kebutuhannya.</p>
            </JudulBagian>

            <div className="sk-daftar-program">
              {program.map((p) => (
                <article key={p.jenjang} className="sk-kertas sk-buku">
                  <div className="sk-buku-isi">
                    <span className="sk-cap">Kelas {p.jenjang}</span>
                    <h3 className="sk-tulisan">{p.judul}</h3>
                    <p>{p.isi}</p>
                    <dl>
                      <div>
                        <dt>Fokus</dt>
                        <dd className="text-right">{p.fokus}</dd>
                      </div>
                      <div>
                        <dt>Mapel</dt>
                        <dd className="text-right">{p.mapel}</dd>
                      </div>
                    </dl>
                    <Link to="/register" className="sk-tautan-program">
                      Daftar kelas {p.jenjang}
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <p className="sk-kertas sk-catatan-penghubung">
              Jadwal pertemuan tiap jenjang tersedia di <Link to="/jadwal">halaman Jadwal</Link>.
            </p>
          </div>
        </section>

        {/* ===== KEUNGGULAN: catatan sejajar ===== */}
        <section className="sk-bagian">
          <div className={wadah}>
            <JudulBagian>
              <h2>Kenapa belajar di Al-Ilmi Learning</h2>
              <p>Kelas tetap kecil, dan orang tua bisa mengikuti perkembangan belajar anak.</p>
            </JudulBagian>

            <ul className="sk-daftar-keunggulan">
              {keunggulan.map((k) => (
                <li key={k.judul} className="sk-catatan-keunggulan">
                  <h3 className="sk-tulisan">{k.judul}</h3>
                  <p>{k.isi}</p>
                </li>
              ))}
            </ul>

            <p className="sk-kertas sk-catatan-penghubung">
              <Link to="/keunggulan">Lihat halaman keunggulan</Link>
            </p>
          </div>
        </section>

        {/* ===== JADWAL: papan jepit ===== */}
        <JadwalSingkat />

        {/* ===== SATU AKUN DAN PERTANYAAN: dua kolom seimbang ===== */}
        <section className="sk-bagian">
          <div className={wadah}>
            <JudulBagian>
              <h2>Yang tercatat di satu akun</h2>
              <p>Orang tua dan siswa memegang informasi yang sama tanpa menunggu laporan manual.</p>
            </JudulBagian>

            <div className="sk-bagian-pasangan">
              <div className="sk-kertas sk-panel-akun">
                <h3 className="sk-tulisan">Dari akun siswa dan orang tua</h3>
                <ul>
                  {yangTercatat.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link to="/register" className="sk-btn sk-btn-zamrud">
                  Buat akun
                </Link>
              </div>

              <div className="sk-kertas sk-panel-tanya">
                <h3 className="sk-tulisan">Pertanyaan yang sering muncul</h3>
                {tanyaJawab.map(({ tanya, jawab }) => (
                  <details key={tanya}>
                    <summary>{tanya}</summary>
                    <p>{jawab}</p>
                  </details>
                ))}
                <p className="sk-kertas sk-catatan-penghubung">
                  <Link to="/informasi#faq">Baca semua pertanyaan umum</Link>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== AJAKAN DAFTAR ===== */}
        <section className="sk-bagian">
          <div className={wadah}>
            <div className="sk-kain sk-ajakan">
              <div>
                <h2 className="sk-tulisan">Siap mulai belajar?</h2>
                <p>
                  Daftar akun siswa atau orang tua, atau hubungi kami untuk bertanya soal kelas dan biaya.
                </p>
              </div>
              <div className="sk-ajakan-tombol">
                <Link to="/register" className="sk-btn sk-btn-pensil w-full sm:w-auto">
                  Daftar kelas
                </Link>
                <Link to="/kontak" className="sk-btn sk-btn-kertas w-full sm:w-auto">
                  Hubungi kami
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Kontak />
    </div>
  )
}

export default Beranda
