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
  { label: 'Jenjang', value: 'SD, SMP, SMA, dan persiapan UTBK' },
  { label: 'Jumlah siswa per kelas', value: 'Maksimal 12 siswa' },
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
  { program: 'Bimbel SMA', level: 'Kelas 10–12', meetings: '3 kali seminggu', monthly: 'Rp 450.000' },
  { program: 'Persiapan UTBK', level: 'Kelas 12 dan alumni', meetings: '4 kali seminggu', monthly: 'Rp 600.000' },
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

const headingClass = 'text-2xl font-bold tracking-tight text-slate-900'

export default function Informasi() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <a href="/" className="text-lg font-bold tracking-tight text-slate-900" aria-label="Al-Ilmi Learning, beranda">
            Al-Ilmi Learning
          </a>
          <nav aria-label="Navigasi utama" className="flex items-center gap-2">
            <a href="/" className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900">
              Beranda
            </a>
            <a
              href="/informasi"
              aria-current="page"
              className="rounded-lg bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-700"
            >
              Informasi
            </a>
            <a href="/login" className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 sm:block">
              Masuk
            </a>
            <a href="/register" className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
              Daftar
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Informasi bimbel</h1>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-600">
          Profil, biaya, dan aturan belajar di Al-Ilmi Learning, supaya Anda tahu apa yang akan dijalani sebelum mendaftar.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[200px_1fr]">
          <nav
            aria-label="Daftar isi halaman"
            className="flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible"
          >
            {sections.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="min-w-0 space-y-14">
            <section id="profil" className="scroll-mt-24">
              <h2 className={headingClass}>Profil</h2>
              <p className="mt-4 max-w-3xl leading-7 text-slate-600">
                Al-Ilmi Learning adalah bimbingan belajar yang menggabungkan kelas tatap muka berukuran kecil dengan sistem
                pengelolaan online. Jadwal, absensi, nilai latihan, dan pembayaran tercatat di satu tempat, sehingga siswa,
                orang tua, dan tutor selalu memegang informasi yang sama.
              </p>
              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                {facts.map(({ label, value }) => (
                  <div key={label} className="rounded-xl border border-slate-200 p-4">
                    <dt className="text-sm text-slate-500">{label}</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="visi-misi" className="scroll-mt-24">
              <h2 className={headingClass}>Visi dan misi</h2>
              <p className="mt-4 rounded-2xl bg-emerald-50 p-6 text-lg font-medium leading-8 text-emerald-900">
                Menjadi tempat belajar yang membuat setiap siswa paham, bukan sekadar hafal.
              </p>
              <ul className="mt-6 space-y-3">
                {missions.map((mission) => (
                  <li key={mission} className="flex gap-3 leading-7 text-slate-600">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
                    {mission}
                  </li>
                ))}
              </ul>
            </section>

            <section id="biaya" className="scroll-mt-24">
              <h2 className={headingClass}>Biaya</h2>
              <p className="mt-4 text-slate-600">Biaya pendaftaran Rp 150.000, dibayar sekali saat siswa mulai bergabung.</p>
              <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-130 text-left text-sm">
                  <caption className="sr-only">Biaya bulanan per program</caption>
                  <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                    <tr>
                      <th scope="col" className="px-5 py-3.5 font-semibold">Program</th>
                      <th scope="col" className="px-5 py-3.5 font-semibold">Jenjang</th>
                      <th scope="col" className="px-5 py-3.5 font-semibold">Pertemuan</th>
                      <th scope="col" className="px-5 py-3.5 text-right font-semibold">Per bulan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {fees.map(({ program, level, meetings, monthly }) => (
                      <tr key={program}>
                        <th scope="row" className="px-5 py-4 font-semibold text-slate-800">{program}</th>
                        <td className="px-5 py-4 text-slate-600">{level}</td>
                        <td className="px-5 py-4 text-slate-600">{meetings}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-slate-900">{monthly}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="tata-tertib" className="scroll-mt-24">
              <h2 className={headingClass}>Tata tertib</h2>
              <ul className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200">
                {rules.map((rule) => (
                  <li key={rule} className="px-5 py-4 leading-7 text-slate-600">
                    {rule}
                  </li>
                ))}
              </ul>
            </section>

            <section id="faq" className="scroll-mt-24">
              <h2 className={headingClass}>Pertanyaan umum</h2>
              <div className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200">
                {faqs.map(({ question, answer }) => (
                  <details key={question} className="group px-5 py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-800">
                      {question}
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                        className="size-4 shrink-0 text-slate-400 transition group-open:rotate-180"
                      >
                        <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </summary>
                    <p className="mt-3 leading-7 text-slate-600">{answer}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-emerald-700 p-8 text-white sm:flex-row sm:items-center">
              <div>
                <p className="text-xl font-bold">Masih ada pertanyaan?</p>
                <p className="mt-1 text-emerald-100">Hubungi kami lewat WhatsApp 0812-0000-0000 pada jam layanan.</p>
              </div>
              <a
                href="/register"
                className="shrink-0 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                Daftar sekarang
              </a>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 px-5 py-6 text-center text-xs text-slate-500">
        © 2026 Al-Ilmi Learning
      </footer>
    </div>
  )
}