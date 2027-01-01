import { clamp, curve } from './tones'
import { BuildingPainting, WALLS, Shape, ramp } from './building'
import { airy, hash, noise } from './landscape'
import { Terrain } from './terrain'

// The title's backdrop: a castle on its crag above a dark valley, lamplight in its windows, a full moon
// over snowy mountains, and the rocks in front where the knight and the mage stand. Three screen
// pixels for each of its own
const W = 640
const H = 360
const HORIZON = 212

const SKY = ramp(
  '0c0a2c 110e38 171444 1e1a50 27205c 322668 402c74 52327c 683a82 824686 a05688 be6a88 d88488 eea28c'
)
const COLORS = {
  air: '#8a5a94',
  cloud: ramp('1c1648 2a2060 3c2e7c 54429a 7460b4 9c88cc ccbce4'),
  rock: ramp('15113a 1f1a4c 2d2664 40377e 5a4f98 8074b4 b0a6d2'),
  snow: ramp('3a3478 524a94 7068b0 948ecc b8b4e0 dcdaf2 ffffff'),
  hill: ramp('100e30 16163c 1e2248 2a3054 3c4264 585878 807a94'),
  trees: ramp('0a0c24 10142e 181e3a 222c48 323e58 4a586e 6c7888'),
  pines: ramp('080a20 0d112a 141a36 1d2644 2c3856 44526e 647088'),
  meadow: ramp('0e1230 141a38 1c2442 26304e 32405a 44546a 5c6c7e 7c8894'),
}
const STONE = ramp('0f0c28 1a163e 282254 3a326e 52488c 7468aa a498cc')
const ROOF = ramp('1a0c2c 2c1440 441e56 602c6c 824284 aa64a0 d898c0')

// The moon on the title, in the picture's own pixels (see Scenery.moonlitNight)
export const TITLE_MOON = { x: 500, y: 142, r: 28 }

// The castle: a keep with a tall spire between four round towers, joined by battlements
const castle = () => {
  const p = new BuildingPainting(168, 190, 12)
  const { box, arch } = Shape
  const mid = 84
  const foot = 180
  const round = (x1, x2) => (x) => {
    const u = (x - x1) / (x2 - x1)
    return 0.14 - Math.abs(u - 0.72) ** 1.4 * 0.5
  }
  // the moon stands to the right, so walls and roofs are lit from there
  const stones = (shape, light) =>
    p.stones(shape, { light, row: 5, width: [6, 10], colors: STONE })
  const window = (x, y, tall = 6) => {
    p.fill(STONE, arch(x - 3, y - 2, x + 3, y + tall + 1), 0.1, 0.2)
    p.fill(
      WALLS.glow,
      arch(x - 2, y, x + 2, y + tall),
      (px, py) => 0.72 - (y + tall - py) * 0.04
    )
    p.cast(
      box(x - 8, y - 7, x + 8, y + tall + 9),
      (px, py) =>
        Math.max(0, 1 - Math.hypot(px - x, py - y - tall / 2) / 9) * 0.16
    )
  }
  const battlements = (x1, x2, y, light) => {
    p.fill(STONE, box(x1, y, x2, y + 3), (x, py) =>
      py === y ? light + 0.24 : light - 0.14
    )
    for (let x = x1; x < x2 - 2; x += 6) stones(box(x, y - 4, x + 4, y), light)
  }
  const tower = (x1, x2, top, spire, windows, flag) => {
    const c = (x1 + x2) / 2
    const half = (x2 - x1) / 2
    stones(box(x1, top, x2, foot), 0.52)
    p.cast(box(x1, top, x2, foot), round(x1, x2))
    // a band of stone, and a gallery the roof rests on
    ;[top + 22, top + 50].forEach((y) => {
      if (y > foot - 12) return
      p.fill(
        STONE,
        box(x1 - 1, y, x2 + 1, y + 3),
        (x, py) => (py === y ? 0.72 : 0.44) + round(x1, x2)(x)
      )
    })
    p.fill(
      STONE,
      box(x1 - 2, top, x2 + 2, top + 5),
      (x, y) => (y === top ? 0.5 : y > top + 3 ? 0.24 : 0.56) + round(x1, x2)(x)
    )
    p.cast(
      box(x1, top + 5, x2, top + 12),
      (x, y) => -0.24 + (y - top - 5) * 0.03
    )
    windows.forEach(([x, y]) => window(x, y))
    const cone = [
      [c, top - spire],
      ...curve([
        [c, top - spire],
        [c + half * 0.45, top - spire * 0.48],
        [c + half + 4, top + 2],
      ]),
      ...curve([
        [c - half - 4, top + 2],
        [c - half * 0.45, top - spire * 0.48],
        [c, top - spire],
      ]),
    ]
    p.slates(
      cone,
      (x, y) => {
        const u = (x - c) / (3 + ((y - top + spire) / spire) * half)
        return 0.56 - Math.abs(u - 0.4) * 0.34
      },
      { row: 5, wide: 6, colors: ROOF }
    )
    p.limb(
      WALLS.iron,
      `${c},${top - spire + 2} ${c},${top - spire - 8}`,
      [1, 0.8]
    )
    if (!flag) return
    const y = top - spire - 8
    p.form(
      ramp('2c0a1c 561026 861a30 b42e3c d85450 f08a74 fcc0a4'),
      `${c + 1},${y} ${c + 6},${y + 1} ${c + 12},${y - 1} ${c + 9},${y + 2} ${c + 12},${y + 5} ${c + 6},${y + 5} ${c + 1},${y + 6}`,
      { smooth: false, light: 0.56, round: 2, amt: 0.2 }
    )
  }

  // the two towers behind
  tower(46, 62, 92, 26, [[54, 108]], true)
  tower(106, 122, 86, 28, [[114, 103]], true)
  // the keep
  stones(box(66, 100, 102, foot), 0.46)
  tower(
    70,
    98,
    56,
    44,
    [
      [78, 70],
      [90, 70],
      [84, 92],
    ],
    true
  )
  // the walls between, with the gate
  stones(box(24, 134, 146, foot), 0.44)
  p.cast(
    box(24, 134, 146, foot),
    (x, y) => (x - 84) * 0.0012 - (y - 134) * 0.002
  )
  battlements(24, 146, 132, 0.52)
  ;[
    [46, 146],
    [60, 150],
    [108, 150],
    [124, 145],
  ].forEach(([x, y]) => window(x, y, 5))
  stones(box(68, 124, 100, foot), 0.56)
  battlements(66, 102, 122, 0.6)
  window(mid, 132, 6)
  p.stones(arch(mid - 11, 148, mid + 11, foot), {
    light: 0.66,
    row: 5,
    width: [5, 7],
    colors: STONE,
  })
  p.fill(
    WALLS.glow,
    arch(mid - 8, 152, mid + 8, foot),
    (x, y) => 0.24 + (y - 152) * 0.014 - Math.abs(x - mid) * 0.02
  )
  for (let x = mid - 6; x < mid + 8; x += 4)
    p.fill(WALLS.iron, box(x, 152, x + 1, foot), 0.12, 0.05)
  for (let y = 158; y < foot; y += 6)
    p.fill(WALLS.iron, box(mid - 8, y, mid + 8, y + 1), 0.12, 0.05)
  // the towers at the corners, in front
  tower(
    12,
    32,
    100,
    32,
    [
      [22, 118],
      [22, 146],
    ],
    true
  )
  tower(
    136,
    156,
    106,
    30,
    [
      [146, 124],
      [146, 152],
    ],
    true
  )
  return p.sprite(mid)
}

export const nightCastle = () => {
  const land = new Terrain(W, H, { horizon: HORIZON, seed: 41, colors: COLORS })
  const sky = airy(SKY)
  const moon = TITLE_MOON

  land.rows(0, HORIZON + 30, (x, y) => {
    const halo = Math.max(0, 1 - Math.hypot(x - moon.x, y - moon.y) / 96)
    const t = (y / (HORIZON + 6)) ** 1.9 * 0.98 + halo ** 2 * 0.26
    return [sky, clamp(t + (noise(x / 70, y / 9) - 0.5) * 0.05, 0, 0.99), 1]
  })
  const stars = airy(ramp('ffffff c8d4ff ffe8c0 9a94d8 6c64b4'))
  for (let i = 0; i < 330; i++) {
    const x = Math.floor(land.random() * W)
    const y = Math.floor(land.random() ** 1.5 * 200)
    if (Math.hypot(x - moon.x, y - moon.y) < moon.r + 6) continue
    const hue = Math.floor(land.random() * 3)
    if (i < 16) {
      // the brightest shine in a cross
      for (let k = -3; k <= 3; k++) {
        const color = [stars[Math.abs(k) > 1 ? 4 : 3]]
        land.put(x + k, y, color, 0)
        land.put(x, y + k, color, 0)
      }
      land.put(x, y, [stars[0]], 0)
    } else land.put(x, y, [stars[i < 110 ? hue : 3 + (i % 2)]], 0)
  }

  // the full moon, with its grey seas
  const silver = airy(ramp('a89e9c c8bca8 e2d6b8 f4ecd0 fdf8e6 ffffff'))
  for (let dy = -moon.r; dy <= moon.r; dy++) {
    for (let dx = -moon.r; dx <= moon.r; dx++) {
      if (Math.hypot(dx, dy) > moon.r + 0.3) continue
      const sea = noise((dx + 90) / 11, (dy + 64) / 9)
      const t =
        0.84 -
        ((dx + dy) / moon.r) * 0.1 -
        clamp((sea - 0.55) * 5) * 0.34 -
        (Math.hypot(dx, dy) / moon.r) ** 4 * 0.14 +
        (noise(dx / 2 + 40, dy / 2 + 40) - 0.5) * 0.12
      land.put(moon.x + dx, moon.y + dy, silver, clamp(t, 0, 0.99), 0.6)
    }
  }

  land.cloud(120, 74, 220, 20, 0, 0.42)
  land.cloud(566, 122, 190, 20, 0.06, 0.42)
  land.cloud(30, 128, 200, 26, 0.1, 0.44)
  land.cloud(430, 168, 150, 20, 0.2, 0.46)
  land.cloud(230, 158, 160, 22, 0.2, 0.44)

  land.range(
    [
      [40, 118, 0.8],
      [150, 136, 0.8],
      [236, 146, 0.85],
      [420, 140, 0.8],
      [520, 158, 0.85],
      [606, 124, 0.8],
    ],
    0.3
  )
  land.range(
    [
      [-6, 158, 0.9],
      [98, 152, 0.85],
      [196, 172, 0.9],
      [462, 168, 0.9],
      [556, 160, 0.85],
      [652, 166, 0.9],
    ],
    0.08
  )
  land.hill(212, 0.14, 3, 22)
  land.wood(214, 10, 0.18, 12, 2, 0.8, 0.5)
  land.floor(222, 300)
  land.wood(226, 14, 0.1, 15, 2.4, 0.8, 0.5)

  // ---- the crag, its ribs catching the moonlight ----
  const rock = land.hazed('rock')
  const contour = (points) => {
    const line = curve(points, 10)
    return (x) => {
      const i = line.findIndex(([px]) => px > x)
      if (i < 1) return H
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]]
      return ay + ((by - ay) * (x - ax)) / (bx - ax || 1)
    }
  }
  const stone = (top, seed, mossy) => (x, y) => {
    const edge =
      top(x) +
      (noise(x / 7, seed) - 0.5) * 7 +
      (noise(x / 2.5, seed + 4) - 0.5) * 3
    if (y < edge) return null
    const down = y - edge
    const rib = noise(x / 9 + down / 22 + seed, down / 26)
    const crack = noise(x / 3 + down / 9, down / 7 + seed)
    const t =
      0.46 -
      down * 0.0036 +
      (rib - 0.5) * 0.6 +
      (crack - 0.5) * 0.26 +
      (down < 2 ? 0.26 : 0)
    if (mossy && down < 4 + noise(x / 5, seed) * 9 && noise(x / 9, 3) > 0.3) {
      return [
        land.hazed('meadow'),
        clamp(0.7 - down * 0.05 + (hash(x, y) - 0.5) * 0.3, 0, 0.99),
        0.5,
      ]
    }
    return [rock, clamp(t, 0, 0.99), 0.6]
  }
  land.rows(
    HORIZON,
    H,
    stone(
      contour([
        [196, 360],
        [212, 306],
        [230, 262],
        [246, 246],
        [268, 241],
        [376, 241],
        [396, 247],
        [412, 266],
        [430, 306],
        [448, 360],
      ]),
      7
    )
  )
  land.stand(castle(), 320, 242)

  // ---- the wood in the valley, darker toward the viewer ----
  land.wood(272, 13, 0.02, 21, 2.6, 0.75, 0.7)
  land.wood(291, 15, 0, 26, 2.8, 0.75, 0.7)
  land.rows(286, H, (x, y) => {
    const edge = 290 + (noise(x / 16, 5) - 0.5) * 10
    if (y < edge) return null
    const t = 0.34 - (y - edge) * 0.004 + (noise(x / 5, y / 3) - 0.5) * 0.3
    return [land.hazed('meadow'), clamp(t, 0, 0.99), 0.6]
  })

  // ---- the rocks where the two heroes stand ----
  land.rows(
    290,
    H,
    stone(
      contour([
        [-20, 322],
        [0, 318],
        [30, 308],
        [78, 302],
        [126, 304],
        [162, 314],
        [186, 332],
        [200, 364],
        [201, 400],
      ]),
      13,
      true
    )
  )
  land.rows(
    290,
    H,
    stone(
      contour([
        [448, 400],
        [449, 364],
        [466, 330],
        [504, 308],
        [552, 301],
        [606, 304],
        [640, 314],
        [670, 320],
      ]),
      19,
      true
    )
  )
  const ledge = (x) => x < 190 || x > 462
  for (let i = 0; i < 46; i++) {
    const x = Math.round(land.between(2, W - 2))
    if (!ledge(x)) continue
    land.tuft(x, Math.round(land.between(308, 356)), 3)
  }
  return land.sprite()
}
