import { useRef } from 'react'
import { motion } from 'framer-motion'
import Reveal from '../components/Reveal.jsx'

const PERKS = [
  {
    n: '01',
    title: 'A human, day or night',
    body: 'One number reaches your concierge desk. No menus, no scripts — a person who already knows your name.',
  },
  {
    n: '02',
    title: '1,400 rooms, no queue',
    body: 'Every partner lounge on earth, plus members-only floors in twelve cities. The card is the key.',
  },
  {
    n: '03',
    title: 'Interbank, always',
    body: 'Foreign exchange settles at the interbank rate. No spread, no fee, no theatre.',
  },
  {
    n: '04',
    title: 'Three percent, on anything',
    body: 'Flat return on every charge, delivered monthly as cash, metal, or carried interest. Your choice.',
  },
  {
    n: '05',
    title: 'A new card in 24 hours',
    body: 'Lost in Marrakech or Manhattan — a courier hands you a freshly milled replacement within a day.',
  },
  {
    n: '06',
    title: 'The members’ floor',
    body: 'Private dining and dealing rooms above twelve flagship properties. Unlisted, unbookable, yours.',
  },
]

function TiltCard({ perk, index }) {
  const ref = useRef(null)

  const onMove = (e) => {
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(900px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-4px)`
    el.style.borderColor = 'rgba(232,201,141,0.5)'
  }
  const onLeave = () => {
    const el = ref.current
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)'
    el.style.borderColor = 'rgba(201,169,106,0.18)'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 42 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.85, delay: (index % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        ref={ref}
        data-hover
        className="tilt-card border bg-ink-2/70 p-8 backdrop-blur-sm md:p-9"
        style={{
          borderColor: 'rgba(201,169,106,0.18)',
          transition: 'transform 0.18s ease-out, border-color 0.4s ease',
          minHeight: '240px',
        }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <div className="tilt-inner">
          <span className="font-mono text-[0.62rem] tracking-[0.42em] text-gold">{perk.n}</span>
          <h3 className="mt-6 font-serif text-[1.55rem] font-medium leading-snug text-bone">
            {perk.title}
          </h3>
          <p className="mt-4 font-serif text-[1rem] leading-relaxed text-ash">{perk.body}</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function Perks() {
  return (
    <section id="privileges" className="relative bg-ink py-28 md:py-40">
      <div className="absolute inset-0 z-0">
        <img src={`${import.meta.env.BASE_URL}media/bg-geo.jpg`} alt="" className="h-full w-full object-cover opacity-30" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #050505 0%, transparent 25%, transparent 75%, #050505 100%)',
          }}
        />
      </div>
      <div className="relative z-20 mx-auto max-w-[1500px] px-6 md:px-10">
        <Reveal>
          <p className="kicker">What membership carries</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mt-6 max-w-[700px] font-serif text-[2.6rem] font-medium leading-[1.05] text-bone md:text-[3.6rem]">
            Privileges, not points.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mt-6 max-w-[460px] font-serif text-[1.1rem] leading-relaxed text-ash">
            ONYX carries no schemes, tiers of status, or expiring miles. It
            carries obligations — ours, to you.
          </p>
        </Reveal>
        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PERKS.map((p, i) => (
            <TiltCard key={p.n} perk={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
