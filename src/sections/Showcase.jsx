import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const CALLOUTS = [
  {
    n: '01',
    title: 'One billet. No seams.',
    body: 'Each card is milled from a single billet of surgical steel, anodized black, and finished by hand. No laminate, no layers — one piece of metal.',
    side: 'left',
  },
  {
    n: '02',
    title: 'Twenty-two grams of intent.',
    body: 'Heavy enough to notice. Quiet enough to ignore. The weight is the only announcement the card ever makes.',
    side: 'right',
  },
  {
    n: '03',
    title: 'Nothing printed. Nothing to steal.',
    body: 'No number, no expiry, no signature strip on display. The face carries your name — everything else lives in the vault.',
    side: 'left',
  },
]

// triangular window: 1 at c, fading to 0 at c±w
const tri = (p, c, w) => Math.max(0, 1 - Math.abs(p - c) / w)

export default function Showcase() {
  const ref = useRef(null)
  const itemRefs = useRef([])
  const counterRef = useRef(null)

  useEffect(() => {
    const centers = [0.18, 0.5, 0.82]
    const trig = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        const p = self.progress
        window.__onyx.scroll.showcase = p
        let active = 0
        centers.forEach((c, i) => {
          const v = tri(p, c, 0.17)
          const el = itemRefs.current[i]
          if (el) {
            el.style.opacity = (v * v).toFixed(3)
            el.style.transform = `translateY(${(1 - v) * 34}px)`
          }
          if (tri(p, c, 0.5) > tri(p, centers[active], 0.5)) active = i
        })
        if (counterRef.current) {
          counterRef.current.textContent = `0${active + 1} / 03`
        }
      },
    })
    return () => trig.kill()
  }, [])

  return (
    <section ref={ref} className="relative" style={{ height: '320vh' }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={`${import.meta.env.BASE_URL}media/bg-geo.jpg`}
            alt=""
            className="h-full w-full object-cover opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #050505 0%, transparent 18%, transparent 82%, #050505 100%)',
            }}
          />
        </div>

        <div className="relative z-20 mx-auto h-full max-w-[1500px] px-6 md:px-10">
          {CALLOUTS.map((c, i) => (
            <div
              key={c.n}
              ref={(el) => (itemRefs.current[i] = el)}
              className={`absolute top-1/2 max-w-[420px] -translate-y-1/2 opacity-0 ${
                c.side === 'left' ? 'left-6 md:left-10' : 'right-6 md:right-10 text-right'
              }`}
            >
              <span className="font-mono text-[0.62rem] tracking-[0.42em] text-gold">
                {c.n} — THE OBJECT
              </span>
              <h3 className="mt-5 font-serif text-[2.1rem] font-medium leading-tight text-bone md:text-[2.6rem]">
                {c.title}
              </h3>
              <p className="mt-5 font-serif text-[1.05rem] leading-relaxed text-ash">
                {c.body}
              </p>
            </div>
          ))}

          <div className="absolute bottom-10 left-6 md:left-10">
            <span ref={counterRef} className="font-mono text-[0.65rem] tracking-[0.4em] text-ash">
              01 / 03
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
