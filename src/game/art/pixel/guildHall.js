import { RAMPS } from './tones'
import { BuildingPainting, WALLS, Shape } from './building'

const { box, arch, curve } = Shape
const GROUND = 222

// a five pointed star around a place
const star = (x, y, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const reach = i % 2 ? r * 0.45 : r
    return [x + Math.cos(a) * reach, y + Math.sin(a) * reach]
  })
const text = (shape) => shape.map((point) => point.join()).join(' ')

// The guild hall: stone below and timber framing above, a tall gable over the doors with the guild's
// star, a round tower at its corner, and lamplight in every window
export const guildHallSprite = () => {
  const p = new BuildingPainting(262, 232, 11)

  // a window with a round top, set deep in a frame of stone
  const stoneWindow = (x1, y1, x2, y2) => {
    p.stones(arch(x1 - 4, y1 - 4, x2 + 4, y2 + 1), {
      light: 0.68,
      row: 6,
      width: [5, 7],
    })
    p.fill(WALLS.timber, arch(x1 - 1, y1 - 1, x2 + 1, y2), 0.16, 0.3)
    p.glass(arch(x1, y1, x2, y2))
    p.cast(box(x1, y1, x2, y1 + 3), -0.2)
    p.cast(box(x1, y1, x1 + 2, y2), -0.14)
    // the sill, and its shadow on the wall
    p.cast(box(x1 - 4, y2 + 4, x2 + 7, y2 + 7), -0.18)
    p.fill(WALLS.stone, box(x1 - 6, y2, x2 + 6, y2 + 4), (x, y) =>
      y === y2 ? 0.86 : y === y2 + 3 ? 0.34 : 0.62
    )
  }
  // a timber window with shutters and a box of flowers
  const timberWindow = (x1, y1, x2, y2, shutters = true) => {
    if (shutters) {
      ;[
        [x1 - 11, x1 - 2],
        [x2 + 2, x2 + 11],
      ].forEach(([a, b], i) => {
        p.boards(box(a, y1 - 1, b, y2 + 1), {
          colors: RAMPS.azure,
          light: i ? 0.4 : 0.5,
          wide: 3,
        })
        ;[y1 + 2, y2 - 4].forEach((y) =>
          p.fill(RAMPS.azure, box(a, y, b, y + 2), i ? 0.56 : 0.66, 0.25)
        )
      })
    }
    p.fill(WALLS.timber, box(x1 - 3, y1 - 3, x2 + 3, y2 + 2), (x, y) =>
      x < x1 - 1 || y < y1 - 1 ? 0.62 : 0.4
    )
    p.glass(box(x1, y1, x2, y2), { diamond: false, lattice: 5 })
    p.cast(box(x1, y1, x2, y1 + 2), -0.2)
    p.beam([(x1 + x2) / 2, y1], [(x1 + x2) / 2, y2], 2, { light: 0.34 })
    p.cast(box(x1 - 6, y2 + 7, x2 + 9, y2 + 10), -0.2)
    p.boards(box(x1 - 6, y2 + 2, x2 + 6, y2 + 7), { wide: 4, light: 0.46 })
    const middle = (x1 + x2) / 2
    p.leaves(
      [
        [x1 - 5, y2 + 2],
        [middle, y2 + 1],
        [x2 + 4, y2 + 2],
      ],
      34,
      2.6,
      { light: 0.56 }
    )
    p.flowers(
      [-8, -5, -2, 1, 4, 7].map((dx, i) => [
        Math.round(middle + dx),
        y2 - 1 + ((i * 2) % 4),
      ]),
      [RAMPS.red, RAMPS.cream, RAMPS.plum]
    )
  }
  const lantern = (x, y) => {
    p.beam([x - 4, y - 6], [x + 1, y - 6], 1.6, { colors: WALLS.iron })
    p.fill(WALLS.iron, box(x - 3, y - 4, x + 4, y - 2), 0.5)
    p.fill(
      WALLS.glow,
      box(x - 2, y - 2, x + 3, y + 5),
      (px, py) => 0.92 - Math.abs(px - x) * 0.12 - Math.abs(py - y - 1) * 0.08
    )
    p.fill(WALLS.iron, box(x - 3, y + 5, x + 4, y + 7), 0.36)
    // its light on the wall around it
    p.cast(
      box(x - 14, y - 14, x + 15, y + 17),
      (px, py) => Math.max(0, 1 - Math.hypot(px - x, py - y) / 14) * 0.16
    )
  }

  // ---- the long roof and its chimney ----
  p.stones(box(48, 26, 64, 70), { light: 0.5, row: 6, width: [6, 10] })
  p.cast(box(58, 26, 64, 70), -0.14)
  p.fill(WALLS.stone, box(45, 22, 67, 28), (x, y) =>
    y < 24 ? 0.82 : y > 26 ? 0.34 : 0.6
  )
  p.fill(RAMPS.grey, box(51, 18, 61, 22), (x) => (x < 54 ? 0.5 : 0.24))
  const roof = [
    ...curve([
      [18, 114],
      [34, 96],
      [48, 72],
      [58, 46],
    ]),
    [200, 46],
    [214, 114],
  ]
  p.slates(roof, (x, y) => 0.64 - x * 0.0009 - (y - 46) * 0.0016)
  // ridge tiles
  for (let x = 56; x < 200; x += 7) {
    p.form(WALLS.slate, text(box(x, 42, x + 7, 48)), {
      smooth: false,
      light: 0.5 + ((x * 3) % 5) * 0.03,
      round: 3,
      amt: 0.3,
    })
  }
  // moss where the roof meets the eaves and the tower
  p.moss(roof, (x, y) => (y - 88) / 34 + (x > 176 ? (x - 176) / 40 : 0))
  p.fill(WALLS.timber, box(18, 113, 214, 117), (x, y) =>
    y === 113 ? 0.56 : 0.28
  )

  // ---- the upper floor: plaster between timbers ----
  p.plaster(box(28, 117, 206, 154), (x, y) => 0.7 - (y - 117) * 0.002)
  const posts = [30, 72, 160, 204]
  p.beam([28, 134], [206, 134], 4, { light: 0.4 })
  posts.forEach((x) => p.beam([x, 117], [x, 154], 5))
  p.beam([34, 152], [44, 137], 4, { light: 0.4 })
  p.beam([70, 152], [60, 137], 4, { light: 0.34 })
  p.beam([163, 152], [170, 137], 4, { light: 0.38 })
  // the eaves' shadow
  p.cast(box(28, 117, 206, 125), (x, y) => -0.34 + (y - 117) * 0.035)
  timberWindow(44, 125, 58, 142, false)
  timberWindow(172, 125, 184, 142, false)

  // ---- the ground floor ----
  p.stones(box(33, 158, 204, GROUND), { light: 0.54 })
  // heavier stones at the foot and the corner
  p.stones(box(30, 210, 204, GROUND), { light: 0.44, row: 6, width: [12, 20] })
  p.fill(WALLS.stone, box(29, 208, 204, 211), (x, y) => (y < 210 ? 0.8 : 0.4))
  for (let y = 160, i = 0; y < 206; y += 8, i++) {
    p.stones(box(31, y, i % 2 ? 41 : 45, y + 8), {
      light: 0.68,
      row: 8,
      width: [20, 21],
    })
  }
  // the beam the upper floor rests on, with the ends of its joists
  p.cast(box(33, 158, 204, 168), (x, y) => -0.3 + (y - 158) * 0.028)
  p.beam([26, 155], [206, 155], 6, { light: 0.46 })
  for (let x = 36; x < 200; x += 12) {
    p.fill(WALLS.timber, box(x, 158, x + 5, 162), (px, py) =>
      py === 158 ? 0.2 : px === x ? 0.62 : 0.46
    )
  }
  stoneWindow(51, 176, 64, 200)
  stoneWindow(167, 176, 179, 200)

  // ---- the gable over the doors, standing out from the wall ----
  const [left, right] = [86, 152]
  const mid = (left + right) / 2
  // its shadow falls to the right
  p.cast(
    [
      [right, 104],
      [right + 9, 112],
      [right + 9, GROUND],
      [right, GROUND],
    ],
    (x) => -0.3 + (x - right) * 0.02
  )
  p.cast(
    [
      [mid, 20],
      [right + 22, 108],
      [right + 2, 108],
    ],
    -0.22
  )
  p.plaster(
    [
      [left, 154],
      [left, 92],
      [mid, 36],
      [right, 92],
      [right, 154],
    ],
    (x, y) => 0.78 - (x - left) * 0.0016 - Math.max(0, y - 110) * 0.001
  )
  p.stones(box(left - 1, 154, right + 1, GROUND), { light: 0.6 })
  p.stones(box(left - 4, 210, right + 4, GROUND), {
    light: 0.5,
    row: 6,
    width: [12, 18],
  })
  for (let y = 158, i = 0; y < 208; y += 8, i++) {
    const wide = i % 2 ? 9 : 13
    const stone = { row: 8, width: [20, 21] }
    p.stones(box(left - 3, y, left - 3 + wide, y + 8), {
      ...stone,
      light: 0.74,
    })
    p.stones(box(right + 3 - wide, y, right + 3, y + 8), {
      ...stone,
      light: 0.6,
    })
  }
  // the frame of the gable
  p.beam([left + 2, 88], [left + 2, 154], 5, { light: 0.5 })
  p.beam([right - 2, 88], [right - 2, 154], 5, { light: 0.4 })
  p.beam([left, 104], [right, 104], 5, { light: 0.46 })
  p.beam([left + 6, 102], [mid - 16, 80], 4)
  p.beam([right - 6, 102], [mid + 16, 80], 4, { light: 0.38 })
  p.beam([left + 4, 150], [left + 13, 108], 4)
  p.beam([right - 4, 150], [right - 13, 108], 4, { light: 0.38 })
  // three tall windows side by side
  ;[mid - 16, mid - 5, mid + 6].forEach((x) => {
    p.fill(WALLS.timber, arch(x - 2, 110, x + 12, 142), (px) =>
      px < x ? 0.6 : 0.36
    )
    p.glass(arch(x, 112, x + 10, 140), { light: 0.8 })
    p.cast(box(x, 112, x + 10, 116), -0.16)
  })
  p.cast(box(left + 12, 144, right - 8, 148), -0.16)
  p.beam([mid - 21, 142], [mid + 21, 142], 4, { light: 0.54 })
  p.beam([left - 4, 155], [right + 4, 155], 6, { light: 0.52 })
  p.cast(box(left, 158, right, 166), (x, y) => -0.26 + (y - 158) * 0.03)

  // the guild's star on a round shield
  p.limb(RAMPS.brass, `${mid},76 ${mid}.1,76`, [13, 13], {
    light: 0.5,
    amt: 0.34,
  })
  p.limb(RAMPS.azure, `${mid},76 ${mid}.1,76`, [10, 10], {
    light: 0.42,
    amt: 0.24,
  })
  p.form(RAMPS.brass, text(star(mid, 77, 8.5)), {
    smooth: false,
    light: 0.72,
    round: 3,
    amt: 0.3,
  })

  // the gable's own roof: slates seen from the side, and a carved board along each slope
  ;[1, -1].forEach((side) => {
    const at = (x, y) => [mid + (side === 1 ? x : -x), y]
    const slope = [
      at(0, 18),
      ...curve([at(0, 18), at(22, 52), at(39, 84), at(51, 106)]),
      at(42, 110),
      ...curve([at(42, 110), at(30, 88), at(14, 58), at(0, 36)]),
    ]
    p.cast(
      [at(0, 36), at(0, 46), at(33, 102), at(36, 94)],
      side === 1 ? -0.24 : -0.34
    )
    p.slates(slope, () => (side === 1 ? 0.5 : 0.72), { row: 5, wide: 7 })
    const light = side === 1 ? 0.4 : 0.54
    p.beam(at(0, 35), at(16, 62), 4, { light })
    p.beam(at(16, 62), at(41, 109), 4, { light })
  })
  p.form(RAMPS.brass, `${mid - 3},22 ${mid},8 ${mid + 3},22 ${mid},26`, {
    smooth: false,
    light: 0.6,
    round: 2,
  })
  p.limb(RAMPS.brass, `${mid},12 ${mid}.1,12`, [2.6, 2.6], { light: 0.66 })

  // ---- the doors ----
  p.stones(arch(mid - 20, 168, mid + 20, 216), {
    light: 0.72,
    row: 7,
    width: [6, 9],
  })
  p.fill(WALLS.timber, arch(mid - 15, 173, mid + 15, 216), 0.06, 0.34)
  p.boards(
    arch(mid - 13, 176, mid - 0.5, 216).map(([x, y]) => [x, y]),
    {
      light: 0.5,
      wide: 4,
    }
  )
  p.boards(arch(mid - 13, 176, mid + 13, 216), { light: 0.48, wide: 4 })
  p.cast(arch(mid - 13, 176, mid + 13, 216), (x, y) =>
    y < 184 ? -0.2 + (y - 176) * 0.02 : 0
  )
  p.cast(box(mid - 1, 174, mid + 1, 216), -0.34)
  ;[190, 206].forEach((y) => {
    p.fill(WALLS.iron, box(mid - 13, y, mid - 3, y + 2), 0.5)
    p.fill(WALLS.iron, box(mid + 3, y, mid + 13, y + 2), 0.42)
  })
  ;[mid - 4, mid + 4].forEach((x) =>
    p.limb(RAMPS.brass, `${x},199 ${x}.1,199`, [1.9, 1.9], { light: 0.66 })
  )
  // the steps
  ;[
    [18, 214, 218],
    [23, 218, 222],
    [28, 222, 227],
  ].forEach(([wide, y1, y2]) =>
    p.fill(
      WALLS.stone,
      box(mid - wide, y1, mid + wide, y2),
      (x, y) =>
        (y <= y1 + 1 ? 0.84 : 0.5) +
        ((x * 31 + y1) % 13 === 0 ? -0.2 : 0) -
        (x > mid + wide - 3 ? 0.14 : 0)
    )
  )
  // banners beside the doors
  ;[left + 9, right - 9].forEach((x, i) => {
    p.cast(box(x - 3, 164, x + 9, 200), -0.2)
    p.form(
      RAMPS.red,
      `${x - 5},163 ${x + 5},163 ${x + 5},196 ${x},191 ${x - 5},196`,
      {
        smooth: false,
        light: i ? 0.5 : 0.58,
        round: 2,
        amt: 0.16,
        folds: [
          [0.2, 1.6, `${x - 2},165 ${x - 2},190`],
          [-0.2, 1.5, `${x + 2},165 ${x + 2},191`],
        ],
      }
    )
    p.line(RAMPS.brass, 0.66, `${x - 5},196 ${x},191 ${x + 5},196`)
    p.form(RAMPS.brass, text(star(x, 177, 4)), {
      smooth: false,
      light: 0.72,
      round: 1,
    })
    p.beam([x - 7, 162], [x + 7, 162], 2.4, { colors: RAMPS.brass, light: 0.6 })
  })

  // ---- the tower at the corner ----
  const [t1, t2] = [194, 236]
  const round = (x) => {
    const u = (x - t1) / (t2 - t1)
    return 0.16 - Math.abs(u - 0.3) ** 1.5 * 0.72
  }
  p.cast(box(t1 - 6, 117, t1, GROUND), (x) => -0.04 * (x - t1 + 6))
  p.stones(box(t1, 66, t2, GROUND), { light: 0.52, width: [7, 12] })
  p.cast(box(t1, 66, t2, GROUND), round)
  p.stones(box(t1 - 3, 208, t2 + 3, GROUND), { light: 0.5, width: [9, 14] })
  p.cast(box(t1 - 3, 208, t2 + 3, GROUND), (x) => round(x) - 0.06)
  ;[104, 156].forEach((y) => {
    p.cast(box(t1, y + 5, t2, y + 9), -0.16)
    p.fill(
      WALLS.stone,
      box(t1 - 2, y, t2 + 2, y + 5),
      (x, py) => (py === y ? 0.84 : py === y + 4 ? 0.3 : 0.6) + round(x)
    )
  })
  p.cast(box(t1, 66, t2, 80), (x, y) => -0.36 + (y - 66) * 0.026)
  stoneWindow(209, 82, 219, 99)
  stoneWindow(209, 122, 219, 144)
  stoneWindow(210, 178, 218, 200)
  const cone = [
    [215, 8],
    ...curve([
      [215, 8],
      [224, 30],
      [234, 52],
      [245, 68],
    ]),
    [230, 73],
    [215, 74],
    [200, 73],
    ...curve([
      [185, 68],
      [196, 52],
      [206, 30],
      [215, 8],
    ]),
  ]
  p.slates(
    cone,
    (x, y) => {
      const u = (x - 215) / (4 + (y - 8) * 0.44)
      return 0.66 - Math.abs(u + 0.4) * 0.36
    },
    { row: 6, wide: 7 }
  )
  p.limb(RAMPS.brass, '215,10 215,3', [1.6, 0.9], { light: 0.62 })
  // the pennant, flying to the right
  p.form(RAMPS.red, '216,1 226,2 236,0 232,5 237,9 226,8 216,9', {
    smooth: false,
    light: 0.56,
    round: 2,
    amt: 0.2,
    folds: [
      [0.2, 1.6, '220,3 222,8'],
      [-0.2, 1.6, '227,3 228,8'],
    ],
  })

  lantern(left - 10, 182)
  lantern(right + 8, 182)

  // ---- ivy, and what stands about ----
  p.leaves(
    [
      [34, 220],
      [37, 196],
      [34, 172],
      [40, 150],
      [36, 132],
    ],
    190,
    6
  )
  p.leaves(
    [
      [36, 156],
      [54, 158],
      [66, 155],
    ],
    60,
    3.5
  )
  p.leaves(
    [
      [231, 220],
      [234, 190],
      [230, 160],
      [234, 132],
      [228, 112],
    ],
    170,
    5,
    { light: 0.38 }
  )
  // a barrel and a crate by the tower
  const barrel = (x, y) => {
    p.cast(box(x - 8, y - 6, x + 12, y + 1), -0.2)
    p.boards(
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
    p.cast(box(x + 3, y - 18, x + 9, y + 1), -0.14)
    ;[y - 15, y - 5].forEach((band) =>
      p.fill(WALLS.iron, box(x - 8, band, x + 8, band + 2), (px) =>
        px < x - 2 ? 0.66 : 0.42
      )
    )
    p.limb(WALLS.timber, `${x - 4},${y - 18} ${x + 4},${y - 18}`, [1.8, 1.8], {
      light: 0.62,
    })
  }
  barrel(184, 226)
  p.boards(box(64, 208, 82, 226), { light: 0.5, wide: 6 })
  p.beam([65, 225], [81, 209], 3, { light: 0.56 })
  p.beam([63, 209], [83, 209], 3, { light: 0.62 })
  p.beam([63, 225], [83, 225], 3, { light: 0.44 })
  p.beam([65, 208], [65, 226], 3, { light: 0.6 })
  p.beam([81, 208], [81, 226], 3, { light: 0.4 })

  // grass at the foot of the walls
  p.grass(26, 66, 225, 6)
  p.grass(58, 92, 227, 4)
  p.grass(146, 200, 227, 5)
  p.grass(190, 242, 225, 6)
  p.flowers(
    [
      [32, 220],
      [40, 222],
      [47, 219],
      [200, 221],
      [209, 219],
      [226, 221],
    ],
    [RAMPS.cream, RAMPS.red, RAMPS.azure]
  )
  return p.sprite(119)
}
