import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return

    const dot = dotRef.current
    const ring = ringRef.current
    const pos = { x: -100, y: -100 }
    const ringPos = { x: -100, y: -100 }
    let hovering = false
    let pressed = false
    let armed = false
    let rafId

    const onMove = (e) => {
      if (!armed) {
        armed = true
        document.body.classList.add('cursor-armed')
        dot.style.opacity = '1'
        ring.style.opacity = '1'
      }
      pos.x = e.clientX
      pos.y = e.clientY
      hovering = !!e.target.closest?.('a, button, input, [data-hover]')
    }
    const onDown = () => (pressed = true)
    const onUp = () => (pressed = false)

    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.16
      ringPos.y += (pos.y - ringPos.y) * 0.16
      const ringScale = (hovering ? 1.7 : 1) * (pressed ? 0.82 : 1)
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${pressed ? 1.8 : 1})`
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${ringScale})`
      ring.style.borderColor = hovering
        ? 'rgba(232, 201, 141, 0.9)'
        : 'rgba(201, 169, 106, 0.45)'
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    rafId = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      cancelAnimationFrame(rafId)
      document.body.classList.remove('cursor-armed')
    }
  }, [])

  return (
    <>
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[200] h-[6px] w-[6px] rounded-full opacity-0"
        style={{ background: '#e8c98d', transition: 'opacity 0.4s' }}
        aria-hidden="true"
      />
      <div
        ref={ringRef}
        className="pointer-events-none fixed left-0 top-0 z-[200] h-[36px] w-[36px] rounded-full border opacity-0"
        style={{
          borderColor: 'rgba(201,169,106,0.45)',
          transition: 'opacity 0.4s, border-color 0.3s',
        }}
        aria-hidden="true"
      />
    </>
  )
}
