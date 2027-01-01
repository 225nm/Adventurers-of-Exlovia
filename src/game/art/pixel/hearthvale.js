import { clamp } from './tones'
import { BuildingPainting, WALLS, Shape, ramp } from './building'
import { airy, laid, hash, noise } from './landscape'
import { Terrain } from './terrain'

// The land around the town of Hearthvale in the late afternoon: clouds and mountains far away, woods
// and cottages behind, and the meadow with the cobbled square the town's buildings stand around.
// It covers the whole screen at two screen pixels for each of its own
const W = 960
const H = 540
const HORIZON = 152
// the middle of the square and how far it reaches
const SQUARE = { x: 480, y: 352, rx: 274, ry: 84 }

const SKY = ramp(
  '3a66b0 4472ba 507fc2 5e8cc8 6e9ace 80a7d2 94b4d4 a9c0d2 beccce d2d4c6 e4dabc f1deb2 f8e2b0 fce8ba'
)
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
  const land = new Terrain(W, H, { horizon: HORIZON, seed: 23 })

  // ---- the sky ----
  const sky = airy(SKY)
  land.rows(0, HORIZON + 4, (x, y) => {
    // warmer where the sun stands, out of sight to the upper left
    const sun = Math.max(0, 1 - Math.hypot((x - 250) / 420, (y - 30) / 150))
    const t = (y / HORIZON) ** 0.85 * 0.96 + sun * 0.18
    return [sky, clamp(t + (noise(x / 60, y / 9) - 0.5) * 0.06, 0, 0.99), 1]
  })
  land.streaks(14, 56)
  land.cloud(80, 128, 250, 46, 0.3)
  land.cloud(405, 122, 210, 30, 0.42)
  land.cloud(890, 126, 300, 66, 0.26)
  land.cloud(690, 88, 190, 44, 0.06)
  land.cloud(236, 76, 130, 26, 0.06)

  land.range(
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
  land.range(
    [
      [115, 92, 1],
      [418, 90, 0.95],
      [590, 62, 1.05],
      [735, 96, 1],
      [868, 88, 0.95],
    ],
    0.2
  )
  land.hill(142, 0.42, 3, 26, [268, 122])
  land.castle(268, 126, 0.34)
  land.hill(153, 0.22, 11, 22)
  land.wood(150, 9, 0.3, 12, 2)
  land.wood(157, 12, 0.14, 17, 2.4)
  land.wood(165, 14, 0.04, 24, 2.8)
  land.meadow()

  const grass = land.hazed('meadow')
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
      return land.trodden(x, y, way + ragged * 0.9 < 0.32)
    }
    return null
  })

  land.growth(900, (x, y) => inSquare(x, y) > -0.02 || onWay(x, y) > 0.24)

  // ---- cottages at the edge of the wood ----
  ;[
    [cottage(8, WALLS.slate), 346, 200],
    [cottage(5, WALLS.tile), 842, 212],
    [cottage(3, WALLS.tile), 128, 208],
  ].forEach(([house, x, y]) => {
    land.shadow(x + 12, y - 1, 46, 7)
    land.stand(house, x, y)
  })
  ;[
    [306, 202, 8],
    [384, 203, 9],
    [640, 196, 8],
    [800, 214, 9],
    [884, 215, 8],
    [172, 210, 9],
    [88, 212, 7],
  ].forEach((b) => land.bush(...b))

  // ---- old trees on both sides, and bushes at the front ----
  land.oak(2, 262, 62)
  land.oak(952, 282, 66)
  land.bush(18, 470, 30, 3)
  land.bush(64, 500, 24, 3)
  land.bush(940, 486, 34, 3)
  land.bush(890, 512, 24, 3)
  return land.sprite()
}
