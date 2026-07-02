import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const ref = useRef(null)

  useEffect(() => {
    const trig = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => (window.__onyx.scroll.hero = self.progress),
    })
    const intro = gsap.fromTo(
      '[data-hero-stagger]',
      { opacity: 0, y: 44 },
      { opacity: 1, y: 0, duration: 1.3, stagger: 0.14, ease: 'power3.out', delay: 0.25 }
    )
    return () => {
      trig.kill()
      intro.kill()
    }
  }, [])

  return (
    <section id="top" ref={ref} className="relative h-screen">
      {/* backdrop under the 3D canvas */}
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}media/bg-grad.jpg`}
          alt=""
          className="h-full w-full object-cover opacity-80"
        />
        <img
          src={`${import.meta.env.BASE_URL}media/flecks.jpg`}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-screen"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 30% 45%, transparent 30%, rgba(5,5,5,0.85) 100%)',
          }}
        />
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          <span
            className="select-none font-serif font-semibold"
            style={{
              fontSize: 'clamp(180px, 32vw, 560px)',
              letterSpacing: '0.08em',
              color: 'transparent',
              WebkitTextStroke: '1px rgba(201,169,106,0.09)',
            }}
          >
            ONYX
          </span>
        </div>
      </div>

      {/* copy above the canvas */}
      <div className="relative z-20 mx-auto flex h-full max-w-[1500px] items-center px-6 md:px-10">
        <div className="max-w-[620px] pt-16 md:pt-0">
          <p data-hero-stagger className="kicker mb-7">
            By invitation only · Est. MMXXIV
          </p>
          <h1
            data-hero-stagger
            className="font-serif font-medium leading-[1.02] text-bone"
            style={{ fontSize: 'clamp(2.9rem, 6.2vw, 5.6rem)' }}
          >
            The quietest card
            <br />
            in the room.
          </h1>
          <p
            data-hero-stagger
            className="mt-8 max-w-[440px] font-serif text-[1.18rem] leading-relaxed text-ash"
          >
            ONYX is a private payment instrument, milled from a single billet of
            steel and issued to two thousand members a year. It is not applied
            for. It is offered.
          </p>
          <div data-hero-stagger className="mt-11 flex flex-wrap items-center gap-7">
            <a
              href="#waitlist"
              onClick={(e) => {
                e.preventDefault()
                window.__onyx.lenis?.scrollTo('#waitlist', { duration: 1.8 })
              }}
              className="btn-gold"
            >
              Request consideration
            </a>
            <span className="font-mono text-[0.62rem] tracking-[0.3em] text-ash">
              № 0001 — 2000 ISSUED ANNUALLY
            </span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-9 left-1/2 z-20 -translate-x-1/2 text-center">
        <span className="font-mono text-[0.6rem] tracking-[0.5em] text-ash">SCROLL</span>
        <div
          className="mx-auto mt-3 h-14 w-px"
          style={{
            background: 'linear-gradient(180deg, rgba(201,169,106,0.7), transparent)',
          }}
        />
      </div>
    </section>
  )
}
