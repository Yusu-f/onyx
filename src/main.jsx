import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Module scope, before any component mounts: child effects run before parent
// effects, so the scene and sections need this to exist at import time.
window.__onyx = {
  scroll: { hero: 0, showcase: 0, film: 0, mid: 0, tiers: 0, outro: 0 },
  mouse: { x: 0, y: 0 },
  tierIndex: 0,
  canvasDim: 1,
  scene: null,
}

createRoot(document.getElementById('root')).render(<App />)
