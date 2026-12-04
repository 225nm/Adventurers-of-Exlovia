import {
  PixelCanvas,
  clamp,
  fractal,
  hash,
  mix,
  noise,
  seeded,
  tone,
} from './canvas'
import { rockTone, block } from './stone'
import { WATER, STONE } from './landscape'

// Draws a floor's ground from its landscape plan: grass, path, paving, water and cliffs

// art pixels per map tile
export const TILE = 24
// how tall the cliffs' faces are, in pixels
const FACE = 40

// Tufts of grass (see PixelCanvas.stamp)
const TUFTS = [
  ['7..', '.7.', '.6.'],
  ['..7', '.7.', '.6.'],
  ['7.7', '6.6'],
  ['.7..', '7.7.', '6.67', '.33.'],
  ['..7.', '7.7.', '.676', '.33.'],
  ['.3.', '3.3'],
  ['3..', '.3.'],
]

// A ramp with a color between each two of its colors, for soft changes over the meadow
const between = (colors) =>
  colors.flatMap((c, i) =>
    i < colors.length - 1 ? [c, mix(c, colors[i + 1], 0.5)] : [c]
  )

// The share of tiles around a pixel that match, smoothly blended: 0.5 runs along the tiles' edges
const coverage = (grid, match) => {
  const at = (x, y) => {
    const row = grid[clamp(y, 0, grid.length - 1)]
    return match(row[clamp(x, 0, row.length - 1)]) ? 1 : 0
  }
  return (px, py) => {
    const u = px / TILE - 0.5
    const v = py / TILE - 0.5
    const x = Math.floor(u)
    const y = Math.floor(v)
    const fx = u - x
    const fy = v - y
    return (
      (at(x, y) * (1 - fx) + at(x + 1, y) * fx) * (1 - fy) +
      (at(x, y + 1) * (1 - fx) + at(x + 1, y + 1) * fx) * fy
    )
  }
}

// Which pixels the water covers, with a wandering shoreline
export const waterMask = (plan, w, h) => {
  const cover = coverage(plan.grid, (t) => t === WATER)
  const mask = new Uint8Array(w * h)
  const fallX = (plan.fall + 0.5) * TILE
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) {
      const c = cover(x, y)
      if (c > 0 && c + (noise(x / 7, y / 7, 3) - 0.5) * 0.3 > 0.5) mask[i] = 1
      // the stream above the falls
      if (
        y < 2.4 * TILE &&
        Math.abs(x - fallX - Math.sin(y / 9) * 1.5) < 15 + noise(0, y / 6) * 4
      )
        mask[i] = 1
    }
  }
  return mask
}

// The foot of the cliffs at x
const cliffFoot = (plan) => (x) => {
  const u = x / TILE - 0.5
  const i = Math.floor(u)
  const at = (k) => plan.cliff[clamp(k, 0, plan.cliff.length - 1)]
  // steep steps between columns of different depth
  const t = clamp((u - i - 0.5) * 3 + 0.5)
  return (
    (at(i) * (1 - t) + at(i + 1) * t) * TILE -
    2 +
    (noise(x / 8, 0, 11) - 0.5) * 7
  )
}

// How trodden the ground is: 1 in the middle of the path, 0 off it
const pathField = (plan, w, h) => {
  const field = new Float32Array(w * h)
  plan.path.forEach((tiles) => {
    let pts = tiles.map(([x, y]) => [(x + 0.5) * TILE, (y + 0.5) * TILE])
    // cut the corners until the path is smooth
    for (let k = 0; k < 3; k++) {
      const next = [pts[0]]
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1]
        const [bx, by] = pts[i]
        next.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25])
        next.push([ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75])
      }
      next.push(pts[pts.length - 1])
      pts = next
    }
    const R = 15
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1]
      const [bx, by] = pts[i]
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 2)
      for (let s = 0; s <= steps; s++) {
        const cx = ax + ((bx - ax) * s) / steps
        const cy = ay + ((by - ay) * s) / steps
        for (
          let y = Math.max(0, Math.floor(cy - R));
          y < Math.min(h, cy + R);
          y++
        )
          for (
            let x = Math.max(0, Math.floor(cx - R));
            x < Math.min(w, cx + R);
            x++
          ) {
            const f = 1 - Math.hypot(x - cx, (y - cy) * 1.15) / R
            if (f > field[y * w + x]) field[y * w + x] = f
          }
      }
    }
  })
  return field
}

export const drawGround = (plan, biome, seed) => {
  const w = plan.grid[0].length * TILE
  const h = plan.grid.length * TILE
  const canvas = new PixelCanvas(w, h)
  const r = seeded(seed * 7919 + 13)
  const { dirt, rock, stone, water } = biome
  const grass = between(biome.grass)
  const wet = waterMask(plan, w, h)
  const trodden = pathField(plan, w, h)
  const woods = coverage(
    plan.grid,
    (t) => t !== 0 && t !== WATER && t !== STONE
  )
  const foot = cliffFoot(plan)
  const feet = [...Array(w)].map((_, x) => Math.round(foot(x)))
  const ruins = plan.ruins
  // how far inside the paved floor a pixel is, in pixels
  const paving = (x, y) => {
    if (!ruins) return -99
    const u = Math.abs(x / TILE - ruins.x - ruins.w / 2) / (ruins.w / 2)
    const v = Math.abs(y / TILE - ruins.y - ruins.h / 2) / (ruins.h / 2)
    return (1.06 - (u ** 5 + v ** 5) ** 0.2) * ruins.w * 12
  }
  // pixels that stay bare of grass tufts
  const bare = new Uint8Array(w * h)

  canvas.each((x, y) => {
    const i = y * w + x
    const onCliff = y < feet[x]
    // the light and shade of the meadow: patches that meet in ragged blades of grass
    const blades = hash(x, (y + hash(x, 1, seed) * 6) >> 2, seed) - 0.5
    const patch = fractal(x / 64, y / 40, seed, 4) * 13 - 0.6 + blades * 1.1
    const shade = woods(x, y) + blades * 0.16
    let g = clamp(Math.round(patch), 4, 8)
    if (onCliff) g += 1
    const wander = noise(x / 9, y / 9, 5)
    g -= clamp((shade - 0.02 - wander * 0.2) * 7, 0, 3.4)
    g = Math.max(g, 2)
    // a few darker blades everywhere
    if (hash(x, y >> 1, seed + 2) < 0.04) g -= 1
    let color = tone(grass, g)

    const t = trodden[i] + (noise(x / 5, y / 5, seed + 4) - 0.5) * 0.42
    if (t > 0.34 && !onCliff) {
      bare[i] = 1
      // worn pale in the middle, dark and damp at the edges
      let d = 1.7 + clamp(t - 0.34) * 2.2
      d += (fractal(x / 16, y / 5, seed + 6) - 0.5) * 1.6
      if (t < 0.4) d = 1
      if (hash(x >> 1, y, seed + 8) < 0.04) d -= 1
      color = tone(dirt, d)
    }

    const p = paving(x, y)
    if (p > -3 && !onCliff) {
      const b = block(x, y, 15, 12, seed)
      // some stones are gone, most of them at the rim
      const gone = b.id * 16 > p + 9 || b.id < 0.07
      if (!gone) {
        bare[i] = 1
        let s = 3.1 + (b.id - 0.5) * 1.2
        if (b.edge < 1) s = -1
        else if (b.edge < 2.2) s += b.dx + b.dy < 0 ? 0.9 : -0.9
        if (hash(x, y, 3) < 0.04) s -= 1
        color = s < 0 ? tone(grass, 2) : tone(stone, s)
      }
    }
    return color
  })

  // tufts: light ones in the sun, dark ones in the shade, fewer where the grass is short
  for (let i = 0; i < (w * h) / 60; i++) {
    const x = Math.floor(r() * w)
    const y = Math.floor(r() * h)
    if (bare[y * w + x] || wet[y * w + x]) continue
    if (r() > fractal(x / 40, y / 40, seed + 9) * 1.5) continue
    const below = canvas.get(x, y)
    const level = grass.indexOf(below)
    if (level < 0) continue
    const rows = TUFTS[Math.floor(r() * TUFTS.length)]
    canvas.stamp(x, y - rows.length, rows, grass, level, r() < 0.5)
  }
  // grass leans over the path's upper edge
  for (let y = 3; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      if (bare[i] && !bare[i - w] && paving(x, y) < -3 && r() < 0.5)
        canvas.stamp(x, y - 1, ['5', '5', '3'].slice(0, 1 + r() * 3), grass, 4)
    }
  }
  // fallen leaves under the trees, pebbles on the path and little flowers in the sun
  for (let i = 0; i < (w * h) / 90; i++) {
    const x = Math.floor(r() * (w - 2))
    const y = Math.floor(r() * (h - 2))
    const k = y * w + x
    if (wet[k] || y < feet[x]) continue
    if (bare[k]) {
      if (paving(x, y) < -3 && r() < 0.16) {
        canvas.stamp(x, y, ['65.', '5542'], rock, 3)
      }
      continue
    }
    const shade = woods(x, y)
    if (shade > 0.08) {
      if (r() < 0.55) canvas.set(x, y, biome.litter[r() < 0.5 ? 0 : 1])
    } else if (r() < 0.1 && noise(x / 30, y / 30, seed + 12) > 0.5) {
      // three to five flowers of a kind together
      const c = biome.flowers[Math.floor(r() * biome.flowers.length)]
      for (let n = 0; n < 4; n++) {
        const fx = x + Math.floor(r() * 12)
        const fy = y + Math.floor(r() * 8)
        if (fx >= w || fy >= h || bare[fy * w + fx] || wet[fy * w + fx])
          continue
        canvas.set(fx, fy, c)
        canvas.set(fx, fy + 1, tone(grass, 2))
      }
    }
  }

  // the cliffs: rock faces under a lip of hanging grass, in shade toward their foot
  for (let x = 0; x < w; x++) {
    const low = feet[x]
    const top = low - FACE
    const lip = 3 + Math.floor(hash(x >> 1, 4, seed) * 5 + noise(x / 7, 2) * 4)
    for (let y = Math.max(0, top); y < low; y++) {
      const into = y - top
      if (into < lip) {
        const edge = into === lip - 1
        canvas.set(x, y, tone(grass, edge ? 1 : into < 2 ? 9 : 5))
        continue
      }
      let s = rockTone(x, y, seed + 20, 15, 25)
      if (into < lip + 3) s -= 1.6
      s -= (into / FACE) * 0.9
      canvas.set(x, y, tone(rock, s))
    }
    // the cliff's shadow on the grass, and rubble at its foot
    for (let y = low; y < low + 5; y++) {
      const c = canvas.get(x, y)
      if (c) canvas.set(x, y, mix(c, grass[0], 0.55 - (y - low) * 0.1))
    }
    if (r() < 0.09) canvas.stamp(x, low - 2, ['.65.', '6554', '4442'], rock, 3)
  }

  // water: deep in the middle, lighter along the shore, under a bank of earth
  canvas.each((x, y) => {
    const i = y * w + x
    if (!wet[i]) return undefined
    const falls = y < feet[x] && y >= feet[x] - FACE + 2
    if (falls) return tone(water, 2.6 + (hash(x, 1, seed) - 0.5) * 2.4)
    let bank = 0
    while (bank < 7 && y - bank >= 0 && wet[i - bank * w]) bank++
    const onPlateau = y < feet[x]
    if (bank < 5 && !onPlateau && y > 2.2 * TILE)
      return tone(dirt, 1.8 - bank * 0.45 + hash(x >> 1, y, 2) * 0.6)
    if (bank < 7 && !onPlateau && y > 2.2 * TILE) return tone(water, 1)
    let near = 9
    for (let d = 1; d < 9 && near === 9; d++)
      if (
        !wet[i - d] ||
        !wet[i + d] ||
        (y + d < h && !wet[i + d * w]) ||
        (x + d < w && !wet[i + Math.ceil(d * 0.7) * (w + 1)])
      )
        near = d
    if (near === 1) return tone(water, 4)
    const depth = near + noise(x / 6, y / 4, seed) * 3
    return tone(water, depth < 5.5 ? 3 : depth < 10.2 ? 2 : 1)
  })
  return { canvas, wet, feet }
}

// Number of pictures in the water's movement
export const WATER_FRAMES = 6

// One picture of the light on the water: ripples drifting over the surface, the falls rushing down
// and foam where they land. Drawn over the ground
export const drawWater = (plan, biome, { wet, feet }, frame) => {
  const w = plan.grid[0].length * TILE
  const h = plan.grid.length * TILE
  const canvas = new PixelCanvas(w, h)
  const { water } = biome
  const turn = (frame / WATER_FRAMES) * Math.PI * 2
  const fallX = (plan.fall + 0.5) * TILE
  return canvas.each((x, y) => {
    const i = y * w + x
    if (!wet[i]) return undefined
    const low = feet[x]
    if (y < low && y >= low - FACE + 2) {
      // streaks fall 4 pixels a frame and repeat every 24
      const s = hash(x, Math.floor((y - frame * 4 + 240) / 6) % 4, 5)
      return s > 0.62 ? water[5] : s > 0.4 ? water[4] : undefined
    }
    const splash = Math.hypot((x - fallX) / 20, (y - low - 2) / 9)
    if (y >= low && splash < 0.75 + hash(x >> 1, (y >> 1) + frame * 7, 6) * 0.5)
      return hash(x >> 1, (y >> 1) + frame * 13, 7) < 0.6 ? water[5] : water[4]
    for (let d = 1; d < 8; d++) if (!wet[i - d * w]) return undefined
    const ripple =
      noise(x / 9 + Math.cos(turn) * 0.7, y / 3 + Math.sin(turn) * 0.7, 21) +
      noise(x / 13 - Math.sin(turn) * 0.6, y / 4, 22)
    if (ripple > 1.6) return water[5]
    return ripple > 1.48 ? water[4] : ripple > 1.3 ? water[3] : undefined
  })
}
