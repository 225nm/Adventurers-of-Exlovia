import { HD } from '../hd'
import { clamp } from './pixel/tones'
import { ramp } from './pixel/building'
import { Landscape, airy, noise } from './pixel/landscape'
import { PALETTE } from './pixel/terrain'
import { PixelSprites } from './pixel'
import { seededRandom } from './world'

// The map's ground, seen from above, painted for each area when it loads: a meadow in drifting patches of
// light and shade, mossy forest floor under the woods, trodden earth where travelers stop, and clover,
// flowers, pebbles and fallen leaves. It is pixel art at one screen pixel for each of its own, like
// everything on the map, so it is large: its light comes from a coarse grid and its blades of grass
// from one patch repeated over the whole area

const GRASS = airy(PALETTE.meadow)
const MOSS = airy(ramp('142c1e 1c3a22 264a26 325a2a 42702e 568636 729e44'))
const EARTH = airy(PALETTE.earth)
const STONE = airy(ramp('4a404c 6f6368 94877f b8aa98 d8cdb6 f2ead6'))
const LITTER = ['8a5a26 b87c34 dca450', '6e3e1c a05a28 cc8040'].map((colors) =>
  airy(ramp(colors))
)
// the size of the patch of blades, and of a cell of the grid
const PATCH = 512
const CELL = 12

// Blades of grass seen from above, as light and shade around 0. Blades over an edge go on at the other
// side, so the patch repeats without a seam
let blades = null
const grassPatch = () => {
  if (blades) return blades
  const random = seededRandom(77)
  blades = new Float32Array(PATCH * PATCH).fill(-0.13)
  for (let i = 0; i < 26000; i++) {
    const x = random() * PATCH
    const y = random() * PATCH
    const long = 4 + random() * 6
    const lean = (random() - 0.35) * 0.9
    const light = (random() - 0.5) * 0.16
    for (let k = 0; k < long; k++) {
      const px = Math.floor(x + lean * k * (k / long) + PATCH) % PATCH
      const py = Math.floor(y - k + PATCH) % PATCH
      blades[py * PATCH + px] = light - 0.12 + (k / long) * 0.26
    }
  }
  return blades
}

// woods lists the middle of each tree tile, worn the places where the ground is trodden bare, both [x, y]
// in layout units. Returns the texture key
export const paintGround = (
  scene,
  width,
  height,
  seed,
  woods = [],
  worn = []
) => {
  const key = `ground-${seed}`
  // only the current area's ground is kept
  scene.textures.getTextureKeys().forEach((k) => {
    if (k.startsWith('ground-') && k !== key) scene.textures.remove(k)
  })
  if (scene.textures.exists(key)) return key
  const random = seededRandom(seed * 7919 + 13)
  const scale = HD.ZOOM
  const [w, h] = [Math.ceil(width * scale), Math.ceil(height * scale)]
  const land = new Landscape(w, h)
  const patch = grassPatch()

  // ---- the grid: how light the meadow is, how deep in the woods, and how worn ----
  const cols = Math.ceil(w / CELL) + 2
  const rows = Math.ceil(h / CELL) + 2
  const light = new Float32Array(cols * rows)
  const wood = new Float32Array(cols * rows)
  const bare = new Float32Array(cols * rows)
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      light[j * cols + i] =
        0.5 +
        (noise(i / 15 + seed, j / 12) - 0.5) * 0.3 +
        (noise(i / 4.5, j / 4 + seed) - 0.5) * 0.2
    }
  }
  // adds a soft spot around a place to a grid
  const spot = (grid, x, y, reach, much, most = 1) => {
    const [cx, cy, r] = [(x * scale) / CELL, (y * scale) / CELL, reach / CELL]
    for (let j = Math.max(0, Math.floor(cy - r)); j <= cy + r; j++) {
      for (let i = Math.max(0, Math.floor(cx - r)); i <= cx + r; i++) {
        if (i >= cols || j >= rows) continue
        const d = 1 - Math.hypot(i - cx, j - cy) / r
        if (d <= 0) continue
        const at = j * cols + i
        grid[at] = Math.min(most, grid[at] + d * d * (3 - 2 * d) * much)
      }
    }
  }
  woods.forEach(([x, y]) => spot(wood, x + 1, y + 4, 120, 0.42))
  worn.forEach(([x, y]) => {
    for (let k = 0; k < 7; k++) {
      spot(
        bare,
        x + (random() - 0.5) * 26,
        y + 4 + (random() - 0.5) * 12,
        70,
        0.5
      )
    }
  })
  // and a few clearings out in the open
  const nearWoods = (x, y, d) =>
    woods.some(([wx, wy]) => Math.abs(wx - x) < d && Math.abs(wy - y) < d)
  for (let i = 0; i < Math.round((width * height) / 15000); i++) {
    const cx = 30 + random() * (width - 60)
    const cy = 30 + random() * (height - 60)
    if (nearWoods(cx, cy, 30)) continue
    for (let k = 0; k < 9; k++) {
      spot(
        bare,
        cx + (random() - 0.5) * 50,
        cy + (random() - 0.5) * 22,
        50 + random() * 40,
        0.4
      )
    }
  }

  // ---- every pixel ----
  for (let y = 0; y < h; y++) {
    const j = Math.floor(y / CELL)
    const v = y / CELL - j
    const row = j * cols
    const line = (y % PATCH) * PATCH
    for (let x = 0; x < w; x++) {
      const i = Math.floor(x / CELL)
      const u = x / CELL - i
      const at = row + i
      const mix = (grid) => {
        const top = grid[at] + (grid[at + 1] - grid[at]) * u
        const foot =
          grid[at + cols] + (grid[at + cols + 1] - grid[at + cols]) * u
        return top + (foot - top) * v
      }
      const blade = patch[line + (x % PATCH)]
      const worn = mix(bare)
      // grass hangs over the edge of bare earth, blade by blade
      const edge = worn - 0.5 - blade * 1.1
      if (edge > 0) {
        const t =
          0.52 +
          (noise(x / 7, y / 5) - 0.5) * 0.3 +
          (noise(x / 2.2, y / 2) - 0.5) * 0.2 -
          (edge < 0.08 ? 0.2 : 0)
        land.put(x, y, EARTH, clamp(t, 0, 0.99), 0.4)
        continue
      }
      const deep = mix(wood)
      if (deep + blade * 1.4 > 0.55) {
        const t = 0.74 - deep * 0.44 + blade * 1.3
        land.put(x, y, MOSS, clamp(t, 0, 0.99), 0.5)
      } else {
        const t = mix(light) - deep * 0.34 + blade
        land.put(x, y, GRASS, clamp(t, 0, 0.99), 0.5)
      }
    }
  }

  // ---- what lies in it ----
  const at = (grid, x, y) =>
    grid[Math.floor(y / CELL) * cols + Math.floor(x / CELL)]
  const somewhere = () => [
    Math.floor(8 + random() * (w - 16)),
    Math.floor(8 + random() * (h - 16)),
  ]
  const area = (w * h) / 1e6
  // leaves fallen at the edges of the woods
  for (let i = 0; i < area * 1500; i++) {
    const [x, y] = somewhere()
    const deep = at(wood, x, y)
    if (deep < 0.16 || random() > deep + 0.2) continue
    const colors = LITTER[i % 2]
    const way = random() < 0.5 ? 1 : -1
    for (let k = -1; k <= 2; k++) {
      land.put(x + k, y + (k > 0 ? way : 0), colors, k < 1 ? 0.8 : 0.4)
      if (k > -1 && k < 2) land.put(x + k, y + 1, colors, 0.1)
    }
  }
  // clover in patches
  for (let i = 0; i < area * 24; i++) {
    const [cx, cy] = somewhere()
    for (let k = 0; k < 9; k++) {
      const x = Math.round(cx + (random() - 0.5) * 34)
      const y = Math.round(cy + (random() - 0.5) * 22)
      const t = 0.3 + random() * 0.2
      ;[
        [0, -2],
        [-2, 1],
        [2, 1],
      ].forEach(([dx, dy]) => {
        land.put(x + dx, y + dy, GRASS, t + 0.28)
        land.put(x + dx + 1, y + dy, GRASS, t + 0.16)
        land.put(x + dx, y + dy + 1, GRASS, t + 0.12)
        land.put(x + dx + 1, y + dy + 1, GRASS, t - 0.1)
      })
    }
  }
  // small flowers in drifts of one color
  const petals = PALETTE.petals.map((colors) => airy(colors))
  for (let i = 0; i < area * 42; i++) {
    const [cx, cy] = somewhere()
    const colors = petals[Math.floor(random() * petals.length)]
    for (let k = 0; k < 2 + random() * 6; k++) {
      const x = Math.round(cx + (random() - 0.5) * 70)
      const y = Math.round(cy + (random() - 0.5) * 46)
      if (x < 4 || y < 4 || x > w - 5 || y > h - 5) continue
      if (at(wood, x, y) > 0.3 || at(bare, x, y) > 0.3) continue
      land.put(x + 1, y + 2, GRASS, 0.16)
      land.put(x, y + 2, GRASS, 0.16)
      land.put(x - 1, y, colors, 0.9)
      land.put(x, y - 1, colors, 0.9)
      land.put(x + 1, y, colors, 0.5)
      land.put(x, y + 1, colors, 0.1)
      land.put(x, y, petals[1], 0.5)
    }
  }
  // pebbles, more of them on bare earth
  for (let i = 0; i < area * 420; i++) {
    const [x, y] = somewhere()
    if (i % 12 && at(bare, x, y) < 0.3) continue
    const r = 1 + random() * 2.2
    for (let dy = -Math.ceil(r); dy <= r + 1; dy++) {
      for (let dx = -Math.ceil(r * 1.4); dx <= r * 1.4; dx++) {
        const d = Math.hypot(dx / 1.4, dy) / r
        const under = Math.hypot(dx / 1.4, dy - 1) / r
        if (d <= 1) {
          land.put(x + dx, y + dy, STONE, 0.6 - ((dx + dy * 1.5) / r) * 0.22)
        } else if (under <= 1) land.put(x + dx, y + dy, MOSS, 0)
      }
    }
  }
  PixelSprites.draw(scene, key, land.sprite(), 1)
  return key
}
