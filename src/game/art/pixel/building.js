import { TonePainting, RAMPS, clamp, inside, curve } from './tones'
import { seededRandom } from '../world'

// Pixel art of buildings, in the same tones and light as the heroes (see tones.js): walls laid stone by
// stone, roofs slate by slate, beams with their grain. Shapes are lists of points [x, y]
export const ramp = (colors) => colors.split(' ').map((color) => `#${color}`)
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
  tile: ramp('34100e 5c1e14 8a3420 b2502c d0744a e69c72 f6c8a4'),
  shingle: ramp('1a1626 2f293c 4b4354 6c6270 918488 b6a8a2 dccfc0'),
  thatch: ramp('3a2414 64421f 8f672c b88e3e d8b25a eed488 fbefba'),
  earth: ramp('3a261c 583a26 7c5636 a07648 bf9762 d8b986 eed9b0'),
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
// a shape as the text the parts of a TonePainting take
export const text = (shape) => shape.map((point) => point.join()).join(' ')
// a five pointed star around a place
export const star = (x, y, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const reach = i % 2 ? r * 0.45 : r
    return [x + Math.cos(a) * reach, y + Math.sin(a) * reach]
  })

// a fixed random number from 0 to 1 for a place
export const hash = (a, b = 0, c = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return n - Math.floor(n)
}
// soft noise, for weathered walls
export const noise = (x, y) => {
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
    this.random = seededRandom(seed)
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
    this.within(shape, (p, x, y) => {
      p.t += typeof change === 'function' ? change(x, y) : change
      p.trim = false
    })
  }
  // visits the pixels already painted within a shape
  within(shape, visit) {
    const xs = shape.map(([x]) => x)
    const ys = shape.map(([, y]) => y)
    const right = Math.min(this.w - 1, Math.ceil(Math.max(...xs)))
    const bottom = Math.min(this.h - 1, Math.ceil(Math.max(...ys)))
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= bottom; y++) {
      for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= right; x++) {
        const p = this.px[y * this.w + x]
        if (p && inside(shape, x + 0.5, y + 0.5)) visit(p, x, y)
      }
    }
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
    this.within(shape, (p, x, y) => {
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
      this.spot(
        petals,
        0.62,
        [
          [x, y],
          [x + 1, y],
          [x, y + 1],
        ],
        true
      )
      this.spot(petals, 0.86, [[x, y]], true)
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

  // Thatch: straws running down the roof in thick layers, each with a ragged, shaded edge
  thatch(shape, tone, { layer = 13 } = {}) {
    const top = Math.min(...shape.map(([, y]) => y))
    this.fill(WALLS.thatch, shape, (x, y) => {
      const ragged = noise(x / 2.2, 3) * 5 + noise(x / 9, 8) * 4
      const v = (y - top + ragged) % layer
      const straws = noise(x / 1.3, y / 9) - 0.5
      let t = tone(x, y) + straws * 0.34 + (noise(x / 12, y / 8) - 0.5) * 0.16
      if (v < 2) t -= 0.26 - v * 0.08
      return t + (v / layer) * 0.16 - 0.06
    })
  }

  // Bare ground around a building, uneven at its edge and without an outline
  ground(shape, light = 0.52) {
    const spots = []
    const xs = shape.map(([x]) => x)
    const ys = shape.map(([, y]) => y)
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        const dx = (noise(x / 5, y / 3) - 0.5) * 9
        const dy = (noise(x / 4 + 20, y / 2) - 0.5) * 5
        if (inside(shape, x + dx, y + dy)) spots.push([x, y])
      }
    }
    spots.forEach(([x, y]) => {
      const t = (noise(x / 5, y / 2.4) - 0.5) * 0.34 + (hash(x, y) - 0.5) * 0.1
      this.spot(WALLS.earth, light + t, [[x, y]], true)
    })
  }

  // ---- things that stand about ----

  ball(colors, x, y, r, options) {
    this.limb(colors, `${x},${y} ${x + 0.1},${y}`, [r, r], options)
  }
  lantern(x, y) {
    this.beam([x - 4, y - 6], [x + 1, y - 6], 1.6, { colors: WALLS.iron })
    this.fill(WALLS.iron, box(x - 3, y - 4, x + 4, y - 2), 0.5)
    this.fill(
      WALLS.glow,
      box(x - 2, y - 2, x + 3, y + 5),
      (px, py) => 0.92 - Math.abs(px - x) * 0.12 - Math.abs(py - y - 1) * 0.08
    )
    this.fill(WALLS.iron, box(x - 3, y + 5, x + 4, y + 7), 0.36)
    // its light on the wall around it
    this.cast(
      box(x - 14, y - 14, x + 15, y + 17),
      (px, py) => Math.max(0, 1 - Math.hypot(px - x, py - y) / 14) * 0.16
    )
  }
  barrel(x, y) {
    this.cast(box(x - 8, y - 6, x + 12, y + 1), -0.2)
    this.boards(
      curve([
        [x - 6, y],
        [x - 8, y - 9],
        [x - 6, y - 18],
        [x + 6, y - 18],
        [x + 8, y - 9],
        [x + 6, y],
      ]),
      { light: 0.52, wide: 4 }
    )
    this.cast(box(x + 3, y - 18, x + 9, y + 1), -0.14)
    ;[y - 15, y - 5].forEach((band) =>
      this.fill(WALLS.iron, box(x - 8, band, x + 8, band + 2), (px) =>
        px < x - 2 ? 0.66 : 0.42
      )
    )
    this.limb(
      WALLS.timber,
      `${x - 4},${y - 18} ${x + 4},${y - 18}`,
      [1.8, 1.8],
      {
        light: 0.62,
      }
    )
  }
  crate(x1, y1, x2, y2) {
    this.boards(box(x1 + 1, y1, x2 - 1, y2), { light: 0.5, wide: 6 })
    this.beam([x1 + 2, y2 - 1], [x2 - 2, y1 + 1], 3, { light: 0.56 })
    this.beam([x1, y1 + 1], [x2, y1 + 1], 3, { light: 0.62 })
    this.beam([x1, y2 - 1], [x2, y2 - 1], 3, { light: 0.44 })
    this.beam([x1 + 2, y1], [x1 + 2, y2], 3, { light: 0.6 })
    this.beam([x2 - 2, y1], [x2 - 2, y2], 3, { light: 0.4 })
  }
  // a sword from its pommel to its tip
  sword([x1, y1], [x2, y2], { hilt = RAMPS.brass, light = 0.62 } = {}) {
    const long = Math.hypot(x2 - x1, y2 - y1)
    const [ux, uy] = [(x2 - x1) / long, (y2 - y1) / long]
    const at = (d, s = 0) => [x1 + ux * d - uy * s, y1 + uy * d + ux * s]
    this.fill(
      RAMPS.steel,
      [at(7, 2), at(long - 4, 1.8), at(long), at(long - 4, -1.8), at(7, -2)],
      // one side of the blade catches the light
      (x, y) =>
        (x + 0.5 - x1) * -uy + (y + 0.5 - y1) * ux > 0
          ? light - 0.2
          : light + 0.2
    )
    this.beam(at(1), at(7), 2.4, { colors: RAMPS.leather, light: 0.4 })
    this.beam(at(7, -4.5), at(7, 4.5), 2.4, { colors: hilt, light: 0.6 })
    this.ball(hilt, ...at(0), 1.7, { light: 0.62 })
  }
  // a round shield with a rim, a boss and a cross or a star on it
  shield(x, y, r, colors, sign) {
    this.ball(RAMPS.steel, x, y, r, { light: 0.5, amt: 0.4 })
    this.ball(colors, x, y, r - 2, { light: 0.46, amt: 0.26 })
    if (sign === 'star') {
      this.form(RAMPS.brass, text(star(x, y + 0.5, r * 0.62)), {
        smooth: false,
        light: 0.7,
        round: 2,
      })
      return
    }
    this.fill(RAMPS.cream, box(x - 1, y - r + 2, x + 1, y + r - 2), 0.72, 0.1)
    this.fill(RAMPS.cream, box(x - r + 2, y - 1, x + r - 2, y + 1), 0.72, 0.1)
    this.ball(RAMPS.steel, x, y, r * 0.3, { light: 0.64 })
  }
  // rope hanging between two places
  rope(a, b, sag) {
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag]
    curve([a, middle, b], 24).forEach(([x, y], i) => {
      const at = [Math.round(x), Math.round(y)]
      this.spot(RAMPS.cream, i % 3 ? 0.62 : 0.4, [at], true)
    })
  }
}
