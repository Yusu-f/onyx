import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import CardCanvas from './components/CardCanvas.jsx'
import Cursor from './components/Cursor.jsx'
import Bokeh from './components/Bokeh.jsx'
import Nav from './components/Nav.jsx'
import Hero from './sections/Hero.jsx'
import Showcase from './sections/Showcase.jsx'
import Film from './sections/Film.jsx'
import Perks from './sections/Perks.jsx'
import Security from './sections/Security.jsx'
import Tiers from './sections/Tiers.jsx'
import Waitlist from './sections/Waitlist.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1.05 })
    window.__onyx.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onMouse = (e) => {
      window.__onyx.mouse = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      }
      window.__onyx.mousePx = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', onMouse)

    // mid segment: perks + security wrapper, card hidden while it crosses
    const midTrig = ScrollTrigger.create({
      trigger: '#mid-wrap',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => (window.__onyx.scroll.mid = self.progress),
    })

    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)

    return () => {
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('load', onLoad)
      gsap.ticker.remove(tick)
      midTrig.kill()
      lenis.destroy()
    }
  }, [])

  return (
    <div className="relative">
      <CardCanvas />
      <Bokeh />
      <Cursor />
      <Nav />
      <main className="relative">
        <Hero />
        <Showcase />
        <Film />
        <div id="mid-wrap" className="relative">
          <Perks />
          <Security />
        </div>
        <Tiers />
        <Waitlist />
      </main>
    </div>
  )
}
