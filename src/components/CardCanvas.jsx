import { useEffect, useRef } from 'react'
import CardScene from '../three/CardScene.js'

const base = import.meta.env.BASE_URL

const URLS = {
  fronts: {
    onyx: `${base}media/cards/onyx-front.jpg`,
    sterling: `${base}media/cards/sterling-front.jpg`,
    aurum: `${base}media/cards/aurum-front.jpg`,
    cobalt: `${base}media/cards/cobalt-front.jpg`,
  },
  backs: {
    onyx: `${base}media/cards/onyx-back.jpg`,
    sterling: `${base}media/cards/sterling-back.jpg`,
    aurum: `${base}media/cards/aurum-back.jpg`,
    cobalt: `${base}media/cards/cobalt-back.jpg`,
  },
  streaks: `${base}media/streaks-soft.jpg`,
  bokeh: `${base}media/bokeh-soft.jpg`,
}

export default function CardCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const scene = new CardScene(ref.current, URLS)
    window.__onyx.sceneObj = scene
    return () => scene.destroy()
  }, [])

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 z-10"
      style={{ width: '100vw', height: '100vh' }}
      aria-hidden="true"
    />
  )
}
