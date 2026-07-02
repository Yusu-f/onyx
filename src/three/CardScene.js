import * as THREE from 'three'

// r128: hex material colors are treated as linear but the renderer outputs
// sRGB, so every authored color must be linearized or it renders gamma-lifted.
const srgb = (hex) => new THREE.Color(hex).convertSRGBToLinear()

// r128: PMREM env maps on Standard/Physical materials render BLACK on an
// alpha canvas — no env maps at all. Metal reads through part-metalness
// (~0.5–0.75) plus a multi-light rig whose rims sweep with scroll/time.
const TIERS = [
  {
    key: 'onyx',
    name: 'Onyx',
    accent: '#c9a96a',
    edge: '#1a1a1c',
    metalness: 0.6,
    roughness: 0.42,
    rim: '#e8c98d',
  },
  {
    key: 'sterling',
    name: 'Sterling',
    accent: '#c6cbd4',
    edge: '#9ba1ab',
    metalness: 0.78,
    roughness: 0.28,
    rim: '#e8ecf4',
  },
  {
    key: 'aurum',
    name: 'Aurum',
    accent: '#e5b95e',
    edge: '#a8863e',
    metalness: 0.74,
    roughness: 0.3,
    rim: '#ffe2a8',
  },
  {
    key: 'cobalt',
    name: 'Cobalt',
    accent: '#6e8fe0',
    edge: '#20305e',
    metalness: 0.68,
    roughness: 0.34,
    rim: '#9db8ff',
  },
]

const CARD_W = 1.586
const CARD_H = 1.0
const CARD_T = 0.032
const CARD_R = 0.072

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

// ShapeGeometry UVs come out in shape-space; remap them to 0..1 across the card.
function capGeometry(shape) {
  const geo = new THREE.ShapeGeometry(shape, 24)
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / CARD_W + 0.5, pos.getY(i) / CARD_H + 0.5)
  }
  uv.needsUpdate = true
  return geo
}

const lerp = (a, b, t) => a + (b - a) * t
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const ease = (t) => t * t * (3 - 2 * t) // smoothstep

// piecewise keyframes with smoothstep easing between anchors
function kf(u, points) {
  if (u <= points[0][0]) return points[0][1]
  for (let i = 1; i < points.length; i++) {
    if (u <= points[i][0]) {
      const [u0, v0] = points[i - 1]
      const [u1, v1] = points[i]
      return lerp(v0, v1, ease((u - u0) / (u1 - u0)))
    }
  }
  return points[points.length - 1][1]
}

export default class CardScene {
  constructor(canvas, textureUrls) {
    this.canvas = canvas
    this.dead = false
    this.time = 0
    this.frames = 0
    this.mouse = { x: 0, y: 0 } // damped copy of __onyx.mouse
    this.tierIndex = 0
    this.matState = {
      metalness: TIERS[0].metalness,
      roughness: TIERS[0].roughness,
      edge: srgb(TIERS[0].edge),
      rim: srgb(TIERS[0].rim),
    }

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputEncoding = THREE.sRGBEncoding
    this.renderer.setClearColor(0x000000, 0)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60)
    this.camera.position.set(0, 0, 6)

    this._buildLights()
    this._buildCard(textureUrls)
    this._buildBackdrop(textureUrls)

    this.resize()
    window.addEventListener('resize', this._onResize = () => this.resize())

    this._lastT = performance.now()
    this._schedule()
  }

  _buildLights() {
    this.scene.add(new THREE.AmbientLight(srgb('#41403c'), 0.5))

    this.key = new THREE.DirectionalLight(srgb('#fff6e6'), 1.05)
    this.key.position.set(2.4, 2.4, 4.2)
    this.scene.add(this.key)

    this.fill = new THREE.DirectionalLight(srgb('#8d96ad'), 0.28)
    this.fill.position.set(-3, -1.6, 3)
    this.scene.add(this.fill)

    // Two orbiting rims give the "reflection sweep" across the brushed metal.
    this.rimA = new THREE.PointLight(srgb(TIERS[0].rim), 1.35, 22)
    this.rimA.position.set(-3, 1.4, 1.2)
    this.scene.add(this.rimA)

    this.rimB = new THREE.PointLight(srgb('#c7d3ef'), 0.85, 22)
    this.rimB.position.set(3.2, -1.2, 1.6)
    this.scene.add(this.rimB)
  }

  _buildCard(urls) {
    const loader = new THREE.TextureLoader()
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy()
    const loadTex = (url) => {
      const t = loader.load(url)
      t.encoding = THREE.sRGBEncoding // r128: texture must be tagged sRGB
      t.anisotropy = maxAniso
      return t
    }

    this.frontTex = TIERS.map((tier) => loadTex(urls.fronts[tier.key]))
    this.backTex = TIERS.map((tier) => loadTex(urls.backs[tier.key]))

    const shape = roundedRectShape(CARD_W, CARD_H, CARD_R)

    const edgeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_T,
      bevelEnabled: false,
      curveSegments: 24,
    })
    edgeGeo.translate(0, 0, -CARD_T / 2)
    this.edgeMat = new THREE.MeshStandardMaterial({
      color: this.matState.edge.clone(),
      metalness: 0.85,
      roughness: 0.5,
    })
    const edge = new THREE.Mesh(edgeGeo, this.edgeMat)

    const capGeo = capGeometry(shape)
    this.frontMat = new THREE.MeshStandardMaterial({
      map: this.frontTex[0],
      metalness: TIERS[0].metalness,
      roughness: TIERS[0].roughness,
    })
    this.backMat = new THREE.MeshStandardMaterial({
      map: this.backTex[0],
      metalness: TIERS[0].metalness,
      roughness: TIERS[0].roughness,
    })
    const front = new THREE.Mesh(capGeo, this.frontMat)
    front.position.z = CARD_T / 2 + 0.0012
    const back = new THREE.Mesh(capGeo, this.backMat)
    back.rotation.y = Math.PI
    back.position.z = -CARD_T / 2 - 0.0012

    this.card = new THREE.Group()
    this.card.add(edge, front, back)
    this.scene.add(this.card)

    // which cap currently carries which tier texture (tier-flip bookkeeping)
    this._frontShows = { face: 'front', tier: 0 }
    this._backShows = { face: 'back', tier: 0 }
  }

  _buildBackdrop(urls) {
    const loader = new THREE.TextureLoader()
    const mk = (url, w, h, z, opacity) => {
      const t = loader.load(url)
      t.encoding = THREE.sRGBEncoding
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          map: t,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
      m.position.z = z
      this.scene.add(m)
      return m
    }
    // parallax light streaks + far bokeh behind the card — sized as passing
    // ribbons, not full-frame wallpaper (the texture is dense; a viewport-
    // filling plane reads as a wall of light even at low opacity)
    this.streakA = mk(urls.streaks, 7.5, 2.6, -2.4, 0.34)
    this.streakA.rotation.z = -0.3
    this.streakA.position.set(1.2, -0.75, -2.4)
    this.streakB = mk(urls.streaks, 8.5, 3, -4.2, 0.18)
    this.streakB.rotation.z = Math.PI - 0.18
    this.streakB.position.set(-0.6, 1.5, -4.2)
    this.bokehFar = mk(urls.bokeh, 15, 8.4, -5.5, 0.1)
  }

  setFace(mesh, which, tier, texArr) {
    mesh.material.map = texArr[tier]
    mesh.material.needsUpdate = true
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    this.isMobile = w < 900
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  // rAF raced against a 140ms timeout: hidden tabs pause rAF entirely
  // (AURELIA lesson) and probes still need the scene to advance.
  _schedule() {
    if (this.dead) return
    let fired = false
    const run = () => {
      if (fired || this.dead) return
      fired = true
      cancelAnimationFrame(rafId)
      clearTimeout(toId)
      this._tick()
    }
    const rafId = requestAnimationFrame(run)
    const toId = setTimeout(run, 140)
  }

  _tick() {
    const now = performance.now()
    const dt = Math.min(0.1, (now - this._lastT) / 1000)
    this._lastT = now
    this.time += dt

    const S = window.__onyx.scroll
    const m = window.__onyx.mouse
    this.mouse.x = lerp(this.mouse.x, m.x, 1 - Math.pow(0.001, dt))
    this.mouse.y = lerp(this.mouse.y, m.y, 1 - Math.pow(0.001, dt))

    // Global virtual timeline: hero → showcase → film → mid → tiers → outro
    const T =
      clamp01(S.hero) +
      clamp01(S.showcase) +
      clamp01(S.film) +
      clamp01(S.mid) +
      clamp01(S.tiers) +
      clamp01(S.outro)

    // canvas fades out while the film goes full-bleed, stays hidden across
    // perks/security, and returns for the tier flip
    const ss = (a, b, v) => ease(clamp01((v - a) / (b - a)))
    const dim = clamp01(1 - ss(0.06, 0.4, S.film) + ss(0.6, 0.98, S.mid))
    window.__onyx.canvasDim = dim
    if (dim !== this._lastDim) {
      this.canvas.style.opacity = dim.toFixed(3)
      this._lastDim = dim
    }

    this._choreograph(T)
    this._lights(T)
    this._parallax(T)

    this.renderer.render(this.scene, this.camera)
    this.frames++
    window.__onyx.scene = {
      frames: this.frames,
      T,
      tier: this.tierIndex,
      card: {
        x: this.card.position.x,
        y: this.card.position.y,
        rotY: this.card.rotation.y,
        scale: this.card.scale.x,
        visible: this.card.visible,
      },
    }
    this._schedule()
  }

  _choreograph(T) {
    const c = this.card
    const mob = this.isMobile
    // mobile: card floats top-right in the hero, above the copy elsewhere —
    // the stacked text column owns the middle of the screen
    const heroX = mob ? 0.42 : 1.18
    const heroY = mob ? 1.1 : -0.04
    const heroS = mob ? 0.52 : 1
    const tierX = mob ? 0 : 0.62
    const tierY = mob ? 0.92 : 0
    const tierS = mob ? 0.62 : 1.16

    let px = heroX
    let py = heroY
    let rx = 0.09
    let ry = -0.42
    let rz = 0.03
    let sc = heroS
    let mouseAmt = 1

    if (T <= 1) {
      // hero: idle float, slight departure drift as the section leaves
      const u = ease(clamp01(T))
      py += Math.sin(this.time * 0.8) * 0.045 - u * 0.12
      ry += Math.sin(this.time * 0.5) * 0.06 + u * 0.5
    } else if (T <= 2) {
      // showcase: glide right→left, tumbling — keyframed so the card is
      // face-on exactly when each callout peaks (0.18 / 0.5 / 0.82), never
      // stuck edge-on while copy is on screen
      const u = T - 1
      const glide = ease(u)
      px = lerp(heroX, mob ? 0 : -1.02, glide)
      py = lerp(heroY - 0.12, mob ? 0.9 : -0.02, glide) - Math.sin(glide * Math.PI) * (mob ? 0.1 : 0.28)
      ry = kf(u, [
        [0, 0.08],
        [0.18, Math.PI + 0.08],
        [0.5, Math.PI * 2 + 0.08],
        [0.82, Math.PI * 3 + 0.08],
        [1, Math.PI * 3 + 0.7],
      ])
      rx = 0.09 + Math.sin(u * Math.PI * 2) * 0.3
      rz = Math.sin(u * Math.PI) * 0.14
      sc = lerp(heroS, mob ? 0.56 : 0.98, glide)
      mouseAmt = 0.45
    } else if (T <= 3) {
      // film reveal: sink away fast — fully clear of the frame by 35% in
      const u = ease(clamp01((T - 2) / 0.35))
      px = lerp(mob ? 0 : -1.02, mob ? 0 : -1.4, u)
      py = lerp(mob ? 0.9 : -0.02, mob ? 2.2 : -1.9, u)
      ry = Math.PI * 3 + 0.7 + u * 1.8
      rx = 0.09 + u * 0.5
      sc = lerp(mob ? 0.72 : 0.98, 0.5, u)
      mouseAmt = 0.2
    } else if (T <= 4) {
      // hidden mid sections: silently stage the tier-flip pose
      const u = ease(T - 3)
      px = lerp(mob ? 0 : -1.4, tierX, u)
      py = lerp(mob ? 2.2 : -1.9, tierY, u)
      ry = lerp(Math.PI * 3 + 2.5, Math.PI * 4, u) - Math.PI * 4
      rx = lerp(0.59, 0.05, u)
      sc = lerp(0.5, tierS, u)
      mouseAmt = 0
    } else if (T <= 5) {
      // tier flip: one half-turn per tier, texture swap at edge-on
      const u = clamp01(T - 4)
      const rotY = u * Math.PI * 3
      px = tierX
      py = tierY + Math.sin(u * Math.PI * 6) * 0.015
      rx = 0.05 + Math.sin(rotY) * 0.045
      ry = rotY
      rz = 0
      sc = tierS
      mouseAmt = 0.14
      this._tierFlip(rotY)
    } else {
      // outro: small spinning totem above the headline — constant rx tilt so
      // even edge-on moments read as a shape, not a 1px line through the copy
      const u = ease(clamp01(T - 5))
      px = lerp(tierX, 0, u)
      py = lerp(0, 1.02, u) + Math.sin(this.time * 0.7) * 0.03
      ry = Math.PI * 3 + u * 0.6 + this.time * 0.16
      rx = lerp(0.05, 0.34, u)
      sc = lerp(tierS, 0.44, u)
      mouseAmt = 0.5
    }

    if (T < 4 && this.tierIndex !== 0) this._applyTier(0)

    c.position.set(px, py, 0)
    c.rotation.set(
      rx + this.mouse.y * -0.16 * mouseAmt,
      ry + this.mouse.x * 0.24 * mouseAmt,
      rz
    )
    c.scale.setScalar(sc)
  }

  // Y-flip reveals: nearest half-turn decides which cap faces the camera and
  // which tier it must show. Assignment happens exactly at edge-on, so the
  // swap is invisible and every reveal reads as the same card changing tier.
  _tierFlip(rotY) {
    const k = Math.min(3, Math.max(0, Math.round(rotY / Math.PI)))
    if (k !== this.tierIndex) this._applyTier(k)
  }

  _applyTier(k) {
    this.tierIndex = k
    const tier = TIERS[k]
    const facingIsFront = k % 2 === 0
    if (facingIsFront) {
      this.frontMat.map = this.frontTex[k]
      this.backMat.map = this.backTex[k > 0 ? k - 1 : 0]
    } else {
      this.backMat.map = this.frontTex[k]
      this.frontMat.map = this.backTex[k - 1 >= 0 ? k - 1 : 0]
    }
    this.frontMat.needsUpdate = true
    this.backMat.needsUpdate = true

    this._matTarget = tier
    window.__onyx.tierIndex = k
    window.dispatchEvent(new CustomEvent('onyx:tier', { detail: k }))
  }

  _lights(T) {
    // key follows the cursor
    this.key.position.x = 2.4 + this.mouse.x * 2.6
    this.key.position.y = 2.4 + this.mouse.y * -2.0

    // rims orbit with scroll + time → highlight sweeps across the metal
    const a = T * 2.2 + this.time * 0.18
    this.rimA.position.set(Math.cos(a) * 3.4, Math.sin(a * 0.9) * 2.1, 1.3)
    this.rimB.position.set(-Math.cos(a * 0.8) * 3.4, -Math.sin(a) * 1.8, 1.7)

    // tier material/edge/rim colors ease toward the active tier
    const tgt = this._matTarget || TIERS[0]
    const k = 0.08
    this.frontMat.metalness = lerp(this.frontMat.metalness, tgt.metalness, k)
    this.frontMat.roughness = lerp(this.frontMat.roughness, tgt.roughness, k)
    this.backMat.metalness = this.frontMat.metalness
    this.backMat.roughness = this.frontMat.roughness
    this.edgeMat.color.lerp(srgb(tgt.edge), k)
    this.rimA.color.lerp(srgb(tgt.rim), k)
  }

  _parallax(T) {
    this.streakA.position.x = 1.2 - this.mouse.x * 0.45 - T * 0.34
    this.streakA.position.y = -0.75 + this.mouse.y * 0.22 + Math.sin(T * 1.1) * 0.2
    this.streakB.position.x = -0.6 + this.mouse.x * 0.3 + T * 0.22
    this.streakB.position.y = 1.5 - this.mouse.y * 0.15
    this.bokehFar.position.x = this.mouse.x * 0.18
    this.bokehFar.position.y = this.mouse.y * 0.12 + T * 0.1
    const dim = window.__onyx.canvasDim
    this.streakA.material.opacity = 0.3 * dim
    this.streakB.material.opacity = 0.16 * dim
    this.bokehFar.material.opacity = 0.1 * dim
  }

  destroy() {
    this.dead = true
    window.removeEventListener('resize', this._onResize)
    this.renderer.dispose()
  }
}
