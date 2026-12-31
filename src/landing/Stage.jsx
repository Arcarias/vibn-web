import { useEffect, useRef } from 'react'
import { BPM } from './useBeat.js'

const rand = (a, b) => a + Math.random() * (b - a)

// Same seed, same city: resizing doesn't reshuffle the buildings
const seeded = (seed) => (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a)

const COLORS = ['#ff168e', '#ff77c2']

// Back to front: height (share of the hero), building width, wall color, how far it drifts
const LAYERS = [
  { min: 0.15, max: 0.33, width: [26, 58], wall: '#2e1226', drift: 6, lit: 0.16, glass: 0.4 },
  { min: 0.09, max: 0.22, width: [40, 84], wall: '#200c1a', drift: 14, lit: 0.2, glass: 0.65 },
  { min: 0.04, max: 0.12, width: [56, 110], wall: '#140811', drift: 26, lit: 0.12, glass: 0.8 },
]
const MARGIN = 40

// Each layer is painted once to its own canvas, then reused every frame
function buildCity(w, h, dpr, colors) {
  const r = seeded(20260214)
  return LAYERS.map((layer, depth) => {
    const image = document.createElement('canvas')
    image.width = (w + MARGIN * 2) * dpr
    image.height = h * dpr
    const c = image.getContext('2d')
    c.scale(dpr, dpr)
    const windows = []
    const roofs = []
    for (let x = 0; x < w + MARGIN * 2; ) {
      const bw = r(...layer.width)
      // taller toward the edges so the headline stays clear
      const edge = Math.min(1, Math.abs((x + bw / 2) / (w + MARGIN * 2) - 0.5) * 2)
      const top = h - h * (layer.min + (layer.max - layer.min) * r(0, 1) * (0.45 + edge * 0.55)) - 60
      c.globalAlpha = 1
      c.fillStyle = layer.wall
      c.fillRect(x, top, bw, h - top)
      if (r(0, 1) < 0.35) {
        c.fillRect(x + bw * 0.2, top - 12, bw * 0.6, 12) // penthouse
        c.fillRect(x + bw * 0.5, top - 34, 2, 22) // antenna
      }
      c.fillStyle = colors[depth % 2]
      c.globalAlpha = 0.5
      c.fillRect(x, top, bw, 1) // light catching the roof edge
      roofs.push({ x: x + bw / 2 - MARGIN, y: top })
      for (let wy = top + 10; wy < h - 60; wy += 13) {
        for (let wx = x + 7; wx < x + bw - 9; wx += 11) {
          if (r(0, 1) > layer.lit) continue
          const color = r(0, 1) < 0.65 ? '#ffd6ec' : colors[r(0, 1) < 0.5 ? 0 : 1]
          c.globalAlpha = layer.glass
          c.fillStyle = color
          c.fillRect(wx, wy, 4, 6)
          if (r(0, 1) < 0.12) windows.push({ x: wx - MARGIN, y: wy, color, offset: r(0, 6.3) })
        }
      }
      x += bw + r(-4, 6)
    }
    return { ...layer, image, windows, roofs }
  })
}

// The hero scene: Manila-night skyline, rooftop searchlights, a jumping crowd, confetti on tap
export default function Stage({ clock }) {
  const ref = useRef(null)
  const live = useRef({ clock })
  live.current = { clock }

  useEffect(() => {
    const canvas = ref.current
    const hero = canvas.parentElement
    const g = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let w = 0, h = 0, dpr = 1, city = [], stars = [], raf = 0, visible = true, people = [], bits = [], rings = []
    const aim = { x: 0.5, y: 0.6, tx: 0.5, ty: 0.6 }

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2)
      const jitter = seeded(7)
      w = hero.clientWidth
      h = hero.clientHeight
      stars = Array.from({ length: Math.round((w * h) / 14000) }, () => ({ x: jitter(0, w), y: jitter(0, h * 0.55), r: jitter(0.4, 1.3), offset: jitter(0, 6.3) }))
      canvas.width = w * dpr
      canvas.height = h * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      people = [0, 1].flatMap((row) =>
        Array.from({ length: Math.ceil(w / (row ? 46 : 36)) + 2 }, (_, i) => ({
          row,
          x: i * (row ? 46 : 36) - 20 + jitter(-9, 9),
          size: (row ? 17 : 13) * jitter(0.85, 1.15),
          lift: jitter(0, 6.3),
          arms: jitter(0, 1) < 0.38,
        })),
      )
      city = buildCity(w, h, dpr, COLORS)
      draw(performance.now())
    }

    // A searchlight rising from a rooftop, leaning toward the pointer
    const beam = (from, lean, color, alpha) => {
      const angle = -Math.PI / 2 + lean
      const len = h
      const spread = 0.055
      const { x, y } = from
      const fill = g.createLinearGradient(x, y, x + Math.cos(angle) * len, y + Math.sin(angle) * len)
      fill.addColorStop(0, color)
      fill.addColorStop(1, 'transparent')
      g.globalAlpha = alpha
      g.fillStyle = fill
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + Math.cos(angle - spread) * len, y + Math.sin(angle - spread) * len)
      g.lineTo(x + Math.cos(angle + spread) * len, y + Math.sin(angle + spread) * len)
      g.fill()
    }

    const draw = (now) => {
      const { clock } = live.current
      const colors = COLORS
      const beat = clock()
      const on = beat !== null
      const t = on ? beat : now / 1000
      const phase = (t * BPM) / 60
      // Soft swell on each beat (2 per second, never a hard strobe)
      const pulse = on ? Math.pow(1 - (phase % 1), 2) : 0
      aim.x += (aim.tx - aim.x) * 0.06
      aim.y += (aim.ty - aim.y) * 0.06

      g.clearRect(0, 0, w, h)

      // glow on the horizon, so the sky and city share the same light
      const sky = g.createRadialGradient(w / 2, h, 0, w / 2, h, Math.max(w * 0.7, h * 0.75))
      sky.addColorStop(0, colors[0])
      sky.addColorStop(0.55, colors[1])
      sky.addColorStop(1, 'transparent')
      g.globalAlpha = 0.34 + pulse * 0.14
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)

      g.fillStyle = '#fff'
      stars.forEach((star) => {
        g.globalAlpha = 0.25 + Math.sin(now / 900 + star.offset) * 0.2
        g.fillRect(star.x, star.y, star.r, star.r)
      })

      // scrolling away: far towers sink the most, which gives the city depth
      const scrolled = still.matches ? 0 : Math.min(1, scrollY / h)
      city.forEach((layer, depth) => {
        const shift = (0.5 - aim.x) * layer.drift
        const sink = scrolled * h * [0.2, 0.11, 0.04][depth]
        g.globalAlpha = 1
        g.drawImage(layer.image, shift - MARGIN, sink, w + MARGIN * 2, h)
        // some windows blink off and on
        g.fillStyle = layer.wall
        layer.windows.forEach((win) => {
          if (Math.sin((on ? phase * Math.PI : t * 0.8) + win.offset * 3) < 0.55) return
          g.globalAlpha = 0.9
          g.fillRect(win.x + shift, win.y + sink, 4, 6)
        })
        if (depth === 2) return
        // searchlights sit between the layers, so nearer towers overlap them
        g.globalCompositeOperation = 'lighter'
        ;(depth ? [0.1, 0.9] : [0.24, 0.76]).forEach((p, i) => {
          const roof = layer.roofs.reduce((best, item) => (Math.abs(item.x - p * w) < Math.abs(best.x - p * w) ? item : best))
          const sway = Math.sin(t * (on ? 1.4 : 0.35) + i * 2.4 + depth * 1.3) * 0.38
          const lean = sway + (aim.x - p) * 0.55
          beam({ x: roof.x + shift, y: roof.y + sink }, lean, colors[(i + depth) % 2], 0.26 + pulse * 0.16)
        })
        g.globalCompositeOperation = 'source-over'
      })

      // street haze between the city and the crowd
      const haze = g.createLinearGradient(0, h - 190, 0, h)
      haze.addColorStop(0, 'transparent')
      haze.addColorStop(1, colors[0])
      g.globalAlpha = 0.4 + pulse * 0.2
      g.fillStyle = haze
      g.fillRect(0, h - 190, w, 190)

      rings = rings.filter((r) => (r.life -= 0.022) > 0)
      rings.forEach((r) => {
        g.globalAlpha = r.life
        g.strokeStyle = r.color
        g.lineWidth = 2
        g.beginPath()
        g.arc(r.x, r.y, (1 - r.life) * 130, 0, 7)
        g.stroke()
      })
      bits = bits.filter((b) => (b.life -= 0.012) > 0)
      bits.forEach((b) => {
        b.vy += 0.16
        b.vx *= 0.985
        b.x += b.vx
        b.y += b.vy
        b.spin += 0.2
        g.globalAlpha = Math.min(1, b.life * 1.6)
        g.fillStyle = b.color
        g.fillRect(b.x, b.y, 7, 3 + Math.abs(Math.sin(b.spin)) * 6)
      })

      g.globalAlpha = 1
      people.forEach((p) => {
        const jump = on
          ? Math.abs(Math.sin(phase * Math.PI + (p.lift % 0.7))) * (p.row ? 16 : 11)
          : Math.sin(t * 1.4 + p.lift) * 2.5
        const base = h - (p.row ? 18 : 48) - jump
        const s = p.size
        g.fillStyle = p.row ? '#0b0509' : '#1d0a16'
        g.beginPath()
        g.arc(p.x, base - s * 2.1, s * 0.72, 0, 7)
        g.fill()
        g.beginPath()
        g.ellipse(p.x, base, s * 1.25, s * 1.55, 0, Math.PI, 0)
        g.fill()
        g.fillRect(p.x - s * 1.25, base - 1, s * 2.5, h - base + 2)
        if (p.arms) {
          g.strokeStyle = g.fillStyle
          g.lineWidth = s * 0.34
          g.lineCap = 'round'
          const wave = Math.sin((on ? phase * Math.PI : t) + p.lift) * s * 0.4
          g.beginPath()
          g.moveTo(p.x - s, base - s * 0.8)
          g.lineTo(p.x - s * 1.4 + wave, base - s * 3.3)
          g.moveTo(p.x + s, base - s * 0.8)
          g.lineTo(p.x + s * 1.4 + wave, base - s * 3.3)
          g.stroke()
        }
      })
    }

    const loop = (now) => {
      draw(now)
      raf = requestAnimationFrame(loop)
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      if (visible && !still.matches) raf = requestAnimationFrame(loop)
      else draw(0)
    }

    const point = (e) => {
      const r = canvas.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const move = (e) => {
      const p = point(e)
      aim.tx = p.x / w
      aim.ty = p.y / h
    }
    const tap = (e) => {
      move(e)
      if (still.matches || e.target.closest('a, button')) return
      const { x, y } = point(e)
      const palette = [...COLORS, '#ffffff']
      rings.push({ x, y, life: 1, color: palette[0] })
      for (let i = 0; i < 46; i++) {
        bits.push({ x, y, vx: rand(-6, 6), vy: rand(-9, 2), spin: rand(0, 6), life: rand(0.6, 1), color: palette[i % 3] })
      }
      bits = bits.slice(-300)
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    const ro = new ResizeObserver(resize)
    ro.observe(hero)
    io.observe(hero)
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerdown', tap)
    still.addEventListener('change', sync)
    resize()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerdown', tap)
      still.removeEventListener('change', sync)
    }
  }, [])

  return <canvas ref={ref} className="stage" aria-hidden="true" />
}
