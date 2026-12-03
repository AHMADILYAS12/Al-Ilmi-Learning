const kontak = {
  description: ['Bimbingan belajar untuk jenjang', 'TK, SD, dan SMP.'],
  addressLines: ['Kp.Babakan, Cipatik', 'Kec.Cihampelas,', 'Kab. Bandung barat.'],
  hoursLines: ['Senin–Sabtu, 13.00–17.00', 'WhatsApp: 0812-0000-0000'],
}

type KontakProps = {
  /** true: dipakai sebagai halaman sendiri (/kontak), isi di tengah layar.
      false (bawaan): dipakai sebagai footer di bawah Beranda. */
  tengah?: boolean
}

const Kontak = ({ tengah = false }: KontakProps) => {
  return (
    // "!" perlu karena .sk-page memakai min-height: 100vh di luar @layer.
    // 4.75rem = perkiraan tinggi navbar; sesuaikan kalau navbar diubah.
    <footer
      id="kontak"
      className={`sk-page flex scroll-mt-20 flex-col ${
        tengah ? 'min-h-[calc(100dvh-4.75rem)]!' : 'min-h-0!'
      }`}
    >
      <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${tengah ? 'my-auto py-8' : ''}`}>
        <span className="sk-plakat px-5">Al-Ilmi Learning</span>

        <div className="sk-kertas sk-catatan mt-6 grid gap-8 md:grid-cols-3">
          <div>
            <p className="sk-tulisan">Tentang kami</p>
            <p className="mt-1">{kontak.description}</p>
          </div>
          <div>
            <p className="sk-tulisan">Alamat</p>
            <address className="mt-1">
              {kontak.addressLines.map((line, index) => (
                <span key={line}>
                  {index > 0 && <br />}
                  {line}
                </span>
              ))}
            </address>
          </div>
          <div>
            <p className="sk-tulisan">Jam layanan</p>
            <p className="mt-1">
              {kontak.hoursLines.map((line, index) => (
                <span key={line}>
                  {index > 0 && <br />}
                  {line}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      <p className={`sk-hak-cipta ${tengah ? 'mt-0!' : ''}`}>© 2026 Al-Ilmi Learning</p>
    </footer>
  )
}

export default Kontak
