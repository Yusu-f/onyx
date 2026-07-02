import { useEffect, useRef } from 'react'

// Interactive floating light particles: gentle attraction in a wide band
// around the cursor, hard repulsion up close. Drawn additively.
export default function Bokeh() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let dpr = 1
    let dead = false

    const sprite = (color) => {
      const c = document.createElement('canvas')
      c.width = c.height = 64
      const g = c.getContext('2d')
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0, color)
      grad.addColorStop(0.45, color.replace('1)', '0.35)'))
      grad.addColorStop(1, color.replace('1)', '0)'))
      g.fillStyle = grad
      g.fillRect(0, 0, 64, 64)
      return c
    }
    const gold = sprite('rgba(232, 201, 141, 1)')
    const cool = sprite('rgba(214, 224, 240, 1)')

    const N = 64
    let parts = []
    const seed = () => {
      parts = Array.from({ length: N }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12 - 0.04,
        r: 2.5 + Math.pow(Math.random(), 2.2) * 16,
        a: 0.12 + Math.random() * 0.4,
        ph: Math.random() * Math.PI * 2,
        gold: i % 3 !== 2,
      }))
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      if (!parts.length) seed()
    }
    resize()
    window.addEventListener('resize', resize)

    let t = 0
    let last = performance.now()

    const tick = () => {
      const now = performance.now()
      const dt = Math.min(50, now - last) / 16.67
      last = now
      t += dt * 0.016

      const m = window.__onyx.mousePx || { x: -9999, y: -9999 }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      for (const p of parts) {
        const dx = p.x - m.x
        const dy = p.y - m.y
        const d = Math.hypot(dx, dy) || 1
        if (d < 130) {
          const f = ((130 - d) / 130) * 0.9 * dt
          p.vx += (dx / d) * f
          p.vy += (dy / d) * f
        } else if (d < 360) {
          const f = 0.012 * dt
          p.vx -= (dx / d) * f
          p.vy -= (dy / d) * f
        }
        p.vx *= 0.965
        p.vy *= 0.965
        p.x += p.vx * dt * 2 + Math.sin(t * 0.7 + p.ph) * 0.08 * dt
        p.y += p.vy * dt * 2 - 0.05 * dt

        if (p.x < -40) p.x = w + 40
        if (p.x > w + 40) p.x = -40
        if (p.y < -40) p.y = h + 40
        if (p.y > h + 40) p.y = -40

        const alpha = p.a * (0.65 + 0.35 * Math.sin(t * 1.4 + p.ph))
        ctx.globalAlpha = alpha
        const img = p.gold ? gold : cool
        ctx.drawImage(img, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)
      }
      schedule()
    }

    // rAF/timeout race so hidden tabs keep the sim (and probes) alive
    const schedule = () => {
      if (dead) return
      let fired = false
      const run = () => {
        if (fired || dead) return
        fired = true
        cancelAnimationFrame(id)
        clearTimeout(to)
        tick()
      }
      const id = requestAnimationFrame(run)
      const to = setTimeout(run, 160)
    }
    schedule()

    return () => {
      dead = true
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 z-[12]"
      style={{ width: '100vw', height: '100vh' }}
      aria-hidden="true"
    />
  )
}
