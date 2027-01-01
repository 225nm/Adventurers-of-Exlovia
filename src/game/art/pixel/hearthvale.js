import { clamp } from './tones'
import { BuildingPainting, WALLS, Shape, ramp } from './building'
import { Landscape, airy, laid, hash, noise } from './landscape'
import { seeded } from '../paintings/scene'

// The land around the town of Hearthvale in the late afternoon: clouds and mountains far away, woods
// and cottages behind, and the meadow with the cobbled square the town's buildings stand around.
// It covers the whole screen at two screen pixels for each of its own
const W = 960
const H = 540
const HORIZON = 152
// the middle of the square and how far it reaches
const SQUARE = { x: 480, y: 352, rx: 274, ry: 84 }

const AIR = '#f2d9ac'
const SKY = ramp(
  '3a66b0 4472ba 507fc2 5e8cc8 6e9ace 80a7d2 94b4d4 a9c0d2 beccce d2d4c6 e4dabc f1deb2 f8e2b0 fce8ba'
)
const CLOUD = ramp('8d8fb6 a6a2c0 c3b4c4 dfc9c4 f2dec6 fbeed6 fffaee')
const ROCK = ramp('3c4672 505a86 6a7098 8b8ba8 b0a6b4 d2c2bc ecdcc8')
const SNOW = ramp('7e8cc0 9caad2 bcc4de dcdce4 f2ece2 fff8ec ffffff')
const HILL = ramp('2c5048 3c664c 52804e 709a54 92b25e b4c870 d2da8c')
const TREES = ramp('102a26 183c2a 24542e 386e32 568a3a 7ea848 aec662')
const PINES = ramp('0e2630 15383a 1f4c40 2e6446 467e4c 6a9a54 96b866')
const MEADOW = ramp('24481f 335f26 47762c 608e34 7ca640 98bc4e b6d062 d2e07e')
const EARTH = ramp('4e3524 6c4c30 8c6840 ac8654 c8a46e dec08c f0daac')
const COBBLE = ramp('40343a 5c4d4c 7c6a60 9c8874 bba68a d6c4a2 ecdfc0')

const cottage = (seed, roof) => {
  const p = new BuildingPainting(84, 66, seed)
  const { box } = Shape
  p.stones(box(54, 4, 62, 24), { row: 5, width: [5, 8] })
  p.plaster(box(14, 34, 68, 62), (x) => 0.76 - (x - 14) * 0.004)
  p.stones(box(14, 52, 68, 62), { row: 5, width: [6, 10] })
  ;[16, 34, 50, 66].forEach((x) => p.beam([x, 34], [x, 54], 3))
  p.beam([14, 53], [68, 53], 3)
  p.cast(box(14, 34, 68, 41), (x, y) => -0.34 + (y - 34) * 0.05)
  ;[22, 55].forEach((x) => {
    p.fill(WALLS.timber, box(x - 1, 41, x + 7, 50), 0.3)
    p.glass(box(x, 42, x + 6, 49), { diamond: false, lattice: 3 })
  })
  p.boards(box(38, 42, 47, 62), { light: 0.44, wide: 3 })
  p.slates(
    [
      [20, 12],
      [62, 12],
      [76, 37],
      [6, 37],
    ],
    (x, y) => 0.66 - x * 0.0024 - (y - 12) * 0.002,
    { row: 5, wide: 6, colors: roof }
  )
  return p.sprite(41)
}

export const hearthvale = () => {
  const land = new Landscape(W, H)
  const random = seeded(23)
  const between = (a, b) => a + random() * (b - a)

  // ---- the sky ----
  const sky = airy(SKY)
  land.rows(0, HORIZON + 4, (x, y) => {
    // warmer where the sun stands, out of sight to the upper left
    const sun = Math.max(0, 1 - Math.hypot((x - 250) / 420, (y - 30) / 150))
    const t = (y / HORIZON) ** 0.85 * 0.96 + sun * 0.18
    return [sky, clamp(t + (noise(x / 60, y / 9) - 0.5) * 0.06, 0, 0.99), 1]
  })
  // thin streaks high up
  const streak = airy(CLOUD, AIR, 0.05)
  land.rows(14, 56, (x, y) => {
    const n = noise(x / 70 + y / 30, y / 3.5) * noise(x / 150 + 7, y / 14)
    return n > 0.54 ? [streak, 0.44 + (n - 0.5) * 1.5, 1] : null
  })
  // heaps of cloud, rounded above and melting into the air below
  const cloud = (cx, foot, wide, tall, much) => {
    const puffs = []
    const count = Math.round(wide / 15)
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count) * 2 - 1
      const rise = (1 - Math.abs(u) ** 1.6) * tall * between(0.6, 1.05)
      const r = 7 + (1 - Math.abs(u)) * tall * 0.34
      puffs.push([cx + (u * wide) / 2, foot - r * 0.5, r * 1.1])
      if (rise > r) {
        puffs.push([
          cx + (u * wide) / 2 + between(-6, 6),
          foot - rise + r * 0.5,
          r * between(0.8, 1.15),
        ])
      }
      if (rise > r * 2) {
        puffs.push([
          cx + (u * wide) / 2 + between(-10, 10),
          foot - rise * 0.55,
          r * 1.3,
        ])
      }
    }
    land.puffs(puffs, airy(CLOUD, AIR, much), {
      light: 0.62,
      amt: 0.3,
      floor: foot,
      rough: 0.42,
      whole: 0.5,
      soft: 12,
    })
  }
  cloud(80, 128, 250, 46, 0.3)
  cloud(405, 122, 210, 30, 0.42)
  cloud(890, 126, 300, 66, 0.26)
  cloud(690, 88, 190, 44, 0.06)
  cloud(236, 76, 130, 26, 0.06)

  // ---- the mountains, each peak lit on its left ----
  const range = (peaks, much) => {
    const rock = airy(ROCK, AIR, much)
    const snow = airy(SNOW, AIR, much * 0.7)
    peaks.forEach(([px, top, steep], n) => {
      const x1 = Math.floor(px - (HORIZON - top) / steep) - 8
      const x2 = Math.ceil(px + (HORIZON - top) / steep) + 8
      for (let y = top; y < HORIZON + 6; y++) {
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
            (HORIZON - top) * 0.42
          land.put(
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
  range(
    [
      [40, 78, 0.9],
      [170, 88, 0.8],
      [330, 84, 0.85],
      [520, 74, 0.8],
      [655, 86, 0.9],
      [800, 76, 0.8],
      [930, 84, 0.9],
    ],
    0.44
  )
  range(
    [
      [115, 92, 1],
      [418, 90, 0.95],
      [590, 62, 1.05],
      [735, 96, 1],
      [868, 88, 0.95],
    ],
    0.2
  )

  // ---- hills, with the old castle on one of them ----
  const hill = (top, much, seed, low, crown = Infinity) => {
    const colors = airy(HILL, AIR, much)
    land.rows(90, HORIZON + 24, (x, y) => {
      const edge = Math.min(
        top - noise(x / 120, seed) * low - noise(x / 34, seed + 5) * low * 0.25,
        // the castle hill
        crown + ((x - 268) / 15) ** 2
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
  hill(142, 0.42, 3, 26, 122)
  const castle = airy(ROCK, AIR, 0.34)
  const roofs = airy(WALLS.slate, AIR, 0.34)
  const tower = (x1, x2, top, foot, spire) => {
    for (let y = top; y < foot; y++) {
      for (let x = x1; x < x2; x++) {
        const u = (x - x1) / (x2 - x1)
        land.put(x, y, castle, 0.84 - u * 0.5 - hash(x, y) * 0.1)
      }
    }
    const mid = (x1 + x2) / 2
    for (let y = 0; y < spire; y++) {
      const half = ((y + 1) / spire) * ((x2 - x1) / 2 + 1.5)
      for (let x = Math.round(mid - half); x < Math.round(mid + half); x++) {
        land.put(x, top - spire + y, roofs, x < mid - half * 0.1 ? 0.74 : 0.36)
      }
    }
    if (!spire) return
    land.put(Math.floor(mid), top + 4, airy(WALLS.glow), 0.7)
    land.put(Math.floor(mid), top + 5, airy(WALLS.glow), 0.7)
  }
  tower(258, 282, 104, 126, 0)
  tower(244, 252, 97, 127, 12)
  tower(286, 294, 97, 127, 12)
  tower(264, 275, 84, 112, 18)
  tower(276, 282, 94, 112, 9)
  for (let x = 252; x < 286; x += 4) tower(x, x + 2, 102, 105, 0)
  hill(153, 0.22, 11, 22)

  // ---- the woods ----
  const tree = (x, foot, size, colors, leafy) => {
    const puffs = []
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2
      const r = size * between(0.34, 0.5)
      puffs.push([
        x + Math.cos(a) * size * 0.62,
        foot - size * 0.95 + Math.sin(a) * size * 0.5,
        r,
      ])
    }
    puffs.push([x, foot - size, size * 0.62])
    land.puffs(puffs, colors, { leafy, light: 0.5, amt: 0.4, rough: 0.5 })
  }
  const pine = (x, foot, tall, colors) => {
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
        land.put(x + dx, foot - tall + y, colors, clamp(t + 0.1, 0, 0.99))
      }
    }
  }
  const row = (foot, size, much, step, leafy) => {
    const green = airy(TREES, AIR, much)
    const dark = airy(PINES, AIR, much)
    for (let x = -10; x < W + 20; x += step * between(0.7, 1.3)) {
      const y = Math.round(foot + between(-2, 3))
      if (random() < 0.28) pine(Math.round(x), y, Math.round(size * 2.7), dark)
      else tree(x, y, size * between(0.8, 1.25), green, leafy)
    }
  }
  row(150, 9, 0.3, 12, 2)
  row(157, 12, 0.14, 17, 2.4)
  row(165, 14, 0.04, 24, 2.8)

  // ---- the meadow ----
  const grass = airy(MEADOW)
  const near = (y) => clamp((y - HORIZON) / (H - HORIZON))
  land.rows(HORIZON + 8, H, (x, y) => {
    // the wood's shade lies on its edge
    const edge = HORIZON + 13 + (noise(x / 7, 2) - 0.5) * 8
    if (y < edge) return null
    const close = near(y)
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

  // the ways between the doors, the square and the road out
  const ways = [
    [[480, 262], [480, 300], 26],
    [[690, 306], [600, 340], 18],
    [[240, 308], [330, 340], 18],
    [[190, 388], [290, 376], 20],
    [[690, 372], [980, 404], 24],
    [[480, 420], [476, 560], 52],
  ]
  const onWay = (x, y) =>
    ways.reduce((most, [[ax, ay], [bx, by], wide]) => {
      const [dx, dy] = [bx - ax, by - ay]
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))
      // flatter across than along, as the ground lies away from the viewer
      const d = Math.hypot(
        x - ax - dx * t,
        (y - ay - dy * t) * (dx > dy ? 2.3 : 1)
      )
      return Math.max(most, 1 - d / wide)
    }, 0)
  const inSquare = (x, y) =>
    1 - Math.hypot((x - SQUARE.x) / SQUARE.rx, (y - SQUARE.y) / SQUARE.ry)
  const earth = airy(EARTH)
  const stone = airy(COBBLE)
  // the rows of cobbles, taller toward the viewer. Every stone lies a little off its place
  const rows = []
  for (
    let y = SQUARE.y - SQUARE.ry - 14, n = 0;
    y < SQUARE.y + SQUARE.ry + 20;
    n++
  ) {
    const tall = 4.6 + ((y - 260) / 180) * 3.6
    rows.push({ y: y + tall / 2, tall, n })
    y += tall
  }
  const cobble = (x, y) => {
    const at = rows.findIndex((r) => y < r.y + r.tall / 2)
    let best = null
    let first = 9
    let second = 9
    for (let i = Math.max(0, at - 1); i <= at + 1 && i < rows.length; i++) {
      const { y: cy, tall, n } = rows[i]
      const wide = tall * 1.75
      const [c] = laid(x, n, wide)
      for (let k = c - 1; k <= c + 1; k++) {
        // where laid puts the middle of this stone
        const left = k * wide - ((n % 2) * 0.5 + hash(n, 3) + 400) * wide
        const sx = left + wide * (0.5 + (hash(n, k) - 0.5) * 0.5)
        const sy = cy + tall * (hash(k, n, 2) - 0.5) * 0.5
        const dx = (x - sx) / (wide * (0.9 + hash(k, n, 7) * 0.25))
        const dy = (y - sy) / tall
        const d = Math.sqrt(dx * dx + dy * dy)
        if (d < first) {
          second = first
          first = d
          best = { dx, dy, sx, sy, id: hash(n, k, 4) }
        } else if (d < second) second = d
      }
    }
    return { ...best, edge: second - first }
  }
  land.rows(256, H, (x, y) => {
    const ragged =
      (noise(x / 9, y / 5) - 0.5) * 0.3 + (noise(x / 3, y / 2) - 0.5) * 0.16
    const square = inSquare(x, y)
    if (square > -0.12) {
      const { dx, dy, sx, sy, id, edge } = cobble(x, y)
      // stones are missing here and there toward the edge, where grass has grown in
      const kept = inSquare(sx, sy) + (id - 0.5) * 0.22
      if (kept > 0.03) {
        const worn = (noise(x / 60, y / 20) - 0.5) * 0.2
        if (edge > 0.13) {
          const t =
            0.6 +
            (id - 0.5) * 0.2 +
            worn -
            (dx * 0.5 + dy * 0.8) * 0.34 +
            (noise(x / 2, y / 1.6) - 0.5) * 0.1
          return [stone, clamp(t, 0.3, 0.99)]
        }
        const mossy = noise(x / 16, y / 8) > 0.56 + kept * 0.5
        return mossy ? [grass, 0.22 + id * 0.12] : [stone, 0.2 + worn * 0.5]
      }
    }
    const way = Math.max(onWay(x, y), square > -0.06 ? (square + 0.1) * 3 : 0)
    if (way + ragged * 0.9 > 0.22) {
      const t =
        0.6 +
        (noise(x / 5, y / 2.4) - 0.5) * 0.34 +
        (noise(x / 34, y / 12) - 0.5) * 0.24 -
        (way + ragged * 0.9 < 0.32 ? 0.2 : 0)
      return [earth, clamp(t, 0, 0.99), 0.4]
    }
    return null
  })

  // ---- what grows there ----
  const bare = (x, y) => inSquare(x, y) > -0.02 || onWay(x, y) > 0.24
  const tuft = (x, y, size) => {
    const light = between(-0.06, 0.1)
    for (let b = -size; b <= size; b += 1 + (random() < 0.4)) {
      const tall =
        Math.round((1 - Math.abs(b) / (size + 1)) * size * between(1.1, 1.9)) +
        1
      for (let k = 0; k <= tall; k++) {
        const lean = Math.round((b / size) * (k / tall) * 1.6)
        land.put(x + b + lean, y - k, grass, 0.22 + light + (k / tall) * 0.52)
      }
    }
  }
  const petals = [
    ramp('b04a62 e88098 ffc0c8'),
    ramp('c89a30 f6d860 fff6b8'),
    ramp('a8a4c8 ece8f4 ffffff'),
    ramp('5a5ab8 8a90e8 c8d0ff'),
  ].map((colors) => airy(colors))
  const spots = Array.from({ length: 900 }, () => {
    const y = HORIZON + 26 + (H - HORIZON - 28) * random() ** 0.9
    return [Math.round(between(0, W)), Math.round(y), random()]
  }).sort((a, b) => a[1] - b[1])
  spots.forEach(([x, y, roll]) => {
    if (bare(x, y)) return
    const size = 1 + Math.round(near(y) * 4)
    if (roll < 0.5) tuft(x, y, size)
    // flowers grow in drifts
    else if (noise(x / 60, y / 24) > 0.5) {
      const colors = petals[Math.floor(noise(x / 90 + 5, y / 40) * 7.9) % 4]
      for (let i = 0; i < 3; i++) {
        const fx = x + Math.round(between(-7, 7))
        const fy = y + Math.round(between(-3, 3))
        land.put(fx, fy + 1, grass, 0.2)
        land.put(fx, fy, colors, 0.5)
        if (near(y) < 0.3) continue
        land.put(fx + 1, fy, colors, 0.5)
        land.put(fx, fy - 1, colors, 0.9)
        land.put(fx + 1, fy + 1, colors, 0.1)
      }
    }
  })

  // ---- cottages at the edge of the wood ----
  const shadow = (x, y, rx, ry, dark = 0.55) =>
    land.shade([x - rx, y - ry, x + rx, y + ry], '#16301f', (px, py) => {
      const d = Math.hypot((px - x) / rx, (py - y) / ry)
      return clamp((1 - d) * 2) * dark
    })
  ;[
    [cottage(8, WALLS.slate), 346, 200],
    [cottage(5, WALLS.tile), 842, 212],
    [cottage(3, WALLS.tile), 128, 208],
  ].forEach(([house, x, y]) => {
    shadow(x + 12, y - 1, 46, 7)
    land.stand(house, x, y)
  })
  const bush = (x, y, size, leafy = 2.4) => {
    shadow(
      Math.round(x + size * 0.3),
      y,
      Math.round(size * 1.7),
      Math.round(size * 0.4)
    )
    land.puffs(
      [
        [x - size * 0.6, y - size * 0.4, size * 0.5],
        [x + size * 0.6, y - size * 0.4, size * 0.5],
        [x, y - size * 0.62, size * 0.66],
      ],
      airy(TREES),
      { leafy, floor: y + 1, rough: 0.5 }
    )
  }
  ;[
    [306, 202, 8],
    [384, 203, 9],
    [640, 196, 8],
    [800, 214, 9],
    [884, 215, 8],
    [172, 210, 9],
    [88, 212, 7],
  ].forEach((b) => bush(...b))

  // ---- old trees on both sides, and bushes at the front ----
  const oak = (x, foot, size) => {
    shadow(x + 16, foot, Math.round(size * 1.3), Math.round(size * 0.24), 0.7)
    const trunk = airy(WALLS.timber)
    for (let y = foot - size; y <= foot + 3; y++) {
      const flare = Math.max(0, 1 - (foot + 3 - y) / 12) ** 2 * size * 0.16
      const half = size * 0.11 + flare
      for (let dx = -Math.round(half); dx <= half; dx++) {
        const bark = noise((x + dx) / 1.6, y / 8) - 0.5
        land.put(
          x + dx,
          y,
          trunk,
          clamp(0.46 - (dx / half) * 0.24 + bark * 0.5, 0, 0.99)
        )
      }
    }
    const puffs = []
    for (let i = 0; i < 26; i++) {
      const a = between(0, Math.PI * 2)
      const r = Math.sqrt(random())
      puffs.push([
        x + Math.cos(a) * r * size * 0.86,
        foot - size * 1.5 + Math.sin(a) * r * size * 0.6,
        size * between(0.24, 0.4),
      ])
    }
    land.puffs(puffs, airy(TREES), {
      leafy: 3.2,
      rough: 0.55,
      amt: 0.44,
      light: 0.48,
    })
  }
  oak(2, 262, 62)
  oak(952, 282, 66)
  bush(18, 470, 30, 3)
  bush(64, 500, 24, 3)
  bush(940, 486, 34, 3)
  bush(890, 512, 24, 3)
  return land.sprite()
}
