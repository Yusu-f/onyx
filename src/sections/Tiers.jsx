import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const TIERS = [
  {
    key: 'onyx',
    name: 'Onyx',
    accent: '#c9a96a',
    line: 'The origin. Matte black, milled and anodized.',
    specs: ['SURGICAL STEEL, ANODIZED', '22 GRAMS', 'NO PRESET LIMIT', 'BY INVITATION'],
  },
  {
    key: 'sterling',
    name: 'Sterling',
    accent: '#c6cbd4',
    line: 'Brushed steel, worn like a good watch.',
    specs: ['BRUSHED STEEL 316L', '21 GRAMS', 'NO PRESET LIMIT', 'BY REFERRAL'],
  },
  {
    key: 'aurum',
    name: 'Aurum',
    accent: '#e5b95e',
    line: 'Eighteen-karat clad. For those past subtlety.',
    specs: ['18K GOLD CLAD', '28 GRAMS', 'NO PRESET LIMIT', 'BY APPOINTMENT'],
  },
  {
    key: 'cobalt',
    name: 'Cobalt',
    accent: '#6e8fe0',
    line: 'Midnight blue, anodized at depth.',
    specs: ['COBALT, ANODIZED', '22 GRAMS', 'NO PRESET LIMIT', 'BY SELECTION'],
  },
]

const LABELS = ['METAL', 'WEIGHT', 'LIMIT', 'ADMISSION']

export default function Tiers() {
  const ref = useRef(null)
  const [tier, setTier] = useState(0)

  useEffect(() => {
    const trig = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => (window.__onyx.scroll.tiers = self.progress),
    })
    const onTier = (e) => setTier(e.detail)
    window.addEventListener('onyx:tier', onTier)
    // belt-and-braces: the one-shot event can be missed around teleported
    // scrolls / hidden-tab scheduling, so also poll the scene's tier index
    const poll = setInterval(() => setTier(window.__onyx.tierIndex), 200)
    return () => {
      trig.kill()
      clearInterval(poll)
      window.removeEventListener('onyx:tier', onTier)
    }
  }, [])

  const t = TIERS[tier]

  return (
    <section id="metals" ref={ref} className="relative" style={{ height: '440vh' }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-ink">
        {/* accent glow behind the 3D card, synced to the active tier */}
        <div
          className="absolute inset-0 z-0 transition-[background] duration-700"
          style={{
            background: `radial-gradient(circle at 68% 50%, ${t.accent}2e 0%, transparent 55%)`,
          }}
        />
        <img
          src={`${import.meta.env.BASE_URL}media/bg-grad.jpg`}
          alt=""
          className="absolute inset-0 z-0 h-full w-full object-cover opacity-45"
        />

        <div className="relative z-20 mx-auto flex h-full max-w-[1500px] items-end pb-14 md:items-center md:pb-0 px-6 md:px-10">
          <div className="max-w-[560px]">
            <p className="kicker">Four metals · One standard</p>

            <div className="relative mt-4 h-[92px] md:mt-6 md:h-[170px]">
              {TIERS.map((x, i) => (
                <h2
                  key={x.key}
                  className="absolute left-0 top-0 font-serif font-medium italic leading-none"
                  style={{
                    fontSize: 'clamp(4.4rem, 9vw, 8.5rem)',
                    color: x.accent,
                    opacity: tier === i ? 1 : 0,
                    transform: tier === i ? 'translateY(0)' : 'translateY(26px)',
                    transition: 'opacity 0.55s ease, transform 0.55s ease',
                  }}
                >
                  {x.name}
                </h2>
              ))}
            </div>

            <p
              key={t.key}
              className="mt-6 max-w-[400px] font-serif text-[1.15rem] leading-relaxed text-ash"
              style={{ animation: 'onyx-fade 0.6s ease both' }}
            >
              {t.line}
            </p>

            <div className="mt-7 grid max-w-[430px] grid-cols-2 gap-x-10 gap-y-5 md:mt-12 md:gap-y-7">
              {t.specs.map((s, i) => (
                <div key={LABELS[i]}>
                  <p className="font-mono text-[0.56rem] tracking-[0.4em] text-ash">{LABELS[i]}</p>
                  <p
                    className="mt-2 font-mono text-[0.78rem] tracking-[0.14em]"
                    style={{ color: t.accent, transition: 'color 0.6s ease' }}
                  >
                    {s}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-4 md:mt-14">
              {TIERS.map((x, i) => (
                <div key={x.key} className="flex items-center gap-4">
                  <span
                    className="font-mono text-[0.6rem] tracking-[0.3em]"
                    style={{
                      color: tier === i ? x.accent : 'rgba(138,133,122,0.5)',
                      transition: 'color 0.5s ease',
                    }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {i < 3 && (
                    <span
                      className="block h-px w-10"
                      style={{
                        background: i < tier ? t.accent : 'rgba(138,133,122,0.3)',
                        transition: 'background 0.5s ease',
                      }}
                    />
                  )}
                </div>
              ))}
            </div>

            <p className="mt-10 hidden font-mono text-[0.6rem] tracking-[0.32em] text-ash md:block">
              KEEP SCROLLING — THE CARD CHANGES METAL
            </p>
          </div>
        </div>
      </div>
      <style>{`@keyframes onyx-fade { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }`}</style>
    </section>
  )
}
