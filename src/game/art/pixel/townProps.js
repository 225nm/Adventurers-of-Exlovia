import { RAMPS } from './tones'
import { BuildingPainting, WALLS, Shape, hash, text } from './building'

const { box, curve } = Shape

// What else stands in the town: the notice board, the signpost on the road out, and the plot of a
// building not built yet

const stone = (p, x, y, r, light = 0.52) =>
  p.form(
    WALLS.stone,
    `${x - r},${y} ${x - r * 0.9},${y - r * 0.8} ${x - r * 0.1},${y - r * 1.2} ${x + r * 0.8},${y - r * 0.9} ${x + r},${y}`,
    { light, round: r * 0.7, amt: 0.4 }
  )

export const noticeBoardSprite = () => {
  const p = new BuildingPainting(96, 116, 3)
  const GROUND = 106
  ;[18, 78].forEach((x, i) => {
    p.beam([x, 24], [x, GROUND], 7, { light: i ? 0.4 : 0.5 })
    stone(p, x - 4, GROUND + 1, 5)
    stone(p, x + 4, GROUND + 2, 4, 0.44)
  })
  p.boards(box(22, 32, 75, 84), { light: 0.42, wide: 9 })
  p.cast(box(22, 32, 75, 42), (x, y) => -0.34 + (y - 32) * 0.03)
  p.beam([14, 85], [82, 85], 6, { light: 0.52 })
  p.beam([16, 33], [80, 33], 5, { light: 0.4 })

  // ---- the notices, curling a little, each pinned at its top ----
  const note = (x, y, w, h, lean, light, seal) => {
    const sheet = [
      [x, y],
      [x + w, y + lean],
      [x + w + lean, y + h + lean],
      [x + lean, y + h],
    ]
    p.cast(
      sheet.map(([sx, sy]) => [sx + 2, sy + 2]),
      -0.2
    )
    p.fill(
      RAMPS.cream,
      sheet,
      (px, py) => light - (py > y + h - 3 ? 0.14 : 0) - (px - x) * 0.006
    )
    for (let ly = y + 5; ly < y + h - (seal ? 7 : 3); ly += 3) {
      const wide = w - 5 - Math.floor(hash(ly, x) * 5)
      for (let k = 0; k < wide; k++) {
        if (hash(k, ly, x) < 0.18) continue
        const at = [Math.round(x + 3 + k), Math.round(ly + (k * lean) / w)]
        p.spot(RAMPS.leather, 0.34, [at])
      }
    }
    if (seal) {
      p.ball(RAMPS.scarlet, x + w - 5 + lean, y + h - 4, 2.8, { light: 0.52 })
    }
    p.ball(RAMPS.brass, Math.round(x + w / 2), y + 2, 1.5, { light: 0.72 })
  }
  note(26, 40, 17, 22, 1, 0.84, true)
  note(47, 38, 14, 16, -1, 0.76)
  note(46, 58, 18, 22, 1, 0.88, true)
  note(27, 66, 13, 14, -1, 0.72)
  note(63, 43, 10, 13, 1, 0.82)

  // ---- its little roof ----
  ;[-1, 1].forEach((side) => {
    const at = (x, y) => [48 + side * x, y]
    p.beam(at(30, 42), at(36, 30), 3, { light: 0.4 })
  })
  p.slates(
    [
      [18, 10],
      [78, 10],
      [90, 30],
      [6, 30],
    ],
    (x, y) => 0.68 - x * 0.002 - (y - 10) * 0.003,
    { row: 5, wide: 6, colors: WALLS.tile }
  )
  p.fill(WALLS.timber, box(6, 30, 90, 33), (x, y) => (y === 30 ? 0.6 : 0.34))
  for (let x = 16; x < 80; x += 8) {
    p.form(WALLS.tile, text(box(x, 7, x + 8, 12)), {
      smooth: false,
      light: 0.58 + ((x * 3) % 5) * 0.03,
      round: 3,
      amt: 0.3,
    })
  }
  p.grass(8, 32, GROUND + 4, 6)
  p.grass(64, 90, GROUND + 4, 6)
  p.flowers(
    [
      [12, GROUND - 1],
      [70, GROUND],
      [84, GROUND - 1],
    ],
    [RAMPS.cream, RAMPS.red, RAMPS.azure]
  )
  return p.sprite(48)
}

export const signpostSprite = () => {
  const p = new BuildingPainting(92, 126, 6)
  const GROUND = 116
  const mid = 42
  p.beam([mid, 12], [mid, GROUND], 8, { light: 0.5 })
  p.form(
    WALLS.timber,
    `${mid - 6},14 ${mid - 4},9 ${mid},5 ${mid + 4},9 ${mid + 6},14`,
    { smooth: false, light: 0.62, round: 3 }
  )
  // an arrow of wood with a notched end, the writing on it worn
  const arrow = (from, tip, y, tilt, light) => {
    const way = Math.sign(tip - from)
    const lean = (x) => ((x - from) / (tip - from)) * tilt
    const at = (x, dy) => [x, y + dy + lean(x)]
    const shape = [
      at(from, -7),
      at(tip - way * 9, -7),
      at(tip, 0),
      at(tip - way * 9, 7),
      at(from, 7),
      at(from + way * 4, 0),
    ]
    p.cast(
      shape.map(([x, sy]) => [x + 1, sy + 4]),
      -0.24
    )
    p.fill(WALLS.timber, shape, (x, py) => {
      const v = py - y - lean(x)
      const grain = (hash(Math.floor(x / 7), Math.round(v)) - 0.5) * 0.14
      return light + grain + (v < -5 ? 0.18 : v > 4 ? -0.18 : 0)
    })
    const [a, b] = [from + way * 9, tip - way * 13]
    for (let x = Math.min(a, b); x < Math.max(a, b); x++) {
      if (hash(Math.floor(x / 4), y) < 0.2 || x % 4 === 3) continue
      ;[-2, 2].forEach((v) => {
        if (v > 0 && hash(x, y) < 0.35) return
        p.spot(WALLS.timber, light - 0.34, [[x, Math.round(y + v + lean(x))]])
      })
    }
    ;[-3, 3].forEach((dx) =>
      p.spot(WALLS.iron, 0.86, [[mid + dx, Math.round(y + lean(mid + dx))]])
    )
  }
  arrow(20, 84, 27, -2, 0.64)
  arrow(66, 4, 47, 2, 0.56)
  p.leaves(
    [
      [mid - 2, GROUND],
      [mid + 4, 98],
      [mid - 3, 82],
      [mid + 3, 68],
    ],
    56,
    3.4
  )
  stone(p, mid - 11, GROUND + 2, 7)
  stone(p, mid + 10, GROUND + 3, 8, 0.48)
  stone(p, mid - 1, GROUND + 5, 6, 0.56)
  p.grass(20, 68, GROUND + 6, 7)
  p.flowers(
    [
      [26, GROUND + 1],
      [33, GROUND + 2],
      [58, GROUND],
      [63, GROUND + 2],
    ],
    [RAMPS.brass, RAMPS.cream, RAMPS.plum]
  )
  return p.sprite(mid)
}

// A plot with its foundation begun: dug earth between rope and stakes, the first stones laid, and
// planks and a sign with a hammer waiting
export const buildingPlotSprite = () => {
  const p = new BuildingPainting(196, 100, 8)
  p.ground(
    curve([
      [8, 66],
      [40, 48],
      [98, 43],
      [156, 48],
      [188, 66],
      [170, 86],
      [98, 92],
      [26, 86],
      [8, 66],
    ]),
    0.46
  )
  // the sign, behind the wall
  p.beam([98, 26], [98, 72], 5, { light: 0.48 })
  p.boards(box(78, 8, 118, 36), { light: 0.58, wide: 10 })
  p.beam([77, 9], [119, 9], 3, { light: 0.66 })
  p.beam([77, 35], [119, 35], 3, { light: 0.42 })
  p.beam([92, 31], [103, 17], 3, { colors: RAMPS.cream, light: 0.72 })
  p.beam([96, 12], [109, 21], 6, { colors: WALLS.iron, light: 0.44 })
  // the trench of the foundation, its far wall laid first
  const trench = [
    [42, 54],
    [154, 54],
    [168, 80],
    [28, 80],
  ]
  p.fill(WALLS.earth, trench, (x, y) => 0.18 + (y - 54) * 0.005, 0.1)
  p.cast(trench, (x, y) => (hash(Math.floor(x / 2), y) - 0.5) * 0.12)
  p.stones(box(42, 50, 154, 62), { light: 0.58, row: 6, width: [10, 16] })
  p.fill(WALLS.stone, box(40, 47, 156, 51), (x, y) => (y < 49 ? 0.86 : 0.6))
  p.stones(
    [
      [28, 74],
      [96, 74],
      [96, 86],
      [26, 86],
    ],
    { light: 0.62, row: 6, width: [10, 16] }
  )
  p.fill(WALLS.stone, box(26, 71, 98, 75), (x, y) => (y < 73 ? 0.9 : 0.64))
  // the next stones, still to be laid
  p.stones(box(102, 79, 118, 88), { light: 0.6, row: 9, width: [20, 21] })
  stone(p, 126, 90, 6, 0.56)

  // ---- stakes and rope ----
  const stakes = [
    [18, 58],
    [66, 42],
    [130, 42],
    [178, 58],
  ]
  stakes.slice(0, -1).forEach(([x, y], i) => {
    const [nx, ny] = stakes[i + 1]
    p.rope([x, y - 14], [nx, ny - 14], 5)
  })
  stakes.forEach(([x, y]) => {
    p.beam([x, y - 18], [x, y + 3], 4, { light: 0.56 })
    p.fill(RAMPS.red, box(x - 2, y - 16, x + 2, y - 12), 0.56)
  })

  // ---- planks in a stack ----
  ;[
    [136, 84, 0.56],
    [140, 80, 0.62],
    [137, 76, 0.7],
  ].forEach(([x, y, light]) => {
    p.beam([x, y], [x + 46, y], 4.4, { light })
    p.fill(WALLS.timber, box(x + 44, y - 2, x + 46, y + 2), light + 0.24)
  })

  p.grass(4, 34, 82, 5)
  p.grass(150, 192, 82, 5)
  p.grass(60, 110, 92, 3)
  return p.sprite(98)
}
