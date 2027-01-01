import { clamp } from './tones'
import { WALLS, ramp } from './building'
import { Landscape, airy, hash, noise } from './landscape'
import { seededRandom } from '../world'

// What the game's landscapes are made of: skies, clouds, mountains, hills with the old castle, woods,
// meadows and what grows on them. The town (hearthvale.js), the battlefield (battlefield.js) and the
// title (nightCastle.js) are composed of these, each in the colors of its light

// the colors of a clear afternoon. A landscape can replace any of them
export const PALETTE = {
  air: '#f2d9ac',
  cloud: ramp('8d8fb6 a6a2c0 c3b4c4 dfc9c4 f2dec6 fbeed6 fffaee'),
  rock: ramp('3c4672 505a86 6a7098 8b8ba8 b0a6b4 d2c2bc ecdcc8'),
  snow: ramp('7e8cc0 9caad2 bcc4de dcdce4 f2ece2 fff8ec ffffff'),
  hill: ramp('2c5048 3c664c 52804e 709a54 92b25e b4c870 d2da8c'),
  trees: ramp('102a26 183c2a 24542e 386e32 568a3a 7ea848 aec662'),
  pines: ramp('0e2630 15383a 1f4c40 2e6446 467e4c 6a9a54 96b866'),
  meadow: ramp('24481f 335f26 47762c 608e34 7ca640 98bc4e b6d062 d2e07e'),
  earth: ramp('4e3524 6c4c30 8c6840 ac8654 c8a46e dec08c f0daac'),
  petals: [
    ramp('b04a62 e88098 ffc0c8'),
    ramp('c89a30 f6d860 fff6b8'),
    ramp('a8a4c8 ece8f4 ffffff'),
    ramp('5a5ab8 8a90e8 c8d0ff'),
  ],
  castle: null,
  roofs: WALLS.slate,
  windows: WALLS.glow,
}

export class Terrain extends Landscape {
  // horizon is the row where the land begins
  constructor(w, h, { horizon, seed, colors = {} }) {
    super(w, h)
    this.horizon = horizon
    this.colors = { ...PALETTE, ...colors }
    this.known = {}
    this.random = seededRandom(seed)
  }
  between(a, b) {
    return a + this.random() * (b - a)
  }
  // a ramp in the color of the air, for things that far away
  hazed(name, much = 0) {
    const key = name + much
    if (!this.known[key]) {
      this.known[key] = airy(this.colors[name], this.colors.air, much)
    }
    return this.known[key]
  }
  // how near a row of the ground is, from 0 at the horizon to 1
  near(y) {
    return clamp((y - this.horizon) / (this.h - this.horizon))
  }

  // Thin streaks of cloud high up, between two rows. much decides how many
  streaks(y1, y2, { haze = 0.05, light = 0.44, much = 0.46 } = {}) {
    const streak = this.hazed('cloud', haze)
    this.rows(y1, y2, (x, y) => {
      const n = noise(x / 70 + y / 30, y / 3.5) * noise(x / 150 + 7, y / 14)
      return n > 1 - much ? [streak, light + (n - 0.5) * 1.5, 1] : null
    })
  }

  // A heap of cloud, rounded above and melting into the air below
  cloud(cx, foot, wide, tall, haze, light = 0.62) {
    const puffs = []
    const count = Math.round(wide / 15)
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count) * 2 - 1
      const rise = (1 - Math.abs(u) ** 1.6) * tall * this.between(0.6, 1.05)
      const r = 7 + (1 - Math.abs(u)) * tall * 0.34
      puffs.push([cx + (u * wide) / 2, foot - r * 0.5, r * 1.1])
      if (rise > r) {
        puffs.push([
          cx + (u * wide) / 2 + this.between(-6, 6),
          foot - rise + r * 0.5,
          r * this.between(0.8, 1.15),
        ])
      }
      if (rise > r * 2) {
        puffs.push([
          cx + (u * wide) / 2 + this.between(-10, 10),
          foot - rise * 0.55,
          r * 1.3,
        ])
      }
    }
    this.puffs(puffs, this.hazed('cloud', haze), {
      light,
      amt: 0.3,
      floor: foot,
      rough: 0.42,
      whole: 0.5,
      soft: 12,
    })
  }

  // A range of mountains, peaks [x, top, steepness], each lit on its left
  range(peaks, haze) {
    const rock = this.hazed('rock', haze)
    const snow = this.hazed('snow', haze * 0.7)
    const foot = this.horizon
    peaks.forEach(([px, top, steep], n) => {
      const x1 = Math.floor(px - (foot - top) / steep) - 8
      const x2 = Math.ceil(px + (foot - top) / steep) + 8
      for (let y = top; y < foot + 6; y++) {
        const down = y - top
        // the crest runs down toward the viewer, winding
        const crest =
          px + (noise(y / 7, n * 9) - 0.5) * (6 + down * 0.5) + down * 0.12
        for (let x = x1; x < x2; x++) {
          const jag =
            (noise(x / 6, n * 5) - 0.5) * 11 + (noise(x / 2.2, n) - 0.5) * 4
          const slope =
            Math.abs(x - px) * steep + jag * clamp(Math.abs(x - px) / 14)
          if (down < slope) continue
          const left = x < crest
          // ribs of rock running down both sides
          const rib = noise(
            (x + (left ? down : -down) * 0.75) / 6,
            down / 17 + n
          )
          const fine = noise(x / 2, y / 2.5) - 0.5
          let t = (left ? 0.6 : 0.2) + (rib - 0.5) * 0.62 + fine * 0.14
          t += (down / 120) * 0.12
          const white =
            down + (rib - 0.5) * 34 + Math.abs(x - px) * 0.1 <
            (foot - top) * 0.42
          this.put(
            x,
            y,
            white ? snow : rock,
            clamp(white ? t + 0.22 : t, 0, 0.99),
            0.6
          )
        }
      }
    })
  }

  // Rolling hills. crown [x, y] raises one for the castle to stand on
  hill(top, haze, seed, low, crown) {
    const colors = this.hazed('hill', haze)
    this.rows(top - Math.ceil(low * 2), this.horizon + 24, (x, y) => {
      const edge = Math.min(
        top - noise(x / 120, seed) * low - noise(x / 34, seed + 5) * low * 0.25,
        crown ? crown[1] + ((x - crown[0]) / 15) ** 2 : Infinity
      )
      if (y < edge) return null
      const t =
        0.66 -
        (y - edge) * 0.006 +
        (noise(x / 16 + y / 9, y / 5) - 0.5) * 0.34 +
        (noise(x / 120 + 0.25, seed) - noise(x / 120, seed)) * 0.7
      return [colors, clamp(t, 0, 0.99), 0.7]
    })
  }

  // The old castle, far away, with the middle of its foot at x, y
  castle(x, y, haze) {
    const walls = airy(
      this.colors.castle || this.colors.rock,
      this.colors.air,
      haze
    )
    const roofs = this.hazed('roofs', haze)
    const glow = airy(this.colors.windows)
    const tower = (x1, x2, top, foot, spire) => {
      for (let ty = top; ty < foot; ty++) {
        for (let tx = x1; tx < x2; tx++) {
          const u = (tx - x1) / (x2 - x1)
          this.put(
            x + tx,
            y + ty,
            walls,
            0.84 - u * 0.5 - hash(x + tx, y + ty) * 0.1
          )
        }
      }
      const mid = (x1 + x2) / 2
      for (let k = 0; k < spire; k++) {
        const half = ((k + 1) / spire) * ((x2 - x1) / 2 + 1.5)
        for (let tx = Math.round(mid - half); tx < Math.round(mid + half); tx++)
          this.put(
            x + tx,
            y + top - spire + k,
            roofs,
            tx < mid - half * 0.1 ? 0.74 : 0.36
          )
      }
      if (!spire) return
      this.put(x + Math.floor(mid), y + top + 4, glow, 0.7)
      this.put(x + Math.floor(mid), y + top + 5, glow, 0.7)
    }
    tower(-10, 14, -22, 0, 0)
    tower(-24, -16, -29, 1, 12)
    tower(18, 26, -29, 1, 12)
    tower(-4, 7, -42, -14, 18)
    tower(8, 14, -32, -14, 9)
    for (let tx = -16; tx < 18; tx += 4) tower(tx, tx + 2, -24, -21, 0)
  }

  // ---- the woods ----
  tree(x, foot, size, colors, leafy) {
    const puffs = []
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2
      const r = size * this.between(0.34, 0.5)
      puffs.push([
        x + Math.cos(a) * size * 0.62,
        foot - size * 0.95 + Math.sin(a) * size * 0.5,
        r,
      ])
    }
    puffs.push([x, foot - size, size * 0.62])
    this.puffs(puffs, colors, { leafy, light: 0.5, amt: 0.4, rough: 0.5 })
  }
  pine(x, foot, tall, colors) {
    for (let y = 0; y < tall; y++) {
      const tier = (y % (tall / 5)) / (tall / 5)
      const half = (y / tall) * tall * 0.24 + tier * tall * 0.07 + 0.6
      const ragged = (noise(y / 1.5, x) - 0.5) * 2
      for (let dx = -Math.round(half); dx <= half + ragged; dx++) {
        const t =
          0.5 -
          (dx / (half + 1)) * 0.24 -
          tier * 0.26 +
          (hash(dx, y, x) - 0.5) * 0.3
        this.put(x + dx, foot - tall + y, colors, clamp(t + 0.1, 0, 0.99))
      }
    }
  }
  // a row of trees across the picture, a few of them pines, whose heights can vary
  wood(foot, size, haze, step, leafy, pines = 0.28, vary = 0) {
    const green = this.hazed('trees', haze)
    const dark = this.hazed('pines', haze)
    for (let x = -10; x < this.w + 20; x += step * this.between(0.7, 1.3)) {
      const y = Math.round(foot + this.between(-2, 3))
      if (this.random() < pines) {
        const tall = 2.7 * (1 + (hash(Math.round(x), y) - 0.5) * vary)
        this.pine(Math.round(x), y, Math.round(size * tall), dark)
      } else this.tree(x, y, size * this.between(0.8, 1.25), green, leafy)
    }
  }

  // the dark floor of a wood, between two rows
  floor(y1, y2, haze = 0) {
    this.rows(y1, y2, (x, y) => [
      this.hazed('pines', haze),
      clamp(0.2 + (noise(x / 4, y / 2) - 0.5) * 0.3, 0, 0.99),
      0.5,
    ])
  }

  // ---- the meadow, from the wood's edge to the bottom ----
  meadow() {
    const grass = this.hazed('meadow')
    this.rows(this.horizon + 8, this.h, (x, y) => {
      // the wood's shade lies on its edge
      const edge = this.horizon + 13 + (noise(x / 7, 2) - 0.5) * 8
      if (y < edge) return null
      const close = this.near(y)
      const patch =
        (noise(x / 80 + 3, y / 17) - 0.5) * 0.3 +
        (noise(x / 24, y / (4 + close * 6)) - 0.5) * 0.2
      // blades, longer toward the viewer
      const blades =
        (noise(x / 1.7, y / 1.5) - 0.5) * (1 - close * 0.6) +
        (noise(x / 2.1 + 40, y / 5) - 0.5) * close
      const shade = clamp(1 - (y - edge) / 9) * 0.34
      const t = 0.68 - close * 0.3 + patch + blades * 0.24 - shade
      return [grass, clamp(t, 0, 0.99), 0.5]
    })
  }
  // trodden earth, its light uneven. edge darkens it where the grass begins
  trodden(x, y, edge) {
    const t =
      0.6 +
      (noise((x + y * 0.5) / 5, (y - x * 0.14) / 2.4) - 0.5) * 0.34 +
      (noise(x / 34, y / 12) - 0.5) * 0.24 -
      (edge ? 0.2 : 0)
    return [this.hazed('earth'), clamp(t, 0, 0.99), 0.4]
  }
  tuft(x, y, size) {
    const grass = this.hazed('meadow')
    const light = this.between(-0.06, 0.1)
    for (let b = -size; b <= size; b += 1 + (this.random() < 0.4)) {
      const tall =
        Math.round(
          (1 - Math.abs(b) / (size + 1)) * size * this.between(1.1, 1.9)
        ) + 1
      for (let k = 0; k <= tall; k++) {
        const lean = Math.round((b / size) * (k / tall) * 1.6)
        this.put(x + b + lean, y - k, grass, 0.22 + light + (k / tall) * 0.52)
      }
    }
  }
  // Tufts of grass, and flowers that grow in drifts, wherever the ground isn't bare(x, y)
  growth(count, bare) {
    const grass = this.hazed('meadow')
    const petals = this.colors.petals.map((colors) => airy(colors))
    const top = this.horizon
    const spots = Array.from({ length: count }, () => {
      const y = top + 26 + (this.h - top - 28) * this.random() ** 0.9
      return [Math.round(this.between(0, this.w)), Math.round(y), this.random()]
    }).sort((a, b) => a[1] - b[1])
    spots.forEach(([x, y, roll]) => {
      if (bare(x, y)) return
      const close = this.near(y)
      if (roll < 0.5) this.tuft(x, y, 1 + Math.round(close * 4))
      else if (noise(x / 60, y / 24) > 0.5) {
        const colors = petals[Math.floor(noise(x / 90 + 5, y / 40) * 7.9) % 4]
        for (let i = 0; i < 3; i++) {
          const fx = x + Math.round(this.between(-7, 7))
          const fy = y + Math.round(this.between(-3, 3))
          this.put(fx, fy + 1, grass, 0.2)
          this.put(fx, fy, colors, 0.5)
          if (close < 0.3) continue
          this.put(fx + 1, fy, colors, 0.5)
          this.put(fx, fy - 1, colors, 0.9)
          this.put(fx + 1, fy + 1, colors, 0.1)
        }
      }
    })
  }

  // ---- what stands on it ----
  shadow(x, y, rx, ry, dark = 0.55) {
    this.shade([x - rx, y - ry, x + rx, y + ry], '#16301f', (px, py) => {
      const d = Math.hypot((px - x) / rx, (py - y) / ry)
      return clamp((1 - d) * 2) * dark
    })
  }
  bush(x, y, size, leafy = 2.4) {
    this.shadow(
      Math.round(x + size * 0.3),
      y,
      Math.round(size * 1.7),
      Math.round(size * 0.4)
    )
    // a large one is made of many clumps
    const clumps = Array.from({ length: size > 14 ? 14 : 0 }, (_, i) => {
      const u = ((i % 7) / 3 - 1) * 1.05
      const up = i < 7 ? 0.3 : 0.62
      return [
        x + u * size * (i < 7 ? 1 : 0.72) + this.between(-3, 3),
        y - size * up * (1.25 - u * u * 0.5) + this.between(-2, 2),
        size * this.between(0.26, 0.38),
      ]
    })
    this.puffs(
      clumps.length
        ? clumps
        : [
            [x - size * 0.6, y - size * 0.4, size * 0.5],
            [x + size * 0.6, y - size * 0.4, size * 0.5],
            [x, y - size * 0.62, size * 0.66],
          ],
      this.hazed('trees'),
      { leafy, floor: y + 1, rough: 0.5 }
    )
  }
  oak(x, foot, size) {
    this.shadow(
      x + 16,
      foot,
      Math.round(size * 1.3),
      Math.round(size * 0.24),
      0.7
    )
    const trunk = airy(WALLS.timber)
    for (let y = foot - size; y <= foot + 3; y++) {
      const flare = Math.max(0, 1 - (foot + 3 - y) / 12) ** 2 * size * 0.16
      const half = size * 0.11 + flare
      for (let dx = -Math.round(half); dx <= half; dx++) {
        const bark = noise((x + dx) / 1.6, y / 8) - 0.5
        this.put(
          x + dx,
          y,
          trunk,
          clamp(0.46 - (dx / half) * 0.24 + bark * 0.5, 0, 0.99)
        )
      }
    }
    const puffs = []
    for (let i = 0; i < 26; i++) {
      const a = this.between(0, Math.PI * 2)
      const r = Math.sqrt(this.random())
      puffs.push([
        x + Math.cos(a) * r * size * 0.86,
        foot - size * 1.5 + Math.sin(a) * r * size * 0.6,
        size * this.between(0.24, 0.4),
      ])
    }
    this.puffs(puffs, this.hazed('trees'), {
      leafy: 3.2,
      rough: 0.55,
      amt: 0.44,
      light: 0.48,
    })
  }
}
