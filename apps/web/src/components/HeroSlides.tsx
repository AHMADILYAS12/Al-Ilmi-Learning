import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-fade'

// Ganti foto di sini. File fotonya ada di folder public/.
// Daftar dikosongkan ([]) = slider tidak tampil dan tidak ada error.
const slides: readonly string[] = ['/hero-1.jpg', '/hero-2.jpg', '/hero-3.jpg']

// Jeda antar foto (milidetik).
const AUTOPLAY_DELAY = 5000

type HeroSlidesProps = {
  // true  = ada lapisan putih di atas foto (untuk foto sebagai latar teks)
  // false = foto tampil apa adanya (untuk foto di dalam bingkai)
  overlay?: boolean
}

export default function HeroSlides({ overlay = true }: HeroSlidesProps) {
  if (slides.length === 0) return null

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const canAutoplay = slides.length > 1 && !reduceMotion

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 -z-20">
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          loop={slides.length > 1}
          allowTouchMove={false}
          autoplay={canAutoplay ? { delay: AUTOPLAY_DELAY, disableOnInteraction: false } : false}
          className="size-full"
        >
          {slides.map((src, index) => (
            <SwiperSlide key={src}>
              <img
                src={src}
                alt=""
                width={800}
                height={600}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                className="size-full object-cover"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {overlay && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-white/70 lg:bg-transparent lg:bg-linear-to-r lg:from-white/95 lg:via-white/50 lg:via-40% lg:to-transparent lg:to-70%"
        />
      )}
    </>
  )
}