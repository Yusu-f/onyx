import Reveal from '../components/Reveal.jsx'

const ROWS = [
  {
    n: 'S/01',
    title: 'A numberless face',
    body: 'Nothing on the metal can be skimmed, photographed, or memorised over your shoulder.',
  },
  {
    n: 'S/02',
    title: 'A new number for every merchant',
    body: 'Virtual numbers rotate per relationship. Compromise one and it dies alone.',
  },
  {
    n: 'S/03',
    title: 'Your face is the signature',
    body: 'Charges above your threshold ask for biometric approval before they exist.',
  },
  {
    n: 'S/04',
    title: 'If it happens, it’s ours',
    body: 'Zero liability, no forms, no interrogation. Fraud is our problem by contract.',
  },
]

export default function Security() {
  return (
    <section className="relative bg-ink py-28 md:py-40">
      <div
        className="absolute inset-0 z-0 opacity-40"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}media/streaks.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          mixBlendMode: 'screen',
        }}
      />
      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(180deg, #050505 0%, rgba(5,5,5,0.35) 40%, #050505 100%)',
        }}
      />
      <div className="relative z-20 mx-auto grid max-w-[1500px] items-center gap-16 px-6 md:grid-cols-2 md:px-10">
        <div>
          <Reveal>
            <p className="kicker">Security</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-6 font-serif text-[2.6rem] font-medium leading-[1.05] text-bone md:text-[3.6rem]">
              The vault,
              <br />
              not the card.
            </h2>
          </Reveal>
          <div className="mt-14 space-y-10">
            {ROWS.map((r, i) => (
              <Reveal key={r.n} delay={0.06 * i}>
                <div className="flex gap-7 border-l pl-7" style={{ borderColor: 'rgba(201,169,106,0.25)' }}>
                  <span className="pt-1 font-mono text-[0.62rem] tracking-[0.3em] text-gold">
                    {r.n}
                  </span>
                  <div>
                    <h3 className="font-serif text-[1.45rem] font-medium text-bone">{r.title}</h3>
                    <p className="mt-2 max-w-[400px] font-serif text-[1rem] leading-relaxed text-ash">
                      {r.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal delay={0.15} className="relative">
          <div className="relative overflow-hidden border" style={{ borderColor: 'rgba(201,169,106,0.25)' }}>
            <img
              src={`${import.meta.env.BASE_URL}media/hero.jpg`}
              alt="The ONYX card under a single hard light"
              className="w-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-5 py-4"
              style={{ background: 'linear-gradient(180deg, transparent, rgba(5,5,5,0.9))' }}>
              <span className="font-mono text-[0.58rem] tracking-[0.34em] text-ash">
                PLATE 004 — SINGLE LIGHT STUDY
              </span>
              <span className="font-mono text-[0.58rem] tracking-[0.34em] text-gold">ONYX</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
