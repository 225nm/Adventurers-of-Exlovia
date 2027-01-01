import { TonePainting, clamp, inside, curve } from './tones'
import { seeded } from '../paintings/scene'

// Pixel art of buildings, in the same tones and light as the heroes (see tones.js): walls laid stone by
// stone, roofs slate by slate, beams with their grain. Shapes are lists of points [x, y]
const ramp = (colors) => colors.split(' ').map((color) => `#${color}`)
export const WALLS = {
  stone: ramp('2b2431 4a404c 6f6368 94877f b8aa98 d8cdb6 f2ead6'),
  plaster: ramp('5e4036 8f6a50 bd9870 dcbd90 eedab0 f9ecce fffaea'),
  slate: ramp('131730 212b50 324473 47609a 6684ba 90abd6 c6d8f0'),
  timber: ramp('1b0f0e 341c14 52301d 744829 966239 b88250 d8aa76'),
  iron: ramp('0e0f18 1c1f2c 2f3444 4a5264 6c778a 98a4b4 ccd6e0'),
  glow: ramp('5c260c 9c4a12 d67e1e f2ae3c fcd268 ffeda6 fffbe2'),
  moss: ramp('12241c 1f3c24 32582a 4c7a34 70a042 9cc45c cce48c'),
  ivy: ramp('0c2018 153821 1f5430 327a3c 52a04a 84c460 c0e48c'),
  grass: ramp('163018 24501f 386f28 549234 78b244 a6cf60 d6ea94'),
}

const box = (x1, y1, x2, y2) => [
  [x1, y1],
  [x2, y1],
  [x2, y2],
  [x1, y2],
]
// a doorway's shape: straight sides and a round top
const arch = (x1, y1, x2, y2) => {
  const r = (x2 - x1) / 2
  const top = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI + (Math.PI * i) / 12
    return [x1 + r + Math.cos(a) * r, y1 + r + Math.sin(a) * r]
  })
  return [[x1, y2], ...top, [x2, y2]]
}
export const Shape = { box, arch, curve }

// a fixed random number from 0 to 1 for a place
const hash = (a, b = 0, c = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return n - Math.floor(n)
}
// soft noise, for weathered walls
const noise = (x, y) => {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  const ease = (t) => t * t * (3 - 2 * t)
  const [u, v] = [ease(x - i), ease(y - j)]
  const mix = (a, b, t) => a + (b - a) * t
  return mix(
    mix(hash(i, j), hash(i + 1, j), u),
    mix(hash(i, j + 1), hash(i + 1, j + 1), u),
    v
  )
}

export class BuildingPainting extends TonePainting {
  constructor(w, h, seed = 7) {
    super(w, h)
    this.random = seeded(seed)
  }

  // fills a shape with a tone for each pixel
  fill(colors, shape, tone, shadow = 0.2) {
    this.lay(colors, shadow, shape, 0, (x, y) =>
      inside(shape, x, y)
        ? typeof tone === 'function'
          ? tone(Math.floor(x), Math.floor(y))
          : tone
        : null
    )
  }

  // changes the tone of what is there within a shape: shadows cast on a wall, light from a window
  cast(shape, change) {
    this.px.forEach((p, i) => {
      if (!p) return
      const x = i % this.w
      const y = Math.floor(i / this.w)
      if (!inside(shape, x + 0.5, y + 0.5)) return
      p.t += typeof change === 'function' ? change(x, y) : change
      p.trim = false
    })
  }

  // A wall of cut stones in uneven rows, each with its own shade, a lit upper edge and mortar around it
  stones(shape, { light = 0.52, row = 7, width = [8, 15], colors } = {}) {
    const ys = shape.map(([, y]) => y)
    const xs = shape.map(([x]) => x)
    const [top, left] = [Math.min(...ys), Math.min(...xs)]
    // the rows, and the joints between the stones of each
    const rows = []
    for (let y = top, r = 0; y < Math.max(...ys); r++) {
      const h = row + Math.round((hash(r, top, left) - 0.5) * 2)
      const joints = [left - Math.floor(hash(r, left) * width[1])]
      while (joints[joints.length - 1] < Math.max(...xs)) {
        const wide = hash(r, joints.length, top) * (width[1] - width[0])
        joints.push(joints[joints.length - 1] + width[0] + Math.round(wide))
      }
      rows.push({ y, h, joints })
      y += h
    }
    this.fill(colors || WALLS.stone, shape, (x, y) => {
      const r = rows.findIndex((a) => y < a.y + a.h)
      const { y: y0, h, joints } = rows[r === -1 ? rows.length - 1 : r]
      const c = joints.findIndex((joint) => x < joint) - 1
      const u = x - joints[c]
      const wide = joints[c + 1] - joints[c]
      const v = y - y0
      const corner = (u === 1 || u === wide - 1) && (v === 1 || v === h - 1)
      if (u === 0 || v === 0 || corner) return light - 0.3
      let t = light + (hash(r, c, left) - 0.5) * 0.22
      t += (noise(x / 3, y / 2.5) - 0.5) * 0.16
      if (v === 1 || u === 1) t += 0.13
      else if (v === h - 1 || u === wide - 1) t -= 0.13
      return t
    })
  }

  // Plaster, uneven and a little stained. tone gives its own light at a place
  plaster(shape, tone) {
    this.fill(WALLS.plaster, shape, (x, y) => {
      const stain = noise(x / 11, y / 8) * 0.7 + noise(x / 3, y / 3) * 0.3
      return tone(x, y) + (stain - 0.5) * 0.3
    })
  }

  // Rows of slates, rounded at their lower corners, each row throwing a shadow on the one below.
  // tone gives the roof's own light at a place
  slates(shape, tone, { row = 6, wide = 8, colors = WALLS.slate } = {}) {
    const top = Math.min(...shape.map(([, y]) => y))
    this.fill(colors, shape, (x, y) => {
      const r = Math.floor((y - top) / row)
      const v = Math.floor(y - top) % row
      const shifted = x + 400 + (r % 2) * (wide / 2) + Math.round(hash(r) * 2)
      const c = Math.floor(shifted / wide)
      const u = Math.floor(shifted) % wide
      let t = tone(x, y) + (hash(r, c) - 0.5) * 0.2 + v * 0.018
      t += (noise(x / 9, y / 9) - 0.5) * 0.14
      if (v === 0) t -= 0.2
      else if (v === 1) t -= 0.08
      if (u === 0) t -= 0.14
      if (u === 1 && v > 1) t += 0.08
      if (v === row - 1) t += u < 2 || u === wide - 1 ? -0.24 : 0.1
      return t
    })
  }

  // Moss on what is there: how much of it grows at a place, from 0 to 1
  moss(shape, much) {
    this.px.forEach((p, i) => {
      const x = i % this.w
      const y = Math.floor(i / this.w)
      if (!p || !inside(shape, x + 0.5, y + 0.5)) return
      const patch = noise(x / 6, y / 3) * 0.75 + noise(x / 2, y / 2) * 0.25
      if (patch < 1 - clamp(much(x, y)) * 0.55) return
      p.ramp = WALLS.moss
      p.t -= 0.04
    })
  }

  // A squared beam from one point to another, lit along its upper left edge, with grain along it
  beam(a, b, width, { light = 0.44, colors = WALLS.timber } = {}) {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    const long = Math.hypot(dx, dy)
    const [ux, uy] = [dx / long, dy / long]
    const half = width / 2
    const at = (p, s) => [p[0] - uy * half * s, p[1] + ux * half * s]
    // which of its two edges faces the light
    const lit = -uy * -0.55 + ux * -0.83 > 0 ? 1 : -1
    this.fill(colors, [at(a, 1), at(b, 1), at(b, -1), at(a, -1)], (x, y) => {
      const [px, py] = [x + 0.5 - a[0], y + 0.5 - a[1]]
      const along = px * ux + py * uy
      const across = (py * ux - px * uy) * lit
      let t = light + (noise(along / 7, across * 1.3 + a[0]) - 0.5) * 0.3
      if (across > half - 1) t += 0.2
      else if (across < -half + 1) t -= 0.2
      return t
    })
  }

  // upright boards
  boards(shape, { light = 0.42, wide = 5, colors = WALLS.timber } = {}) {
    const left = Math.min(...shape.map(([x]) => x))
    this.fill(colors, shape, (x, y) => {
      const u = Math.floor(x - left) % wide
      const c = Math.floor((x - left) / wide)
      let t = light + (hash(c, left) - 0.5) * 0.12
      t += (noise(x * 1.4, y / 9 + c * 3) - 0.5) * 0.26
      return u === 0 ? t - 0.22 : u === 1 ? t + 0.1 : t
    })
  }

  // Window panes with lamplight behind them, brightest low in the middle, in a lattice of lead
  glass(shape, { light = 0.74, lattice = 5, diamond = true } = {}) {
    const xs = shape.map(([x]) => x)
    const ys = shape.map(([, y]) => y)
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2
    const cy = Math.min(...ys) * 0.35 + Math.max(...ys) * 0.65
    const size = Math.max(...ys) - Math.min(...ys)
    this.fill(
      WALLS.glow,
      shape,
      (x, y) => {
        const away = Math.hypot((x - cx) * 1.3, y - cy) / size
        const pane = diamond
          ? [Math.floor((x + y) / lattice), Math.floor((x - y) / lattice)]
          : [Math.floor(x / lattice), Math.floor(y / lattice)]
        const lead = diamond
          ? (x + y) % lattice === 0 || (x - y + 500) % lattice === 0
          : (x - Math.round(cx)) % lattice === 0 || y % (lattice + 1) === 0
        const t = light + 0.16 - away * 0.42 + (hash(...pane) - 0.5) * 0.12
        return lead ? t - 0.34 : t
      },
      0.1
    )
  }

  // A tangle of leaves around points: each leaf is a few pixels, lit at its upper left
  leaves(places, count, spread, { colors = WALLS.ivy, light = 0.5 } = {}) {
    const line = curve(places)
    const leaves = Array.from({ length: count }, () => {
      const [x, y] = line[Math.floor(this.random() * line.length)]
      const a = this.random() * Math.PI * 2
      const r = Math.sqrt(this.random()) * spread
      return [Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)]
    }).sort((a, b) => a[1] - b[1])
    leaves.forEach(([x, y]) => {
      const t = light + (this.random() - 0.5) * 0.3
      this.spot(colors, t - 0.28, [
        [x, y + 1],
        [x + 1, y + 1],
        [x + 2, y],
      ])
      this.spot(colors, t, [
        [x, y],
        [x + 1, y],
        [x + 1, y - 1],
      ])
      this.spot(colors, t + 0.2, [[x, y - 1]])
    })
  }
  flowers(places, colors) {
    places.forEach(([x, y], i) => {
      const petals = colors[i % colors.length]
      this.spot(petals, 0.62, [
        [x, y],
        [x + 1, y],
        [x, y + 1],
      ])
      this.spot(petals, 0.86, [[x, y]])
    })
  }
  // single pixels, kept inside the picture
  spot(colors, t, places, trim = false) {
    places.forEach(([x, y]) => {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
      this.px[y * this.w + x] = { ramp: colors, t: clamp(t, 0, 0.99), trim }
    })
  }

  // tufts of grass in front of a wall's foot, ragged below as well so they blend into the ground
  grass(x1, x2, y, tall = 5) {
    for (let x = x1; x < x2; x++) {
      const end = Math.min(1, (x - x1 + 1) / 6, (x2 - x) / 6)
      const h = Math.round(
        tall * (0.25 + 0.75 * noise(x / 4, y)) * (0.5 + this.random() * 0.6)
      )
      const t = 0.44 + this.random() * 0.25
      const foot = Math.round((noise(x / 3, 9) * 3 - 1) * end)
      for (let k = -foot; k <= h * end; k++) {
        this.spot(WALLS.grass, t + (k / tall) * 0.3 - 0.1, [[x, y - k]], true)
      }
    }
  }
}
