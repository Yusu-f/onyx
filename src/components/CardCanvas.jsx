import { useEffect, useRef } from 'react'
import CardScene from '../three/CardScene.js'

const URLS = {
  fronts: {
    onyx: '/media/cards/onyx-front.jpg',
    sterling: '/media/cards/sterling-front.jpg',
    aurum: '/media/cards/aurum-front.jpg',
    cobalt: '/media/cards/cobalt-front.jpg',
  },
  backs: {
    onyx: '/media/cards/onyx-back.jpg',
    sterling: '/media/cards/sterling-back.jpg',
    aurum: '/media/cards/aurum-back.jpg',
    cobalt: '/media/cards/cobalt-back.jpg',
  },
  streaks: '/media/streaks-soft.jpg',
  bokeh: '/media/bokeh-soft.jpg',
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
