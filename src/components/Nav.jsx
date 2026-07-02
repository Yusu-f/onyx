import { useEffect, useState } from 'react'

const LINKS = [
  { label: 'The object', href: '#film' },
  { label: 'Privileges', href: '#privileges' },
  { label: 'Metals', href: '#metals' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (e, href) => {
    e.preventDefault()
    window.__onyx.lenis?.scrollTo(href, { duration: 1.6 })
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ${
        scrolled ? 'backdrop-blur-md' : ''
      }`}
      style={{
        background: scrolled ? 'rgba(5,5,5,0.72)' : 'transparent',
        borderBottom: scrolled ? '1px solid rgba(201,169,106,0.14)' : '1px solid transparent',
      }}
    >
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-5 md:px-10">
        <a
          href="#top"
          onClick={(e) => go(e, 0)}
          className="font-serif text-[1.35rem] tracking-[0.42em] text-bone"
        >
          ONYX
        </a>
        <div className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => go(e, l.href)}
              className="font-mono text-[0.66rem] uppercase tracking-[0.32em] text-ash transition-colors duration-300 hover:text-gold-bright"
            >
              {l.label}
            </a>
          ))}
        </div>
        <a
          href="#waitlist"
          onClick={(e) => go(e, '#waitlist')}
          className="btn-gold !px-5 !py-2.5 !text-[0.62rem]"
        >
          Request
        </a>
      </nav>
    </header>
  )
}
