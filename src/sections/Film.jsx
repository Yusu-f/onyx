import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)

export default function Film() {
  const ref = useRef(null)
  const frameRef = useRef(null)
  const capRef = useRef(null)
  const videoRef = useRef(null)

  useEffect(() => {
    const mob = () => window.innerWidth < 900
    const trig = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress
        window.__onyx.scroll.film = p
        const e = ease(Math.min(1, p / 0.72)) // reach full-bleed early, hold
        const w0 = mob() ? 88 : 62
        const h0 = mob() ? 49.5 : 34.9
        const frame = frameRef.current
        if (frame) {
          frame.style.width = `${lerp(w0, 100, e)}vw`
          frame.style.height = `calc(${lerp(h0, 0, e)}vw + ${lerp(0, 100, e)}vh)`
          frame.style.borderRadius = `${lerp(10, 0, e)}px`
          frame.style.borderColor = `rgba(201,169,106,${lerp(0.45, 0, e)})`
        }
        if (capRef.current) {
          capRef.current.style.opacity = String(Math.max(0, 1 - p * 3.2))
        }
        // drive playback from progress, not onToggle — teleported scrolls can
        // land inside the range without a clean active-state transition
        const v = videoRef.current
        if (v) {
          const inRange = self.isActive && p > 0.005
          if (inRange && v.paused) v.play().catch(() => {})
          else if (!inRange && !v.paused) v.pause()
        }
      },
    })
    return () => trig.kill()
  }, [])

  return (
    <section id="film" ref={ref} className="relative bg-ink" style={{ height: '280vh' }}>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <div ref={capRef} className="mb-8 text-center">
          <p className="kicker">Film 001 — The object</p>
          <p className="mt-3 font-serif text-[1.6rem] italic text-bone md:text-[2rem]">
            Eight seconds, shot in darkness.
          </p>
        </div>
        <div
          ref={frameRef}
          className="relative overflow-hidden border"
          style={{
            width: '62vw',
            height: '34.9vw',
            borderRadius: '10px',
            borderColor: 'rgba(201,169,106,0.45)',
          }}
        >
          <video
            ref={videoRef}
            src={`${import.meta.env.BASE_URL}media/film.mp4`}
            poster={`${import.meta.env.BASE_URL}media/film-poster.jpg`}
            muted
            loop
            playsInline
            preload="auto"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}
