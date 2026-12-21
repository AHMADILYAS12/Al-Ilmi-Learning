import '@fontsource/andika/400.css'
import '@fontsource/andika/700.css'
import '@fontsource/gochi-hand/400.css'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import PasswordInput from '../../components/PasswordInput'

/* Kerangka bersama halaman Login dan Register.
   - lg ke atas: papan tulis di kiri (kata-kata ditulis kapur), halaman buku di kanan.
   - di bawah lg: hanya halaman buku, papan tulis disembunyikan seperti sebelumnya.
   Semua gaya memakai kelas sk-* dari CSS Beranda, jadi stylesheet yang sama
   harus termuat di halaman ini. */

type AuthShellProps = {
  chalkLines: readonly [string, string]
  chalkText: string
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthShell({ chalkLines, chalkText, title, subtitle, children }: AuthShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      {/* min-h-dvh: pas setinggi layar (dvh memperhitungkan bilah alamat di HP).
          "!" perlu karena .sk-page memakai min-height: 100vh di luar @layer. */}
      <main className="sk-page grid min-h-dvh! lg:grid-cols-[1.05fr_0.95fr]">
        {/* ===== Papan tulis (hanya lg ke atas) ===== */}
        <aside className="hidden items-center justify-center px-10 py-6 lg:flex">
          <div className="w-full max-w-xl">
            <div className="sk-bingkai">
              <div className="sk-papan">
                {/* Ukuran dikecilkan dari hero; "!" perlu karena CSS sk-* tidak berada di @layer */}
                <p className="sk-judul-kapur text-[clamp(1.7rem,2.6vw,2.4rem)]!">
                  <span className="sk-tulis">{chalkLines[0]}</span>{' '}
                  <span className="sk-tulis sk-tulis-2">{chalkLines[1]}</span>
                </p>
                <p className="sk-teks-kapur">{chalkText}</p>
              </div>
            </div>

            {/* Rak kapur: hanya hiasan */}
            <div className="sk-rak-kapur" aria-hidden="true">
              <span className="sk-kapur-batang" style={{ left: '2.5rem', transform: 'rotate(-3deg)' }} />
              <span className="sk-kapur-batang" style={{ left: '5.8rem', width: '34px', transform: 'rotate(5deg)' }} />
              <span className="sk-penghapus" />
            </div>

            <p className="mt-6 text-sm font-bold text-[#3a230f]/80">© 2026 Al-Ilmi Learning</p>
          </div>
        </aside>

        {/* ===== Halaman buku berisi formulir ===== */}
        <section className="flex items-center justify-center px-5 py-4 sm:px-8">
          <div className="w-full max-w-md">
            <motion.div
              className="sk-kertas overflow-hidden"
              initial={{ opacity: 0, y: -36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 110, damping: 15, delay: 0.15 }}
            >
              <div className="sk-spiral" aria-hidden="true" />

              {/* Jarak dan ukuran memakai clamp() berbasis tinggi layar (vh) supaya ikut mengecil di layar pendek. */}
              <div className="px-6 pt-4 pb-5 sm:px-8">
                <div className="mb-[clamp(0.5rem,1.6vh,1.25rem)] flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <Link to="/" className="inline-flex items-center gap-2 sm:gap-3" aria-label="Al-Ilmi Learning, beranda">
                   <span className="sk-lencana-logo" aria-hidden="true">
                        <img src='logo.png'/>
                    </span>
                    <span className="sk-tulisan whitespace-nowrap text-[1.2rem] text-[#1f2d3d] sm:text-[1.4rem]">
                      Al-Ilmi Learning
                    </span>
                  </Link>

                  {/* "!" perlu karena padding .sk-btn berada di luar @layer */}
                  <Link to="/" className="sk-btn sk-btn-kertas px-3! py-1.5! text-xs!">
                    <span className="sm:hidden">Beranda</span>
                    <span className="hidden sm:inline">Kembali ke beranda</span>
                  </Link>
                </div>

                <h1 className="sk-tulisan text-[clamp(1.6rem,3.6vh,2.2rem)] leading-tight text-[#1f2d3d]">{title}</h1>
                {/* Subjudul disembunyikan di layar yang tingginya 700px ke bawah */}
                <p className="mt-1 leading-snug text-[#44556a] [@media(max-height:700px)]:hidden">{subtitle}</p>

                {children}
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

/* Kolom isian: tertekan ke dalam kertas, fokus ditandai warna hijau.
   Garis fokus tebal sudah diberikan oleh .sk-page :focus-visible. */
const inputClass =
  'mt-1.5 block w-full rounded-lg border border-[#8b7a4f]/60 bg-[#fffef6] px-4 py-[clamp(0.5rem,1.3vh,0.75rem)] text-[#1f2d3d] shadow-[inset_0_2px_4px_rgba(60,35,10,0.16)] transition-colors placeholder:text-[#44556a]/70 focus:border-[#0a7c58]'

export function Field({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-[0.9rem] font-bold text-[#1f2d3d]">
      {label}
      <input {...input} className={inputClass} />
    </label>
  )
}

export function PasswordField({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <PasswordInput
      label={label}
      labelClassName="block text-[0.9rem] font-bold text-[#1f2d3d]"
      inputClassName={inputClass}
      {...input}
    />
  )
}

export function FormError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-[#c0392b]/40 bg-[#fdecea] px-3.5 py-2 text-sm font-bold text-[#9b2c20]"
    >
      {message}
    </p>
  )
}