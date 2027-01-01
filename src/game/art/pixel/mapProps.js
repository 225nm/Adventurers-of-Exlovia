import { RAMPS, clamp, curve } from './tones'
import { BuildingPainting, WALLS, Shape, ramp, text } from './building'
import { Landscape, airy, hash, noise } from './landscape'
import { PALETTE } from './terrain'
import { seededRandom } from '../world'

// What stands on the map: its trees and bushes, the small things growing and lying in the grass, the
// treasure chests, the stairs down, the shrines and the lanterns by the road. They are painted at one
// screen pixel for each of their own, like the heroes walking between them, so each tree comes in
// several sizes of its own instead of being scaled

const { box, arch } = Shape
const DEEP = '#08181c'

// ---- trees ----
const LEAVES = {
  round: airy(PALETTE.trees),
  dark: airy(ramp('0a2028 103030 183f38 245440 366c48 548a54 86ae6c')),
  pine: airy(ramp('0a1f2a 103034 184440 24594a 3a7454 5c9462 90b87c')),
}
const BARK = airy(WALLS.timber)
const APPLES = airy(RAMPS.red)

const trunk = (land, x, top, foot, half) => {
  for (let y = top; y <= foot; y++) {
    const flare = Math.max(0, 1 - (foot - y) / 13) ** 2 * half * 1.1
    const bend = Math.sin(y / 17) * 1.4
    for (let dx = -Math.round(half + flare); dx <= half + flare; dx++) {
      const u = dx / (half + flare)
      // roots end unevenly
      if (foot - y < Math.abs(u) ** 3 * 4 + noise(dx / 2, 3) * 2 - 1) continue
      const bark = noise((dx + y / 9) / 1.7, y / 7) - 0.5
      const shade = clamp(1 - (y - top) / 22) * 0.3
      const t = 0.52 - u * 0.26 + bark * 0.56 - shade
      land.put(Math.round(x + dx + bend), y, BARK, clamp(t, 0, 0.99), 0.3)
    }
  }
}

// A leafy tree: size is the reach of its crown, seed shapes it
const leafyTree = (kind, size, seed, fruit) => {
  const random = seededRandom(seed)
  const between = (a, b) => a + random() * (b - a)
  const w = Math.ceil(size * 2.3) + 8
  const h = Math.ceil(size * 2.62)
  const land = new Landscape(w, h)
  const x = Math.round(w / 2)
  const foot = h - 2
  trunk(land, x, Math.round(h - size), foot, size * 0.13)
  // boughs reaching into the crown
  ;[-1, 1].forEach((side) => {
    for (let k = 0; k < size * 0.4; k++) {
      const [bx, by] = [x + side * k * 0.9, h - size * 0.62 - k]
      for (let n = -2; n < 2; n++) {
        land.put(Math.round(bx + n), Math.round(by), BARK, 0.3 - n * 0.06)
      }
    }
  })
  const cy = h - size * 1.52
  const puffs = []
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 * 3 + between(-0.3, 0.3)
    const r = i < 9 ? 0.82 : Math.sqrt(random()) * 0.8
    puffs.push([
      x + Math.cos(a) * r * size * 0.84,
      cy + Math.sin(a) * r * size * 0.7,
      size * between(0.26, 0.4),
    ])
  }
  land.puffs(puffs, LEAVES[kind], {
    leafy: 4.2,
    rough: 0.5,
    amt: 0.46,
    light: 0.47,
    dither: 0.35,
  })
  if (fruit) {
    for (let i = 0; i < 9; i++) {
      const a = random() * Math.PI * 2
      const r = Math.sqrt(random()) * 0.72
      const fx = Math.round(x + Math.cos(a) * r * size)
      const fy = Math.round(cy + Math.sin(a) * r * size * 0.8 + 4)
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > 5) continue
          land.put(fx + dx, fy + dy, APPLES, 0.6 - (dx + dy) * 0.13)
        }
      }
      land.put(fx, fy - 3, BARK, 0.2)
    }
  }
  land.outline(DEEP)
  return land.sprite()
}

// A spruce: skirts of drooping branches, each shading the one below it
const spruce = (tall, seed) => {
  const w = Math.ceil(tall * 0.66)
  const land = new Landscape(w, tall)
  const x = Math.round(w / 2)
  trunk(land, x, tall - 24, tall - 2, tall * 0.032)
  const tiers = 6
  const crown = tall - 15
  for (let k = tiers - 1; k >= 0; k--) {
    const top = k ? crown * (0.03 + 0.135 * k) : 0
    const foot = crown * (0.3 + 0.14 * k)
    const reach = w * (0.17 + 0.064 * k)
    for (let y = Math.floor(top); y < foot + 9; y++) {
      for (let px = 0; px < w; px++) {
        const dx = px + 0.5 - x
        const u = Math.abs(dx) / reach
        // the branches' tips hang at the edge, in teeth
        const tooth =
          Math.abs((((px + k * 5 + hash(k, seed) * 9) / 7) % 1) - 0.5) * 9
        const hem = foot + tooth - 6 + u * 4 + noise(px / 4, k + seed) * 3
        if (y > hem) continue
        const v = Math.max(0, (y - top) / (foot - top))
        const half =
          reach * v ** 0.82 + (noise(y / 3, k * 7 + seed + (dx < 0)) - 0.5) * 5
        if (Math.abs(dx) > half) continue
        const needles =
          noise((dx - Math.sign(dx) * y * 0.55) / 1.6, y / 5 + k) - 0.5
        const clumps = noise(px / 7 + seed, y / 6 + k * 3) - 0.5
        let t = 0.42 - (dx / reach) * 0.22 + needles * 0.34 + clumps * 0.28
        // light on the boughs' ends, shade under the skirt above
        t += clamp(v - 0.5) * 0.44 - clamp(0.5 - v) * 0.3
        if (hem - y < 2) t -= 0.16
        land.put(px, y, LEAVES.pine, clamp(t, 0, 0.99), 0.3)
      }
    }
  }
  land.outline(DEEP)
  return land.sprite()
}

// ---- what grows and lies in the grass ----
const MEADOW = airy(PALETTE.meadow)

const blades = (land, x, foot, size, count, seed, tint = 0) => {
  const random = seededRandom(seed)
  for (let i = 0; i < count; i++) {
    const u = (i / (count - 1)) * 2 - 1 + (random() - 0.5) * 0.3
    const long = size * (1.15 - Math.abs(u) * 0.5) * (0.7 + random() * 0.4)
    const light = tint + (random() - 0.5) * 0.16
    for (let k = 0; k < long; k++) {
      const t = k / long
      const bx = x + u * size * 0.34 + u * t * t * size * 0.7
      const wide = t < 0.6 ? 2 : 1
      for (let n = 0; n < wide; n++) {
        land.put(
          Math.round(bx + n),
          Math.round(foot - k + Math.abs(u) * t * t * long * 0.3),
          MEADOW,
          clamp(0.2 + light + t * 0.66 - n * 0.14, 0, 0.99)
        )
      }
    }
  }
}
const tuft = (size, seed) => {
  const land = new Landscape(size * 3, size + 8)
  blades(land, Math.round(size * 1.5), size + 6, size, 17, seed)
  return land.sprite()
}
const flowers = (petal, seed) => {
  const random = seededRandom(seed)
  const land = new Landscape(60, 38)
  const colors = airy(PALETTE.petals[petal])
  const heart = airy(RAMPS.brass)
  blades(land, 22, 36, 15, 11, seed, -0.1)
  blades(land, 40, 34, 13, 10, seed + 1, -0.1)
  const heads = Array.from({ length: 8 }, (_, i) => [
    Math.round(8 + i * 6 + random() * 4),
    Math.round(10 + random() * 16),
  ]).sort((a, b) => a[1] - b[1])
  heads.forEach(([x, y]) => {
    for (let k = 2; k < 12 && y + k < 36; k++)
      land.put(x, y + k, MEADOW, 0.3)
      // five petals around a golden heart
    ;[
      [0, -2, 0.9],
      [-2, -1, 0.9],
      [-2, 1, 0.5],
      [2, -1, 0.5],
      [1, 2, 0.1],
      [-1, 2, 0.4],
    ].forEach(([dx, dy, t]) => {
      land.put(x + dx, y + dy, colors, t)
      land.put(x + dx + (dx < 0 ? 1 : -1), y + dy, colors, t)
    })
    land.put(x, y, heart, 0.72)
    land.put(x, y - 1, heart, 0.86)
    land.put(x - 1, y, heart, 0.6)
  })
  return land.sprite()
}
const bush = (size, seed, berries) => {
  const random = seededRandom(seed)
  const land = new Landscape(Math.round(size * 2.7), Math.round(size * 1.6))
  const [cx, foot] = [size * 1.35, Math.round(size * 1.6) - 2]
  const puffs = Array.from({ length: 13 }, (_, i) => {
    const u = ((i % 7) / 3 - 1) * 0.9
    const up = i < 7 ? 0.34 : 0.78 - Math.abs(u) * 0.3
    return [
      cx + u * size * (i < 7 ? 0.95 : 0.7) + (random() - 0.5) * 4,
      foot - size * up,
      size * (0.3 + random() * 0.12),
    ]
  })
  land.puffs(puffs, LEAVES.round, {
    leafy: 3.6,
    rough: 0.55,
    amt: 0.44,
    light: 0.48,
    floor: foot,
    dither: 0.35,
  })
  if (berries) {
    for (let i = 0; i < 12; i++) {
      const x = Math.round(cx + (random() - 0.5) * size * 1.7)
      const y = Math.round(foot - 5 - random() * size * 0.7)
      land.put(x, y, APPLES, 0.76)
      land.put(x + 1, y, APPLES, 0.5)
      land.put(x, y + 1, APPLES, 0.5)
      land.put(x + 1, y + 1, APPLES, 0.26)
    }
  }
  land.outline(DEEP)
  return land.sprite()
}
const boulder = (p, x, y, r, light = 0.54) =>
  p.form(
    WALLS.stone,
    text([
      [x - r, y],
      [x - r * 0.96, y - r * 0.44],
      [x - r * 0.52, y - r * 0.92],
      [x + r * 0.12, y - r * 1.06],
      [x + r * 0.66, y - r * 0.72],
      [x + r * 0.98, y - r * 0.26],
      [x + r, y],
    ]),
    {
      light,
      round: r * 0.5,
      amt: 0.42,
      smooth: false,
      folds: [
        [
          -0.22,
          r * 0.14,
          `${x + r * 0.1},${y - r} ${x + r * 0.26},${y - r * 0.5} ${x + r * 0.1},${y - 2}`,
        ],
        [
          0.16,
          r * 0.18,
          `${x - r * 0.5},${y - r * 0.76} ${x - r * 0.3},${y - r * 0.3}`,
        ],
      ],
    }
  )
const rock = (r, seed) => {
  const p = new BuildingPainting(r * 2 + 34, r + 22, seed)
  const [x, y] = [r + 12, r + 14]
  boulder(p, x, y, r)
  boulder(p, x + r + 3, y + 2, r * 0.42, 0.6)
  p.moss(box(0, 0, x + 6, y - r * 0.34), () => 0.66)
  p.grass(x - r - 5, x + r + 12, y + 3, 7)
  return p.sprite(x + 2)
}
const mushrooms = () => {
  const p = new BuildingPainting(54, 46, 5)
  const shroom = (x, y, tall, r, light) => {
    p.limb(RAMPS.cream, `${x},${y} ${x - 1},${y - tall}`, [3, 2.2], {
      light: 0.72,
      amt: 0.3,
    })
    p.form(
      RAMPS.red,
      `${x - r - 1},${y - tall + 2} ${x - r * 0.8},${y - tall - r * 0.7} ${x - 1},${y - tall - r * 1.15} ${x + r * 0.7},${y - tall - r * 0.7} ${x + r - 1},${y - tall + 2} ${x - 1},${y - tall + 3.4}`,
      { light, round: r * 0.7, amt: 0.4 }
    )
    ;[
      [-0.5, -0.3],
      [0.1, -0.7],
      [0.42, -0.16],
      [-0.1, -0.1],
    ].forEach(([u, v]) => {
      const at = [Math.round(x - 1 + u * r), Math.round(y - tall + v * r)]
      p.spot(RAMPS.cream, 0.92, [at, [at[0] + 1, at[1]]], true)
      p.spot(RAMPS.cream, 0.66, [[at[0], at[1] + 1]], true)
    })
  }
  shroom(38, 36, 9, 7, 0.5)
  shroom(15, 38, 7, 6, 0.54)
  shroom(26, 40, 17, 11, 0.56)
  p.grass(6, 48, 41, 6)
  return p.sprite(27)
}
const stump = () => {
  const p = new BuildingPainting(70, 52, 9)
  const [x, top, foot] = [35, 16, 42]
  const side = [
    [x - 17, top],
    [x + 17, top],
    [x + 18, foot - 9],
    [x + 27, foot],
    [x + 12, foot - 1],
    [x + 4, foot + 3],
    [x - 8, foot],
    [x - 26, foot + 2],
    [x - 18, foot - 8],
  ]
  p.fill(WALLS.timber, side, (px, py) => {
    const u = (px - x) / 20
    return 0.48 - u * 0.24 + (noise(px / 2, py / 11) - 0.5) * 0.44
  })
  p.fill(
    RAMPS.leather,
    Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2
      return [x + Math.cos(a) * 17, top + Math.sin(a) * 6.5]
    }),
    (px, py) => {
      const ring = Math.hypot((px - x + 1) / 17, (py - top) / 6.5)
      return 0.74 - ((ring * 4.4) % 1) * 0.2 - ring * 0.06
    }
  )
  p.moss(box(0, top + 2, x + 30, foot + 3), (px, py) =>
    px < x - 4 ? 0.6 : (py - top) / 40
  )
  p.grass(x - 26, x + 27, foot + 2, 6)
  p.flowers(
    [
      [x - 20, foot - 3],
      [x + 21, foot - 2],
    ],
    [RAMPS.cream, RAMPS.brass]
  )
  return p.sprite(x)
}

// ---- what the party comes for ----

// A treasure chest: oak boards under a domed lid, bound in brass
export const chestSprite = () => {
  const p = new BuildingPainting(76, 70, 4)
  const [left, right, lid, foot] = [5, 71, 30, 65]
  const mid = 38
  const dome = [
    [left, lid],
    ...curve([
      [left, lid - 8],
      [left + 4, lid - 19],
      [left + 13, lid - 25],
      [right - 13, lid - 25],
      [right - 4, lid - 19],
      [right, lid - 8],
    ]),
    [right, lid],
  ]
  const across = (x) => -Math.max(0, x - 46) * 0.008
  p.fill(WALLS.timber, box(left + 2, lid, right - 2, foot), (x, y) => {
    const plank = Math.floor((y - lid) / 9)
    const v = (y - lid) % 9
    let t = 0.44 + (hash(plank, 5) - 0.5) * 0.1 + across(x)
    t += (noise(x / 9 + plank * 7, y * 1.1) - 0.5) * 0.34
    if (v === 0) t -= 0.24
    else if (v === 1) t += 0.12
    // the lid's shade
    return t - clamp(1 - (y - lid) / 8) * 0.26
  })
  p.fill(WALLS.timber, dome, (x, y) => {
    const plank = Math.floor((lid - y) / 6)
    let t = 0.5 + (lid - y) * 0.014 + across(x)
    t += (noise(x / 9, y * 1.2 + 30) - 0.5) * 0.3
    return (lid - y) % 6 === 0 && plank ? t - 0.2 : t
  })
  // brass: the edge of the lid, the foot, and bands over all of it
  const brass = (x, y, light = 0.56) =>
    light + across(x) + (noise(x / 2, y / 2) - 0.5) * 0.14
  const rim = (y1, y2) =>
    p.fill(RAMPS.brass, box(left, y1, right, y2), (x, y) =>
      brass(x, y, y === y1 ? 0.84 : y === y2 - 1 ? 0.34 : 0.56)
    )
  rim(lid - 4, lid + 1)
  rim(foot - 5, foot)
  ;[left + 7, right - 15].forEach((x1) => {
    p.fill(RAMPS.brass, box(x1, lid - 24, x1 + 8, foot), (x, y) => {
      const edge = x === x1 ? 0.24 : x === x1 + 7 ? -0.2 : 0
      const shine = y < lid ? clamp((lid - y) / 24) * 0.14 : 0
      return brass(x, y, 0.54 + shine) + edge - (y === lid ? 0.3 : 0)
    })
    ;[lid - 15, lid - 2, lid + 8, lid + 20, foot - 3].forEach((y) =>
      p.spot(RAMPS.brass, 0.95, [[x1 + 3, y]])
    )
  })
  // the lock
  p.form(
    RAMPS.brass,
    `${mid - 8},${lid - 7} ${mid + 8},${lid - 7} ${mid + 8},${lid + 6} ${mid},${lid + 12} ${mid - 8},${lid + 6}`,
    { smooth: false, light: 0.68, round: 3, amt: 0.4, shadow: 0.34 }
  )
  p.fill(WALLS.iron, box(mid - 1, lid - 2, mid + 2, lid + 5), 0.06, 0)
  p.ball(WALLS.iron, mid + 0.5, lid - 1, 2, { light: 0.08, amt: 0.05 })
  p.grass(2, 20, foot + 2, 5)
  p.grass(54, 75, foot + 2, 5)
  return p.sprite(mid)
}

// A stairway sinking into the ground between walls of old stone
export const stairsSprite = () => {
  const p = new BuildingPainting(92, 82, 6)
  const mid = 46
  const [left, right, top, foot] = [8, 84, 10, 74]
  p.stones(
    curve(
      [
        [left, foot],
        [left - 1, top + 12],
        [left + 12, top + 1],
        [mid, top - 3],
        [right - 12, top + 1],
        [right + 1, top + 12],
        [right, foot],
      ],
      6
    ),
    { light: 0.6, row: 9, width: [11, 17] }
  )
  const hole = arch(left + 11, top + 8, right - 11, foot + 2).map(([x, y]) => [
    x,
    // a flat arch
    y < top + 35 ? top + 8 + (y - top - 8) * 0.5 : y,
  ])
  p.fill(WALLS.stone, hole, 0.02, 0.4)
  // the steps, wider and brighter toward the viewer
  const steps = 6
  let y = foot + 2
  for (let i = 0; i < steps; i++) {
    const tall = 11 - i * 1.2
    const half = 27 - i * 2.2
    const light = 0.66 - i * 0.115
    const y1 = Math.round(y - tall)
    p.fill(
      WALLS.stone,
      box(mid - half, y1, mid + half, Math.round(y)),
      (x, py) => {
        const tread = py - y1 < tall * 0.42
        const worn = clamp(1 - Math.abs(x - mid) / 12) * 0.06
        let t = tread ? light + 0.12 + worn : light - 0.2
        if (py === y1 + Math.floor(tall * 0.42)) t = light + 0.24
        return (
          t -
          ((x - mid) / half) * 0.05 +
          (noise(x / 3, py / 2 + i * 5) - 0.5) * 0.16
        )
      },
      0.1
    )
    y = y1
  }
  // the left wall's shade falls on them
  p.cast(box(left + 11, top + 20, left + 24, foot + 2), (x) =>
    Math.min(0, (x - left - 24) * 0.018)
  )
  // an arch stone with a sign cut into it
  p.form(
    WALLS.stone,
    `${mid - 8},${top - 5} ${mid + 8},${top - 5} ${mid + 6},${top + 9} ${mid - 6},${top + 9}`,
    { smooth: false, light: 0.72, round: 3, amt: 0.34 }
  )
  p.fill(
    RAMPS.crystal,
    [
      [mid, top - 3],
      [mid + 4, top + 2],
      [mid, top + 7],
      [mid - 4, top + 2],
    ],
    (x) => (x < mid ? 0.84 : 0.62),
    0.3
  )
  p.moss(box(0, top - 6, 92, foot + 2), (x, py) =>
    x < left + 11 || x > right - 12 ? 0.4 + (py - top) / 110 : 0.1
  )
  p.leaves(
    [
      [right - 6, top + 2],
      [right - 3, top + 24],
      [right - 8, top + 44],
    ],
    42,
    4
  )
  p.grass(2, left + 13, foot + 3, 8)
  p.grass(right - 13, 91, foot + 3, 8)
  return p.sprite(mid)
}

// A standing stone on a step, a rune of blue light cut into it
export const shrineSprite = () => {
  const p = new BuildingPainting(104, 138, 3)
  const mid = 52
  const foot = 128
  const slab = (half, y1, y2, light) => {
    p.stones(box(mid - half, y1 + 4, mid + half, y2), {
      light: light - 0.08,
      row: 9,
      width: [14, 20],
    })
    p.fill(
      WALLS.stone,
      box(mid - half - 1, y1, mid + half + 1, y1 + 4),
      (x, y) => (y === y1 ? light + 0.28 : light + 0.14 - (x - mid) * 0.002)
    )
  }
  slab(44, 115, foot, 0.54)
  slab(35, 103, 116, 0.58)
  const stone = [
    [mid - 25, 104],
    [mid - 27, 58],
    [mid - 22, 28],
    [mid - 9, 10],
    [mid + 4, 7],
    [mid + 18, 20],
    [mid + 25, 52],
    [mid + 25, 104],
  ]
  p.form(WALLS.stone, text(stone), {
    light: 0.5,
    round: 11,
    amt: 0.38,
    shadow: 0.3,
    folds: [
      [-0.2, 1.6, `${mid - 20},36 ${mid - 15},50 ${mid - 19},62`],
      [-0.2, 1.5, `${mid + 20},74 ${mid + 13},84 ${mid + 17},98`],
      [-0.16, 1.3, `${mid + 2},10 ${mid + 6},18 ${mid + 3},24`],
    ],
  })
  p.cast(
    stone,
    (x, y) =>
      (noise(x / 5, y / 4) - 0.5) * 0.2 + (noise(x / 1.7, y / 1.7) - 0.5) * 0.1
  )
  // the rune: a diamond with a star in it, and its light on the stone
  const at = [mid - 1, 54]
  p.cast(
    stone,
    (x, y) =>
      Math.max(0, 1 - Math.hypot(x - at[0], (y - at[1]) * 0.8) / 30) * 0.3
  )
  const diamond = (r, tall) => [
    [at[0], at[1] - tall],
    [at[0] + r, at[1]],
    [at[0], at[1] + tall],
    [at[0] - r, at[1]],
  ]
  p.fill(RAMPS.crystal, diamond(15, 25), 0.66, 0.34)
  p.fill(RAMPS.crystal, diamond(12, 20), 0.1, 0)
  p.fill(
    RAMPS.crystal,
    diamond(9.5, 16),
    (x, y) =>
      0.44 - (Math.abs(x - at[0]) / 9 + Math.abs(y - at[1]) / 16) * 0.24,
    0
  )
  p.fill(
    RAMPS.crystal,
    [
      [at[0], at[1] - 13],
      [at[0] + 2, at[1] - 2],
      [at[0] + 7, at[1]],
      [at[0] + 2, at[1] + 2],
      [at[0], at[1] + 13],
      [at[0] - 2, at[1] + 2],
      [at[0] - 7, at[1]],
      [at[0] - 2, at[1] - 2],
    ],
    0.95,
    0
  )
  ;[
    [-9, 88],
    [-3, 92],
    [3, 88],
    [9, 92],
  ].forEach(([dx, y]) => {
    p.fill(
      RAMPS.crystal,
      box(mid + dx - 1, y - 2, mid + dx + 1, y + 3),
      0.7,
      0.3
    )
  })
  p.moss(box(0, 84, 104, foot), (x, y) => (y - 84) / 60 + (x < 40 ? 0.2 : 0))
  p.leaves(
    [
      [mid + 28, 116],
      [mid + 19, 92],
      [mid + 23, 70],
      [mid + 17, 50],
    ],
    64,
    4.4
  )
  p.grass(4, 34, foot + 3, 8)
  p.grass(66, 100, foot + 3, 8)
  p.flowers(
    [
      [12, foot - 2],
      [20, foot],
      [86, foot - 1],
      [94, foot],
    ],
    [RAMPS.ice, RAMPS.cream]
  )
  return p.sprite(mid)
}

// A lantern hanging from a post, a traveler's bundle at its foot: something waits by the road (a
// wayside event, see events.js)
export const waysideSprite = () => {
  const p = new BuildingPainting(104, 142, 5)
  const GROUND = 132
  const mid = 46
  p.beam([mid, 8], [mid, GROUND], 8, { light: 0.5 })
  p.beam([mid - 8, 15], [mid + 36, 15], 6, { light: 0.56 })
  p.beam([mid + 3, 34], [mid + 19, 18], 4, { light: 0.48 })
  p.fill(WALLS.iron, box(mid - 5, 11, mid + 5, 14), 0.6)
  p.fill(WALLS.iron, box(mid - 5, 19, mid + 5, 22), 0.5)
  // the lantern on its chain
  const [lx, ly] = [mid + 30, 27]
  for (let y = 18; y < ly; y++)
    p.spot(WALLS.iron, y % 3 ? 0.66 : 0.3, [[lx, y]])
  p.form(
    WALLS.iron,
    `${lx - 9},${ly + 8} ${lx - 4},${ly} ${lx + 4},${ly} ${lx + 9},${ly + 8}`,
    { smooth: false, light: 0.56, round: 3 }
  )
  p.fill(
    WALLS.glow,
    box(lx - 7, ly + 8, lx + 7, ly + 27),
    (x, y) =>
      1 - Math.hypot((x - lx) / 11, (y - ly - 19) / 16) * 0.5 - (x > lx) * 0.04,
    0
  )
  ;[-7, 0, 6].forEach((dx) =>
    p.fill(
      WALLS.iron,
      box(lx + dx, ly + 8, lx + dx + 1, ly + 27),
      dx ? 0.34 : 0.4,
      0.05
    )
  )
  p.fill(WALLS.iron, box(lx - 9, ly + 26, lx + 9, ly + 30), (x, y) =>
    y === ly + 26 ? 0.7 : 0.4
  )
  p.cast(
    box(mid - 10, 10, lx + 12, 84),
    (x, y) => Math.max(0, 1 - Math.hypot(x - lx, y - ly - 18) / 44) * 0.24
  )
  // stones around the post, and the bundle with its rolled blanket leaning on them
  boulder(p, mid + 12, GROUND + 1, 9, 0.5)
  boulder(p, mid - 2, GROUND + 3, 6, 0.58)
  p.form(
    RAMPS.leather,
    `${mid - 35},${GROUND} ${mid - 37},${GROUND - 14} ${mid - 30},${GROUND - 25} ${mid - 17},${GROUND - 26} ${mid - 9},${GROUND - 14} ${mid - 10},${GROUND}`,
    {
      light: 0.5,
      round: 9,
      amt: 0.4,
      folds: [
        [-0.2, 1.8, `${mid - 26},${GROUND - 23} ${mid - 30},${GROUND - 4}`],
        [-0.16, 1.6, `${mid - 18},${GROUND - 22} ${mid - 15},${GROUND - 4}`],
      ],
    }
  )
  p.form(
    RAMPS.leather,
    `${mid - 34},${GROUND - 16} ${mid - 30},${GROUND - 26} ${mid - 16},${GROUND - 27} ${mid - 10},${GROUND - 15} ${mid - 22},${GROUND - 11}`,
    { light: 0.62, round: 5, amt: 0.36 }
  )
  p.fill(
    RAMPS.brass,
    box(mid - 24, GROUND - 14, mid - 19, GROUND - 9),
    (x, y) => 0.8 - (y - GROUND + 14) * 0.08
  )
  p.limb(
    RAMPS.azure,
    `${mid - 34},${GROUND - 30} ${mid - 11},${GROUND - 31}`,
    [5.5, 5.5],
    {
      light: 0.5,
      bands: [
        [0.24, 0.05, 0.34],
        [0.76, 0.05, 0.34],
      ],
    }
  )
  p.grass(mid - 42, mid - 4, GROUND + 4, 7)
  p.grass(mid - 2, mid + 26, GROUND + 5, 7)
  return p.sprite(mid)
}

// Everything by its texture key. Trees and decorations come in several variants, numbered from 0
const variants = (key, makes) =>
  Object.fromEntries(makes.map((make, i) => [`${key}-${i}`, make]))
export const MAP_PROPS = {
  ...variants('tree-round', [
    () => leafyTree('round', 54, 11),
    () => leafyTree('round', 62, 23, true),
    () => leafyTree('round', 48, 37),
  ]),
  ...variants('tree-dark', [
    () => leafyTree('dark', 58, 5),
    () => leafyTree('dark', 50, 17),
    () => leafyTree('dark', 64, 29),
  ]),
  ...variants('tree-pine', [
    () => spruce(158, 3),
    () => spruce(138, 8),
    () => spruce(178, 13),
  ]),
  ...variants('deco-tuft', [() => tuft(17, 2), () => tuft(13, 5)]),
  ...variants('deco-flowers', [
    () => flowers(0, 3),
    () => flowers(1, 8),
    () => flowers(2, 12),
    () => flowers(3, 21),
  ]),
  ...variants('deco-bush', [
    () => bush(25, 4),
    () => bush(30, 9, true),
    () => bush(20, 15),
  ]),
  ...variants('deco-rock', [() => rock(18, 2), () => rock(12, 6)]),
  ...variants('deco-mushrooms', [mushrooms]),
  ...variants('deco-stump', [stump]),
  chest: chestSprite,
  stairs: stairsSprite,
  shrine: shrineSprite,
  wayside: waysideSprite,
}
// for looking at all of them at once
export const mapSheet = () => {
  const sprites = Object.values(MAP_PROPS).map((make) => make())
  const places = []
  let [x, y, row] = [4, 4, 0]
  sprites.forEach((sprite) => {
    if (x + sprite.w > 950) {
      x = 4
      y += row + 6
      row = 0
    }
    places.push([x, y])
    x += sprite.w + 8
    row = Math.max(row, sprite.h)
  })
  return {
    w: 960,
    h: y + row,
    draw: (ctx, size) =>
      sprites.forEach((sprite, i) => {
        ctx.save()
        ctx.translate(places[i][0] * size, places[i][1] * size)
        sprite.draw(ctx, size)
        ctx.restore()
      }),
  }
}
