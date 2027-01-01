import { RAMPS } from './tones'
import { BuildingPainting, WALLS, Shape, hash, text } from './building'

const { box, arch, curve } = Shape

// The town's other buildings, painted like the guild hall (guildHall.js) and lit the same way

// ---- what the market sells ----

const potion = (p, x, y, colors) => {
  p.fill(RAMPS.leather, box(x - 1, y - 13, x + 1, y - 10), 0.62)
  p.fill(RAMPS.white, box(x - 2, y - 10, x + 2, y - 7), 0.7)
  p.ball(colors, x, y - 4, 4, { light: 0.5, amt: 0.3 })
  p.spot(RAMPS.white, 0.95, [
    [x - 2, y - 6],
    [x - 2, y - 5],
  ])
}
// a slim bottle with a label and a cork
const bottle = (p, x, y, colors) => {
  p.fill(RAMPS.leather, box(x - 1, y - 14, x + 1, y - 12), 0.66)
  p.fill(colors, box(x - 1, y - 12, x + 1, y - 8), 0.5)
  p.fill(
    colors,
    box(x - 3, y - 9, x + 3, y),
    (px) => 0.66 - (px - x + 3) * 0.07
  )
  p.fill(RAMPS.cream, box(x - 3, y - 6, x + 3, y - 2), 0.74, 0.1)
  p.spot(RAMPS.white, 0.95, [[x - 2, y - 8]])
}
// a clay jar, its lid of cloth tied down
const jar = (p, x, y, colors) => {
  p.ball(RAMPS.leather, x, y - 4, 4.4, { light: 0.6 })
  p.fill(colors, box(x - 4, y - 11, x + 4, y - 8), (px) =>
    px < x ? 0.72 : 0.54
  )
  p.fill(RAMPS.cream, box(x - 3, y - 8, x + 3, y - 7), 0.7)
}
// fruit heaped in rows, each [x, y] the middle of one
const heap = (p, colors, x1, x2, y, rows = 2) => {
  for (let row = rows - 1; row >= 0; row--) {
    for (let x = x1 + 3 + row * 3; x <= x2 - 2 - row * 3; x += 6) {
      p.ball(colors, x, y - 3 - row * 4, 3, {
        light: 0.56 + (hash(x, row) - 0.5) * 0.16,
      })
    }
  }
}
const basket = (p, x1, x2, y, colors) => {
  heap(p, colors, x1, x2, y - 7, 2)
  p.boards(
    [
      [x1, y - 8],
      [x2, y - 8],
      [x2 - 2, y],
      [x1 + 2, y],
    ],
    { light: 0.6, wide: 2, colors: RAMPS.wood }
  )
  p.beam([x1 - 1, y - 7], [x2 + 1, y - 7], 2.4, {
    colors: RAMPS.wood,
    light: 0.7,
  })
}
const loaf = (p, x, y) => {
  p.limb(
    RAMPS.leather,
    `${x - 4},${y - 3} ${x},${y - 4} ${x + 4},${y - 3}`,
    [2.4, 3.4, 2.4],
    { light: 0.62, amt: 0.5 }
  )
  ;[-3, 1, 5].forEach((dx) =>
    p.spot(RAMPS.cream, 0.82, [
      [x + dx, y - 6],
      [x + dx - 1, y - 5],
    ])
  )
}
const sack = (p, x, y, size) => {
  p.form(
    RAMPS.cream,
    `${x - size},${y} ${x - size * 1.05},${y - size} ${x - size * 0.4},${y - size * 1.7} ${x + size * 0.4},${y - size * 1.7} ${x + size * 1.05},${y - size} ${x + size},${y}`,
    {
      light: 0.5,
      round: 6,
      amt: 0.26,
      folds: [
        [-0.16, 2, `${x},${y - size * 1.5} ${x - 2},${y - 3}`],
        [0.12, 2, `${x - 4},${y - size * 1.3} ${x - 6},${y - 4}`],
      ],
    }
  )
  p.fill(
    RAMPS.leather,
    box(x - size * 0.42, y - size * 1.72, x + size * 0.42, y - size * 1.5),
    0.5
  )
  p.form(
    RAMPS.cream,
    `${x - size * 0.5},${y - size * 2.1} ${x},${y - size * 1.9} ${x + size * 0.5},${y - size * 2.1} ${x + size * 0.3},${y - size * 1.7} ${x - size * 0.3},${y - size * 1.7}`,
    { light: 0.62, round: 2 }
  )
}

// The market: a stall of timber under red tiles, its striped awning out over a counter full of goods
export const marketSprite = () => {
  const p = new BuildingPainting(214, 168, 5)
  const GROUND = 158
  const mid = 106

  // ---- the shelves at the back, in the shade ----
  p.boards(box(28, 58, 184, 136), { light: 0.3, wide: 8 })
  const shelf = 101
  p.cast(box(32, shelf + 3, 180, shelf + 7), -0.14)
  p.beam([32, shelf + 1], [180, shelf + 1], 3, { light: 0.5 })
  ;[
    [41, potion, RAMPS.scarlet],
    [51, potion, RAMPS.scarlet],
    [61, bottle, RAMPS.slime],
    [70, bottle, RAMPS.violet],
    [82, jar, RAMPS.red],
    [94, jar, RAMPS.azure],
    [105, potion, RAMPS.ice],
    [115, bottle, RAMPS.brass],
    [124, bottle, RAMPS.scarlet],
    [135, potion, RAMPS.plum],
    [145, potion, RAMPS.slime],
    [157, jar, RAMPS.cream],
    [168, bottle, RAMPS.ice],
  ].forEach(([x, draw, colors]) => draw(p, x, shelf, colors))
  p.cast(box(28, 58, 184, 136), (x, y) => -0.2 + Math.max(0, y - 84) * 0.004)

  // ---- the roof ----
  const roof = [
    ...curve([
      [10, 50],
      [22, 38],
      [32, 12],
    ]),
    [180, 12],
    ...curve([
      [180, 12],
      [190, 38],
      [202, 50],
    ]),
  ]
  p.slates(roof, (x, y) => 0.66 - x * 0.0012 - (y - 12) * 0.002, {
    row: 6,
    wide: 7,
    colors: WALLS.tile,
  })
  p.moss(roof, (x, y) => (y - 40) / 16 - (x - 20) / 50)
  for (let x = 30; x < 182; x += 8) {
    p.form(WALLS.tile, text(box(x, 8, x + 8, 14)), {
      smooth: false,
      light: 0.56 + ((x * 3) % 5) * 0.03,
      round: 3,
      amt: 0.3,
    })
  }
  p.fill(WALLS.timber, box(10, 49, 202, 54), (x, y) =>
    y === 49 ? 0.58 : 0.34 + (hash(Math.floor(x / 9)) - 0.5) * 0.1
  )

  // ---- the awning ----
  const stripes = 14
  const [a1, a2, b1, b2] = [22, 190, 8, 204]
  for (let i = 0; i < stripes; i++) {
    const at = (x1, x2, k) => x1 + ((x2 - x1) * k) / stripes
    const [l, r] = [at(b1, b2, i), at(b1, b2, i + 1)]
    const drop = Array.from({ length: 7 }, (_, k) => {
      const a = (Math.PI * k) / 6
      return [(l + r) / 2 + (Math.cos(a) * (r - l)) / 2, 76 + Math.sin(a) * 6.5]
    })
    p.fill(
      i % 2 ? RAMPS.cream : RAMPS.red,
      [[at(a1, a2, i), 54], [at(a1, a2, i + 1), 54], ...drop],
      // the cloth hangs in a soft curve, its edge turned down into the shade
      (x, y) =>
        (i % 2 ? 0.8 : 0.62) -
        (y < 58 ? (58 - y) * 0.06 : 0) -
        (y > 75 ? 0.16 : 0) +
        (y > 66 && y < 75 ? 0.06 : 0) -
        x * 0.0006
    )
  }

  // ---- posts ----
  ;[30, 182].forEach((x, i) => {
    p.cast(box(x + 3, 80, x + 8, 136), -0.16)
    p.beam([x, 82], [x, GROUND], 7, { light: i ? 0.4 : 0.5 })
    p.beam([x - 5, GROUND - 2], [x + 5, GROUND - 2], 5, {
      colors: WALLS.stone,
      light: 0.5,
    })
    p.cast(box(x - 5, 82, x + 5, 90), (px, y) => -0.34 + (y - 82) * 0.04)
  })

  // ---- the counter and what lies on it ----
  p.boards(box(32, 130, 180, GROUND), { light: 0.44, wide: 7 })
  p.beam([32, GROUND - 3], [180, GROUND - 3], 5, { light: 0.36 })
  ;[38, 84, 129, 174].forEach((x) => p.beam([x, 130], [x, GROUND], 4))
  p.cast(box(36, 130, 176, 140), (x, y) => -0.34 + (y - 130) * 0.034)
  p.fill(
    WALLS.timber,
    box(26, 124, 186, 131),
    (x, y) =>
      (y < 127 ? 0.84 : y < 128 ? 0.66 : 0.46) +
      (hash(Math.floor(x / 23), y > 126 ? 1 : 0) - 0.5) * 0.12
  )
  // a cloth over the middle of it, with the trader's coin
  p.form(RAMPS.azure, `90,124 122,124 122,148 ${mid},154 90,148`, {
    smooth: false,
    light: 0.5,
    round: 2,
    amt: 0.2,
    folds: [
      [0.16, 2.6, '97,126 97,148'],
      [-0.16, 2.4, '103,126 103,151'],
      [-0.16, 2.4, '116,126 116,149'],
    ],
  })
  p.line(RAMPS.brass, 0.66, `90,148 ${mid},154 122,148`)
  p.ball(RAMPS.brass, mid, 138, 6, { light: 0.58, amt: 0.3 })
  p.ball(RAMPS.brass, mid, 138, 3.6, { light: 0.72, amt: 0.2 })
  basket(p, 40, 60, 125, RAMPS.scarlet)
  basket(p, 64, 82, 125, RAMPS.brass)
  potion(p, 92, 126, RAMPS.scarlet)
  potion(p, 102, 127, RAMPS.azure)
  potion(p, 112, 126, RAMPS.slime)
  loaf(p, 137, 121)
  loaf(p, 130, 126)
  loaf(p, 144, 126)
  // a wheel of cheese with a piece cut out
  p.fill(
    RAMPS.brass,
    curve([
      [155, 125],
      [154, 117],
      [164, 113],
      [174, 117],
      [173, 125],
    ]),
    (x, y) => (y < 118 ? 0.84 : 0.62) - (x - 154) * 0.01
  )
  p.spot(RAMPS.brass, 0.36, [
    [160, 120],
    [161, 120],
    [167, 122],
    [164, 123],
  ])

  // ---- in front ----
  p.crate(6, 138, 32, 162)
  heap(p, RAMPS.green, 7, 31, 139, 2)
  sack(p, 150, 163, 10)
  sack(p, 168, 165, 9)
  p.barrel(194, 164)
  heap(p, RAMPS.scarlet, 186, 203, 149, 2)
  p.grass(2, 40, 163, 4)
  p.grass(140, 210, 165, 4)
  return p.sprite(mid)
}

// The armory: a stone smithy under dark shingles, with the forge burning beside it under its chimney
export const armorySprite = () => {
  const p = new BuildingPainting(238, 192, 9)
  const GROUND = 182

  // ---- the forge: an open lean-to around the foot of the great chimney ----
  p.stones(box(132, 92, 217, GROUND - 4), { light: 0.34 })
  p.cast(box(132, 92, 217, GROUND - 4), (x, y) =>
    y < 130 ? -0.24 + (y - 104) * 0.006 : -0.06
  )
  p.stones(box(146, 18, 180, GROUND), { light: 0.56, width: [8, 13] })
  p.cast(box(146, 18, 180, GROUND), (x) => 0.06 - (x - 146) * 0.007)
  p.stones(box(140, 120, 186, GROUND), { light: 0.58, width: [8, 13] })
  p.fill(WALLS.stone, box(141, 12, 185, 20), (x, y) =>
    y < 14 ? 0.86 : y > 17 ? 0.3 : 0.62
  )
  p.fill(WALLS.shingle, box(152, 7, 174, 12), (x, y) => (y < 9 ? 0.34 : 0.14))
  p.fill(WALLS.stone, box(144, 60, 182, 64), (x, y) =>
    y === 60 ? 0.84 : y === 63 ? 0.32 : 0.6
  )
  // soot above the fire, and the fire itself in its arch
  p.cast(arch(144, 108, 182, 150), (x, y) => -0.24 + (y - 118) * 0.004)
  p.stones(arch(145, 128, 181, 172), { light: 0.7, row: 7, width: [6, 9] })
  const mouth = arch(150, 133, 176, 168)
  p.fill(
    WALLS.glow,
    mouth,
    (x, y) => {
      const away = Math.hypot((x - 163) / 15, (y - 163) / 30)
      return 0.98 - away * 0.95
    },
    0.1
  )
  // flames over the coals
  ;[
    [155, 149, -0.1],
    [160, 140, 0],
    [166, 143, 0],
    [171, 150, -0.1],
  ].forEach(([x, top, dark]) =>
    p.lock(
      RAMPS.fire,
      `${x},167 ${x - 2},${(167 + top) / 2} ${x + 1},${top}`,
      4,
      {
        light: 0.72 + dark,
        shadow: 0.02,
      }
    )
  )
  for (let x = 151; x < 175; x += 4) {
    p.ball(hash(x) > 0.45 ? RAMPS.fire : WALLS.iron, x, 166, 2.4, {
      light: hash(x) > 0.45 ? 0.66 : 0.3,
    })
  }
  p.fill(WALLS.stone, box(143, 168, 183, 174), (x, y) =>
    y < 170 ? 0.86 : 0.48
  )
  // the fire's light on the stones around it
  p.cast(
    box(132, 110, 210, GROUND),
    (x, y) => Math.max(0, 1 - Math.hypot(x - 163, y - 158) / 42) * 0.14
  )
  // the roof over it, and its post
  p.cast(box(132, 104, 210, 118), (x, y) => -0.3 + (y - 104) * 0.02)
  const shed = [
    [130, 78],
    [204, 84],
    [224, 106],
    [130, 106],
  ]
  p.slates(shed, (x, y) => 0.6 - (x - 130) * 0.0016 - (y - 80) * 0.003, {
    row: 5,
    wide: 7,
    colors: WALLS.shingle,
  })
  p.beam([130, 107], [225, 107], 4, { light: 0.46 })
  // the chimney rises through that roof
  p.stones(box(146, 62, 180, 90), { light: 0.56, width: [8, 13] })
  p.cast(box(146, 62, 180, 90), (x) => 0.06 - (x - 146) * 0.007)
  p.cast(
    [
      [180, 84],
      [192, 92],
      [192, 105],
      [180, 105],
    ],
    -0.22
  )
  p.fill(WALLS.iron, box(144, 88, 182, 91), (x, y) => (y < 89 ? 0.6 : 0.3))
  p.beam([216, 109], [216, GROUND], 6, { light: 0.42 })
  p.beam([215, 124], [203, 110], 4, { light: 0.4 })

  // ---- the house ----
  p.stones(box(14, 88, 134, GROUND), { light: 0.55 })
  p.stones(box(11, 168, 137, GROUND), {
    light: 0.46,
    row: 7,
    width: [12, 19],
  })
  p.fill(WALLS.stone, box(10, 166, 138, 169), (x, y) => (y < 168 ? 0.8 : 0.4))
  for (let y = 92, i = 0; y < 164; y += 9, i++) {
    const stone = { row: 9, width: [20, 21] }
    p.stones(box(12, y, i % 2 ? 22 : 26, y + 9), { ...stone, light: 0.7 })
    p.stones(box(i % 2 ? 126 : 122, y, 136, y + 9), { ...stone, light: 0.58 })
  }
  // a gable of boards in the roof's end, standing forward over the door
  const roof = [
    ...curve([
      [2, 92],
      [14, 76],
      [24, 50],
      [30, 30],
    ]),
    [122, 30],
    ...curve([
      [122, 30],
      [128, 52],
      [136, 76],
      [147, 92],
    ]),
  ]
  p.cast(box(14, 92, 136, 104), (x, y) => -0.34 + (y - 92) * 0.03)
  p.slates(roof, (x, y) => 0.66 - x * 0.0012 - (y - 30) * 0.0016, {
    row: 6,
    wide: 8,
    colors: WALLS.shingle,
  })
  p.moss(roof, (x, y) => (y - 62) / 24 - (x - 6) / 60)
  for (let x = 28; x < 124; x += 8) {
    p.form(WALLS.shingle, text(box(x, 26, x + 8, 32)), {
      smooth: false,
      light: 0.52 + ((x * 3) % 5) * 0.03,
      round: 3,
      amt: 0.3,
    })
  }
  p.fill(WALLS.timber, box(2, 91, 147, 95), (x, y) => (y === 91 ? 0.58 : 0.3))

  // the gable
  const top = 62
  const g = 70
  p.cast(
    [
      [g, 30],
      [g + 46, 88],
      [g + 30, 90],
    ],
    -0.22
  )
  p.boards(
    [
      [g - 24, 98],
      [g - 24, 84],
      [g, top - 12],
      [g + 24, 84],
      [g + 24, 98],
    ],
    { light: 0.5, wide: 6 }
  )
  p.cast(box(g - 26, 98, g + 26, 106), (x, y) => -0.24 + (y - 98) * 0.03)
  p.beam([g - 27, 98], [g + 27, 98], 5, { light: 0.52 })
  ;[1, -1].forEach((side) => {
    const at = (x, y) => [g + (side === 1 ? x : -x), y]
    p.cast([at(0, 50), at(0, 60), at(24, 92), at(26, 84)], -0.24)
    p.slates(
      [
        at(0, 34),
        ...curve([at(0, 34), at(16, 58), at(36, 84)]),
        at(29, 90),
        ...curve([at(29, 90), at(13, 66), at(0, 48)]),
      ],
      () => (side === 1 ? 0.44 : 0.72),
      { row: 5, wide: 7, colors: WALLS.shingle }
    )
    p.beam(at(0, 48), at(29, 89), 4, { light: side === 1 ? 0.4 : 0.56 })
  })
  // crossed swords over a shield, the smith's sign
  p.sword([g - 15, 92], [g + 13, 62])
  p.sword([g + 15, 92], [g - 13, 62], { light: 0.5 })
  p.shield(g, 79, 9, RAMPS.red)

  // ---- the door, the window and the sign of trade ----
  p.stones(arch(g - 19, 116, g + 19, 176), {
    light: 0.72,
    row: 7,
    width: [6, 9],
  })
  p.fill(WALLS.timber, arch(g - 14, 121, g + 14, 176), 0.06, 0.34)
  p.boards(arch(g - 12, 124, g + 12, 176), { light: 0.46, wide: 5 })
  p.cast(arch(g - 12, 124, g + 12, 134), -0.14)
  ;[138, 162].forEach((y) => {
    p.fill(WALLS.iron, box(g - 12, y, g + 8, y + 3), (x, py) =>
      py === y ? 0.66 : 0.4
    )
    ;[-9, -3, 3].forEach((dx) =>
      p.spot(WALLS.iron, 0.9, [[g + dx, y + 1]], true)
    )
  })
  p.ball(WALLS.iron, g + 7, 152, 2.4, { light: 0.66 })
  p.fill(WALLS.stone, box(g - 20, 176, g + 20, GROUND + 2), (x, y) =>
    y < 178 ? 0.86 : 0.5
  )
  ;[
    [30, 44],
    [99, 115],
  ].forEach(([x1, x2]) => {
    p.stones(box(x1 - 4, 120, x2 + 4, 148), {
      light: 0.68,
      row: 7,
      width: [6, 9],
    })
    p.fill(WALLS.timber, box(x1 - 1, 124, x2 + 1, 145), 0.16, 0.3)
    p.glass(box(x1, 125, x2, 144), { diamond: false, lattice: 5 })
    p.cast(box(x1, 125, x2, 128), -0.2)
    p.cast(box(x1 - 4, 150, x2 + 7, 153), -0.18)
    p.fill(WALLS.stone, box(x1 - 6, 145, x2 + 6, 149), (x, y) =>
      y === 145 ? 0.86 : y === 148 ? 0.34 : 0.62
    )
  })

  // ---- what stands about ----
  // a barrel of blades for sale
  p.sword([20, 148], [22, 182])
  ;[
    [15, 142, 17, 168],
    [25, 139, 23, 168],
    [30, 145, 27, 168],
    [20, 136, 20, 168],
  ].forEach(([x1, y1, x2, y2]) => p.sword([x1, y1], [x2, y2]))
  p.barrel(22, 184)
  // the anvil on its block, a hammer upon it
  p.boards(box(187, 166, 205, 186), { light: 0.46, wide: 4 })
  p.fill(WALLS.iron, box(187, 169, 205, 171), 0.5)
  p.form(
    WALLS.iron,
    '176,154 184,152 208,152 208,157 201,159 200,163 204,167 188,167 192,163 191,159 184,158',
    { smooth: false, light: 0.5, round: 3, amt: 0.4 }
  )
  p.fill(WALLS.iron, box(183, 152, 208, 154), 0.9)
  p.beam([189, 150], [204, 147], 2.4, { light: 0.7 })
  p.fill(WALLS.iron, box(185, 146, 191, 152), (x, y) => (y < 148 ? 0.86 : 0.56))
  p.shield(124, 173, 10, RAMPS.azure, 'star')
  p.lantern(g + 26, 118)
  p.leaves(
    [
      [134, 176],
      [136, 150],
      [133, 124],
      [138, 104],
    ],
    90,
    4,
    { light: 0.42 }
  )
  p.grass(6, 50, 185, 5)
  p.grass(92, 146, 184, 5)
  p.grass(178, 216, 185, 4)
  return p.sprite(112)
}

// The training yard: a thatched shed with the guild's weapons, and straw men and a target to hit
export const trainingYardSprite = () => {
  const p = new BuildingPainting(210, 160, 4)
  const GROUND = 146
  p.ground(
    curve([
      [10, 142],
      [60, 134],
      [150, 133],
      [202, 142],
      [190, 153],
      [110, 158],
      [24, 153],
      [10, 142],
    ])
  )

  // ---- a fence around the yard ----
  ;[122, 134].forEach((y) => p.beam([104, y], [204, y + 1], 4, { light: 0.5 }))
  ;[126, 152, 178, 202].forEach((x) => {
    p.beam([x, 112], [x, 144], 5, { light: 0.48 })
    p.fill(WALLS.timber, box(x - 3, 110, x + 3, 113), 0.7)
  })

  // ---- the shed ----
  p.boards(box(18, 62, 110, 140), { light: 0.38, wide: 7 })
  p.cast(box(18, 62, 110, 140), (x, y) => -0.22 + (y - 62) * 0.003)
  // spears, swords and an axe on their rack
  ;[30, 98].forEach((x, i) => {
    p.beam([x, 76], [x, 138], 3, { light: 0.56 })
    p.form(RAMPS.steel, `${x - 3},78 ${x},64 ${x + 3},78 ${x},82`, {
      smooth: false,
      light: i ? 0.58 : 0.68,
      round: 2,
    })
    p.fill(RAMPS.red, box(x - 2, 83, x + 2, 88), 0.5)
  })
  ;[
    [44, 0.66],
    [55, 0.6],
    [73, 0.6],
  ].forEach(([x, light]) => p.sword([x, 102], [x, 138], { light }))
  p.beam([85, 92], [85, 138], 3, { light: 0.56 })
  p.form(RAMPS.steel, '85,93 90,88 95,90 96,98 94,105 89,103 85,102', {
    light: 0.62,
    round: 3,
    amt: 0.4,
  })
  p.beam([24, 122], [106, 122], 4, { light: 0.56 })
  p.beam([24, 136], [106, 136], 4, { light: 0.44 })
  p.shield(47, 85, 11, RAMPS.red, 'star')
  p.shield(73, 85, 11, RAMPS.azure)
  // posts
  ;[18, 110].forEach((x, i) => {
    p.beam([x, 60], [x, GROUND], 7, { light: i ? 0.42 : 0.52 })
    p.beam([x + (i ? -1 : 1), 76], [x + (i ? -13 : 13), 62], 4, {
      light: 0.42,
    })
  })
  p.cast(box(14, 62, 114, 74), (x, y) => -0.32 + (y - 62) * 0.026)
  const roof = [
    ...curve([
      [2, 62],
      [10, 52],
      [20, 30],
      [32, 12],
    ]),
    ...curve([
      [32, 12],
      [64, 9],
      [96, 12],
    ]),
    ...curve([
      [96, 12],
      [108, 30],
      [118, 52],
      [126, 62],
    ]),
    ...curve([
      [126, 62],
      [100, 67],
      [64, 65],
      [28, 67],
      [2, 62],
    ]),
  ]
  p.thatch(roof, (x, y) => 0.68 - x * 0.0016 - (y - 10) * 0.0026)
  // the ridge, bound down with rope
  p.form(
    WALLS.thatch,
    '28,15 34,7 64,4 94,7 100,15 92,18 84,16 76,19 68,16 60,19 52,16 44,19 36,16',
    { light: 0.66, round: 4, amt: 0.26 }
  )
  for (let x = 36; x < 96; x += 8) {
    p.line(RAMPS.leather, 0.44, `${x},8 ${x + 4},16`)
    p.line(RAMPS.leather, 0.44, `${x + 4},8 ${x},16`)
  }

  // ---- the straw man ----
  const d = 140
  p.beam([d, 84], [d, 146], 5, { light: 0.46 })
  p.beam([d - 23, 102], [d + 23, 100], 4, { light: 0.52 })
  // sleeves of straw, tied at the ends
  ;[-1, 1].forEach((side) => {
    p.limb(WALLS.thatch, `${d + side * 6},100 ${d + side * 19},101`, [5.5, 4], {
      light: side < 0 ? 0.62 : 0.5,
    })
    p.fill(
      RAMPS.leather,
      box(d + side * 17 - 1, 96, d + side * 17 + 1, 106),
      0.44
    )
    ;[-3, -1, 1, 3].forEach((dy) =>
      p.line(
        WALLS.thatch,
        0.7,
        `${d + side * 20},${101 + dy * 0.6} ${d + side * 24},${101 + dy * 1.5}`
      )
    )
  })
  p.form(
    WALLS.thatch,
    `${d - 9},95 ${d},93 ${d + 9},95 ${d + 10},110 ${d + 8},126 ${d},129 ${d - 8},126 ${d - 10},110`,
    {
      light: 0.58,
      round: 6,
      amt: 0.34,
      folds: [
        [-0.2, 1.2, `${d - 5},97 ${d - 5},126`],
        [0.16, 1.2, `${d - 2},97 ${d - 2},127`],
        [-0.2, 1.2, `${d + 2},97 ${d + 2},127`],
        [-0.16, 1.2, `${d + 6},97 ${d + 5},126`],
      ],
    }
  )
  ;[
    [-7, 127],
    [-4, 130],
    [0, 131],
    [4, 130],
    [7, 127],
  ].forEach(([dx, y]) =>
    p.line(WALLS.thatch, 0.66, `${d + dx * 0.8},${y - 4} ${d + dx},${y + 2}`)
  )
  p.fill(
    RAMPS.red,
    box(d - 10, 116, d + 10, 120),
    (x) => 0.66 - (x - d) * 0.016
  )
  // a round target painted on its chest
  p.ball(RAMPS.cream, d, 106, 6.5, { light: 0.72, amt: 0.14 })
  p.ball(RAMPS.red, d, 106, 4.4, { light: 0.54, amt: 0.14 })
  p.ball(RAMPS.cream, d, 106, 2, { light: 0.84, amt: 0.1 })
  // a head of sackcloth under an old helmet
  p.ball(RAMPS.cream, d, 85, 7, { light: 0.5, amt: 0.32 })
  p.fill(RAMPS.leather, box(d - 5, 91, d + 5, 94), 0.5)
  p.form(
    RAMPS.steel,
    `${d - 9},85 ${d - 8},77 ${d},72 ${d + 8},77 ${d + 9},85 ${d},83`,
    { light: 0.56, round: 5, amt: 0.4 }
  )
  p.fill(RAMPS.brass, box(d - 9, 83, d + 9, 85), (x) => 0.7 - (x - d) * 0.018)

  // ---- the archers' target, with arrows in it ----
  const [tx, ty] = [184, 118]
  p.beam([tx - 4, 104], [tx - 14, 150], 4, { light: 0.52 })
  p.beam([tx + 4, 104], [tx + 13, 150], 4, { light: 0.42 })
  p.ball(WALLS.thatch, tx, ty, 18, { light: 0.52, amt: 0.3 })
  ;[
    [RAMPS.cream, 15.5, 0.78],
    [RAMPS.azure, 12, 0.5],
    [RAMPS.cream, 8.6, 0.8],
    [RAMPS.red, 5.2, 0.56],
    [RAMPS.brass, 2.2, 0.76],
  ].forEach(([colors, r, light]) =>
    p.ball(colors, tx, ty, r, { light, amt: 0.1 })
  )
  ;[
    [tx + 1, ty - 1],
    [tx - 7, ty + 5],
    [tx + 6, ty - 8],
  ].forEach(([x, y]) => {
    p.beam([x, y], [x - 11, y - 5], 1.8, { colors: RAMPS.wood, light: 0.66 })
    p.line(RAMPS.white, 0.86, `${x - 13},${y - 7} ${x - 9},${y - 6}`)
    p.line(RAMPS.red, 0.6, `${x - 13},${y - 4} ${x - 9},${y - 3}`)
  })

  // ---- bales of hay ----
  const bale = (x1, y1, x2, y2) => {
    p.fill(
      WALLS.thatch,
      box(x1, y1, x2, y2),
      (x, y) =>
        0.58 +
        (y < y1 + 3 ? 0.16 : 0) -
        (x - x1) * 0.005 +
        (hash(Math.floor(x / 3), y) - 0.5) * 0.3
    )
    ;[x1 + 7, x2 - 7].forEach((x) =>
      p.fill(RAMPS.leather, box(x, y1, x + 2, y2), 0.42)
    )
  }
  bale(4, 134, 36, 151)
  bale(8, 118, 34, 134)
  p.grass(2, 44, 152, 4)
  p.grass(100, 130, 147, 4)
  p.grass(162, 206, 152, 4)
  return p.sprite(104)
}
