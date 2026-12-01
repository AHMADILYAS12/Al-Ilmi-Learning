import '@fontsource/andika/400.css'
import '@fontsource/andika/700.css'
import '@fontsource/gochi-hand/400.css'
import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig, useReducedMotion, type Variants } from 'framer-motion'
import HeroSlides from '../components/HeroSlides'
import JadwalSingkat from '../components/JadwalSingkat'

/* ---------- Data (ubah sesuai kondisi bimbel) ---------- */
const program = [
  {
    jenjang: 'TK',
    judul: 'Fondasi yang kuat',
    isi: 'Calistung, matematika dasar, dan kebiasaan belajar. Anak dibimbing pelan-pelan sampai paham.',
    mapel: 'Baca, Tulis',
    pertemuan: '2 kali seminggu',
    kelas: 'Maksimal 8 siswa',
  },
  {
    jenjang: 'SD',
    judul: 'Fondasi yang kuat',
    isi: 'Calistung, matematika dasar, dan kebiasaan belajar. Anak dibimbing pelan-pelan sampai paham.',
    mapel: 'Matematika, B. Indonesia',
    pertemuan: '2 kali seminggu',
    kelas: 'Maksimal 25 siswa',
  },

  {
    jenjang: 'SMP',
    judul: 'Naik kelas dengan percaya diri',
    isi: 'Pendampingan PR dan persiapan ujian untuk mapel yang mulai terasa berat.',
    mapel: 'Matematika, IPA, B. Inggris',
    pertemuan: '2 kali seminggu',
    kelas: 'Maksimal 25 siswa',
  },
]

const keunggulan = [
  {
    judul: 'Kelas kecil',
    isi: 'Satu tutor memegang sedikit siswa, jadi setiap anak sempat ditanya dan dikoreksi langsung.',
  },
  {
    judul: 'Tutor berpengalaman',
    isi: 'Tutor kami terbiasa menjelaskan materi yang sama dengan beberapa cara sampai anak mengerti.',
  },
  {
    judul: 'Orang tua ikut memantau',
    isi: 'Kehadiran dan perkembangan anak bisa dilihat kapan saja dari akun orang tua.',
  },
  {
    judul: 'Mulai dari yang sulit',
    isi: 'Di pertemuan awal, tutor mencari tahu bagian mana yang belum dikuasai, lalu mulai dari sana.',
  },
]

const langkah = [
  { judul: 'Buat akun', isi: 'Orang tua mendaftar dengan data singkat anak.' },
  { judul: 'Pilih kelas', isi: 'Pilih jenjang, mapel, dan jam yang cocok.' },
  { judul: 'Ikut pertemuan pertama', isi: 'Tutor menilai kemampuan anak untuk menyusun rencana belajar.' },
  { judul: 'Pantau perkembangan', isi: 'Lihat kehadiran dan catatan tutor dari akun Anda.' },
]

const testimoni = [
  {
    nama: 'Ibu Rina',
    peran: 'Orang tua siswa SD',
    isi: 'Anak saya dulu takut pelajaran matematika. Sekarang dia yang minta berangkat les.',
  },
  {
    nama: 'Bapak Hendra',
    peran: 'Orang tua siswa SMP',
    isi: 'Saya bisa lihat anak hadir atau tidak dari akun. Jadi tidak perlu bertanya terus.',
  },
  {
    nama: 'Salsa',
    peran: 'Siswa SMP',
    isi: 'Tutornya sabar. Kalau saya belum paham, dijelaskan lagi dengan contoh lain.',
  },
]

const wadah = 'mx-auto max-w-6xl px-5 sm:px-8'

/* ---------- Animasi ----------
   Framer Motion menulis `transform` inline yang menimpa `transform: rotate()`
   di CSS, jadi kemiringan akhir tiap elemen (nilai "rest") ditulis di sini. */

const viewport = { once: true, amount: 0.15 } as const

const miringBuku = [-0.8, 0.7, -0.8]
const miringTempel = [-1.6, 1.2, 0.8, -1]
const miringCatatan = [-1.2, 0.8, -0.5]

// Induk grid: anak-anaknya muncul satu per satu
const susunan: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14 } },
}

// Kertas dijatuhkan ke meja, lalu berhenti pada kemiringannya
const jatuh: Variants = {
  hidden: (rest: number) => ({ opacity: 0, y: -50, rotate: rest + 6 }),
  show: (rest: number) => ({
    opacity: 1,
    y: 0,
    rotate: rest,
    transition: { type: 'spring', stiffness: 110, damping: 14 },
  }),
}

// Sticky note ditempel: mulai agak besar lalu menempel
const tempel: Variants = {
  hidden: (rest: number) => ({ opacity: 0, scale: 1.3, rotate: rest - 5 }),
  show: (rest: number) => ({
    opacity: 1,
    scale: 1,
    rotate: rest,
    transition: { type: 'spring', stiffness: 220, damping: 16 },
  }),
}

// Kertas yang naik pelan dan tetap miring
const muncul: Variants = {
  hidden: (rest: number) => ({ opacity: 0, y: 40, rotate: rest }),
  show: (rest: number) => ({
    opacity: 1,
    y: 0,
    rotate: rest,
    transition: { duration: 0.55, ease: 'easeOut' },
  }),
}

// Kartu langkah (tanpa kemiringan)
const naik: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

// Lencana nomor: berputar lalu "klik" di tempatnya
const lencana: Variants = {
  hidden: { scale: 0, rotate: -120 },
  show: {
    scale: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 260, damping: 14, delay: 0.2 },
  },
}

/* Judul section: kertas ditempel dari atas.
   `sisi` menggeser kertas ke kiri atau kanan supaya ritme antar section
   tidak monoton. Di layar kecil semuanya tetap lebar penuh. */
const Judul = ({
  className = '',
  sisi = 'kiri',
  children,
}: {
  className?: string
  sisi?: 'kiri' | 'kanan'
  children: ReactNode
}) => (
  <motion.header
    className={`sk-judul ${sisi === 'kanan' ? 'md:ml-auto' : ''} ${className}`}
    initial={{ opacity: 0, y: -24, rotate: sisi === 'kanan' ? 4 : -4 }}
    whileInView={{ opacity: 1, y: 0, rotate: sisi === 'kanan' ? 1 : -1 }}
    viewport={viewport}
    transition={{ type: 'spring', stiffness: 120, damping: 13 }}
  >
    {children}
  </motion.header>
)

const Beranda = () => {
  const kurangiGerak = useReducedMotion()

  // Gulir halus ke #program, kecuali pengguna meminta gerakan dikurangi
  const keProgram = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('program')
    if (!target) return
    e.preventDefault()
    target.scrollIntoView({ behavior: kurangiGerak ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    // reducedMotion="user": gerakan dimatikan otomatis untuk pengguna yang
    // mengaktifkan "reduce motion" di perangkatnya.
    <MotionConfig reducedMotion="user">
      <div className="sk-page">
        <main>
          {/* ===== HERO ===== */}
          <section className="sk-hero">
            <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.45fr_0.55fr] lg:gap-10">
              <div>
                <div className="sk-bingkai">
                  <div className="sk-papan">
                    {/* Judul "ditulis kapur" lewat CSS; teks dan tombol muncul
                        setelah tulisan hampir selesai. */}
                    <h1 className="sk-judul-kapur">
                      <span className="sk-tulis">Bimbel yang tahu di mana</span>{' '}
                      <span className="sk-tulis sk-tulis-2">kesulitan belajar anakmu</span>
                    </h1>
                    <motion.p
                      className="sk-teks-kapur"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.2, duration: 0.6, ease: 'easeOut' }}
                    >
                      Kelas kecil dengan tutor berpengalaman, dan orang tua bisa memantau kehadiran serta
                      perkembangan anak langsung dari akun.
                    </motion.p>
                    <motion.div
                      className="mt-8 flex flex-col gap-4 sm:flex-row"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.7, duration: 0.6, ease: 'easeOut' }}
                    >
                      <Link to="/register" className="sk-btn sk-btn-pensil w-full sm:w-auto">
                        Daftar kelas
                      </Link>
                      <a
                        href="#program"
                        onClick={keProgram}
                        className="sk-btn sk-btn-kapur w-full sm:w-auto"
                      >
                        Lihat program
                      </a>
                    </motion.div>
                  </div>
                </div>

                {/* Rak kapur di bawah papan: hanya hiasan */}
                <div className="sk-rak-kapur" aria-hidden="true">
                  <span className="sk-kapur-batang" style={{ left: '2.5rem', transform: 'rotate(-3deg)' }} />
                  <span className="sk-kapur-batang" style={{ left: '5.8rem', width: '34px', transform: 'rotate(5deg)' }} />
                  <span className="sk-penghapus" />
                </div>
              </div>

              {/* Foto polaroid dijatuhkan ke meja. Di layar kecil dibuat lebih
                  mungil supaya tidak mendominasi setelah teks hero. */}
              <motion.figure
                className="sk-polaroid max-w-[17rem] sm:max-w-[20rem] lg:max-w-none"
                initial={{ opacity: 0, y: -70, rotate: 10 }}
                animate={{ opacity: 1, y: 0, rotate: 2.6 }}
                transition={{ type: 'spring', stiffness: 110, damping: 13, delay: 0.5 }}
              >
                <div className="sk-foto">
                  <HeroSlides overlay={false} />
                </div>
                <figcaption className="sk-tulisan">Al-Ilmi Learning</figcaption>
              </motion.figure>
            </div>
          </section>

          {/* ===== PROGRAM: buku tulis berspiral ===== */}
          <section id="program" className="sk-bagian">
            <div className={wadah}>
              <Judul className="mb-12 lg:mb-14">
                <h2>Program untuk setiap jenjang</h2>
                <p>Pilih jenjang anak Anda. Materi disesuaikan dengan kurikulum di sekolahnya.</p>
              </Judul>

              {/* Satu kolom di bawah lg (kertas bergaris butuh lebar), tiga kolom
                  di lg ke atas dengan buku tengah sedikit turun seperti diletakkan
                  tidak sejajar di meja. */}
              <motion.div
                className="mx-auto grid max-w-xl items-start gap-10 lg:max-w-none lg:grid-cols-3 lg:gap-8"
                variants={susunan}
                initial="hidden"
                whileInView="show"
                viewport={viewport}
              >
                {program.map((p, i) => (
                  <motion.article
                    key={p.jenjang}
                    className="sk-kertas sk-buku lg:even:mt-12"
                    variants={jatuh}
                    custom={miringBuku[i % miringBuku.length]}
                  >
                    <div className="sk-spiral" aria-hidden="true" />
                    <div className="sk-buku-isi">
                      <h3 className="sk-tulisan">{p.judul}</h3>
                      <span className="sk-cap">Kelas {p.jenjang}</span>
                      <p>{p.isi}</p>
                      <dl>
                        <div>
                          <dt>Mapel</dt>
                          <dd className="text-right">{p.mapel}</dd>
                        </div>
                        <div>
                          <dt>Pertemuan</dt>
                          <dd className="text-right">{p.pertemuan}</dd>
                        </div>
                        <div>
                          <dt>Kelas</dt>
                          <dd className="text-right">{p.kelas}</dd>
                        </div>
                      </dl>
                      <Link
                        to="/register"
                        className="sk-tulisan mt-[var(--baris)] block w-fit text-[1.2rem] text-[#1c5fa8] underline decoration-[#1c5fa8]/40 decoration-2 underline-offset-4 transition-colors hover:decoration-[#1c5fa8]"
                      >
                        Daftar kelas {p.jenjang}
                      </Link>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            </div>
          </section>

          {/* ===== KEUNGGULAN: sticky note ===== */}
          <section className="sk-bagian">
            <div className={wadah}>
              <Judul sisi="kanan" className="mb-10 lg:mb-12">
                <h2>Kenapa belajar di Al-Ilmi Learning</h2>
              </Judul>

              {/* Kolom kanan (dan kolom genap di lg) diturunkan: tempelan di
                  papan tidak pernah benar-benar sejajar. */}
              <motion.div
                className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7"
                variants={susunan}
                initial="hidden"
                whileInView="show"
                viewport={viewport}
              >
                {keunggulan.map((k, i) => (
                  <motion.div
                    key={k.judul}
                    className="sk-tempel sm:even:mt-8 lg:even:mt-12"
                    variants={tempel}
                    custom={miringTempel[i % miringTempel.length]}
                    // Hover: sticky note "diangkat" dan sedikit diluruskan
                    whileHover={{
                      rotate: 0,
                      scale: 1.04,
                      y: -4,
                      transition: { type: 'spring', stiffness: 300, damping: 18 },
                    }}
                  >
                    <h3 className="sk-tulisan">{k.judul}</h3>
                    <p>{k.isi}</p>
                  </motion.div>
                ))}
              </motion.div>

              <div className="mt-10 text-center">
                <Link to="/keunggulan" className="sk-btn sk-btn-kertas">
                  Baca selengkapnya
                </Link>
              </div>
            </div>
          </section>

          {/* ===== JADWAL: papan jepit ===== */}
          <section className="sk-bagian">
            <JadwalSingkat />
          </section>

          {/* ===== CARA DAFTAR: kartu indeks bernomor =====
              Urutan langkah memang berurutan, jadi nomor dipakai dan di layar
              lebar ada jejak jahitan yang menyambung dari kartu ke kartu. */}
          <section className="sk-bagian">
            <div className={wadah}>
              <Judul className="mb-10">
                <h2>Cara mendaftar</h2>
                <p>Empat langkah, bisa selesai dalam beberapa menit.</p>
              </Judul>

              <motion.ol
                className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:before:absolute lg:before:inset-x-8 lg:before:top-2 lg:before:border-t-2 lg:before:border-dashed lg:before:border-white/55 lg:before:content-['']"
                variants={susunan}
                initial="hidden"
                whileInView="show"
                viewport={viewport}
              >
                {langkah.map((l, i) => (
                  <motion.li key={l.judul} className="sk-kertas sk-kartu" variants={naik}>
                    <motion.span className="sk-lencana" aria-hidden="true" variants={lencana}>
                      {i + 1}
                    </motion.span>
                    <h3>{l.judul}</h3>
                    <p>{l.isi}</p>
                  </motion.li>
                ))}
              </motion.ol>
            </div>
          </section>

          {/* ===== TESTIMONI: catatan tulisan tangan ===== */}
          <section className="sk-bagian">
            <div className={wadah}>
              <Judul sisi="kanan" className="mb-8 lg:mb-12">
                <h2>Kata orang tua dan siswa</h2>
              </Judul>

              <motion.div
                className="mx-auto grid max-w-xl gap-8 lg:max-w-none lg:grid-cols-3"
                variants={susunan}
                initial="hidden"
                whileInView="show"
                viewport={viewport}
              >
                {testimoni.map((t, i) => (
                  <motion.figure
                    key={t.nama}
                    className="sk-kertas sk-catatan"
                    variants={muncul}
                    custom={miringCatatan[i % miringCatatan.length]}
                  >
                    {/* Kutipan ditulis dengan font tangan, bukan <p>, supaya
                        tidak tertimpa gaya paragraf .sk-catatan. */}
                    <blockquote className="sk-tulisan text-[1.3rem] leading-[1.5] text-[#1f2d3d]">
                      “{t.isi}”
                    </blockquote>
                    <figcaption className="mt-5 border-t border-dashed border-[#bcd4ea] pt-3">
                      <span className="block text-[0.95rem] font-bold">{t.nama}</span>
                      <span className="text-sm text-[#44556a]">{t.peran}</span>
                    </figcaption>
                  </motion.figure>
                ))}
              </motion.div>
            </div>
          </section>

          {/* ===== AJAKAN DAFTAR: kain jahit ===== */}
          <section className="sk-bagian">
            <div className={wadah}>
              <motion.div
                className="sk-kain text-center md:grid md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:text-left"
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={viewport}
                transition={{ type: 'spring', stiffness: 100, damping: 16 }}
              >
                <div>
                  <h2 className="sk-tulisan text-3xl sm:text-4xl">Siap mulai belajar bersama kami?</h2>
                  <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/90 md:mx-0">
                    Daftar sekarang, atau hubungi kami kalau masih ingin bertanya soal kelas dan biaya.
                  </p>
                </div>
                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center md:mt-0 md:flex-col">
                  <Link to="/register" className="sk-btn sk-btn-pensil w-full sm:w-auto md:w-full">
                    Daftar kelas
                  </Link>
                  <Link to="/kontak" className="sk-btn sk-btn-kertas w-full sm:w-auto md:w-full">
                    Hubungi kami
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>
        </main>
      </div>
    </MotionConfig>
  )
}

export default Beranda
