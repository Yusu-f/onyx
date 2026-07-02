import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from '../components/Reveal.jsx'

export default function Waitlist() {
  const ref = useRef(null)
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle | sent

  useEffect(() => {
    const trig = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top bottom',
      end: 'top top',
      onUpdate: (self) => (window.__onyx.scroll.outro = self.progress),
    })
    return () => trig.kill()
  }, [])

  const submit = (e) => {
    e.preventDefault()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return
    try {
      localStorage.setItem('onyx-waitlist', email)
    } catch { /* private mode */ }
    setState('sent')
  }

  return (
    <section id="waitlist" ref={ref} className="relative flex min-h-screen flex-col bg-ink">
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}media/bg-grad.jpg`}
          alt=""
          className="h-full w-full object-cover opacity-60"
          style={{ transform: 'scaleY(-1)' }}
        />
        <img
          src={`${import.meta.env.BASE_URL}media/flecks.jpg`}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-screen"
        />
      </div>

      <div className="relative z-20 mx-auto flex w-full max-w-[860px] flex-1 flex-col items-center justify-center px-6 pb-24 pt-40 text-center">
        <Reveal>
          <p className="kicker">The list</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2
            className="mt-7 font-serif font-medium leading-[1.03] text-bone"
            style={{ fontSize: 'clamp(2.8rem, 5.6vw, 5rem)' }}
          >
            Few are asked.
            <br />
            <em className="text-gold-bright">Fewer accept.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mt-8 max-w-[480px] font-serif text-[1.12rem] leading-relaxed text-ash">
            Leave an address. If the committee extends an invitation, it arrives
            by courier — the envelope is black, and there is no second one.
          </p>
        </Reveal>

        <Reveal delay={0.24} className="mt-12 w-full max-w-[560px]">
          {state === 'idle' ? (
            <form onSubmit={submit} className="flex flex-col gap-4 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="YOUR@ADDRESS.COM"
                className="field flex-1"
                aria-label="Email address"
              />
              <button type="submit" className="btn-gold whitespace-nowrap">
                Request consideration
              </button>
            </form>
          ) : (
            <div
              className="border px-8 py-7"
              style={{ borderColor: 'rgba(201,169,106,0.4)', background: 'rgba(201,169,106,0.05)' }}
            >
              <p className="font-mono text-[0.72rem] tracking-[0.3em] text-gold-bright">
                NOTED. YOU ARE IN CONSIDERATION.
              </p>
              <p className="mt-3 font-serif text-[1rem] italic text-ash">
                We don’t send updates. We send one answer.
              </p>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.3}>
          <p className="mt-8 font-mono text-[0.58rem] tracking-[0.3em] text-ash">
            2,000 CARDS A YEAR · 4 METALS · 0 ADVERTISEMENTS
          </p>
        </Reveal>
      </div>

      <footer className="relative z-20 mx-auto w-full max-w-[1500px] px-6 pb-10 md:px-10">
        <div className="hairline mb-8" />
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <span className="font-serif text-[1.05rem] tracking-[0.42em] text-bone">ONYX</span>
          <p className="font-mono text-[0.56rem] tracking-[0.26em] text-ash">
            ONYX PRIVATE MEMBERS TRUST · GENEVA — NEW YORK — SINGAPORE
          </p>
          <p className="font-mono text-[0.56rem] tracking-[0.26em] text-ash">
            © MMXXVI · NOT A DEPOSIT PRODUCT · ISSUED UNDER LICENSE
          </p>
        </div>
      </footer>
    </section>
  )
}
