import { HD } from '../../hd'
import {
  PixelCanvas,
  clamp,
  fractal,
  hash,
  hex,
  noise,
  ramp,
  seeded,
  tone,
} from './canvas'
import { drawSky, drawStars, drawDisc, drawCloud, drawRange } from './sky'
import { conifer } from './foliage'
import { rockTone } from './stone'
import { tallGrass } from './props'

// The title backdrop: a castle on a crag above a lake, under a full moon that shines from the right.
// The heroes stand on the bank in front. As wide as the screen, the 320 wide title layout starts at
// HD.OFFSET_X

// where the moon is, in layout units
export const MOON = { x: 276, y: 96 }

const SKY = ramp(
  '#0c0c2c #14143c #1e1c50 #2e2868 #463480 #6c4490 #9c5c98 #cc8098 #f0ac98'
)
const CLOUDS = ramp('#2c2862 #443c80 #6c5ca0 #a890c0')
const FAR = ramp('#443878 #54488c #6c60a4 #a498cc')
const NEAR = ramp('#2c2658 #38306a #48407e #7068a4')
const WALL = ramp('#1c1838 #2a2450 #3c3468 #524a84 #7068a4 #a09cc8')
const ROOF = ramp('#28183c #44204e #682c5c #90406a #c06880')
const ROCK = ramp('#14122c #1e1a3c #2c2650 #403866 #5a5284 #8480ac')
const WATER = ramp('#1c1a44 #28265a #3a3674 #5c5094 #9080b0 #fff0d4')
const LEAVES = ramp('#0e1226 #141c34 #1e2c46 #2c4058 #446070 #6c8c90')
const GRASS = ramp('#10162c #18243c #243850 #345064 #507478 #80a090')
const BARK = ramp('#14122c #1e1a3c #2c2650 #403866')
const WINDOW = hex('#ffd878')
const FLAG = hex('#d84858')

// A round tower: bricks, lit windows, a pointed roof with a flag. x is its middle, base its foot
const tower = (canvas, x, base, top, half, roof, windows) => {
  for (let y = top; y < base; y++) {
    for (let i = -half; i <= half; i++) {
      const u = i / half
      let s = 2.1 + u * 1.5 - (u > 0.75 ? 0.9 : 0)
      const course = Math.floor(y / 3)
      const joint = y % 3 === 0 || (i + (course % 2) * 2 + 40) % 5 === 0
      if (joint && hash(i >> 1, course, 4) < 0.5) s -= 0.9
      canvas.set(x + i, y, tone(WALL, s))
    }
  }
  // the parapet under the roof
  for (let i = -half - 1; i <= half + 1; i++) {
    canvas.set(x + i, top, tone(WALL, 3.4 + (i / half) * 1.4))
    canvas.set(x + i, top + 1, tone(WALL, 1.6 + (i / half) * 1.2))
    canvas.set(x + i, top + 2, WALL[0])
  }
  for (let y = 0; y < roof; y++) {
    const wide = ((y + 1) / roof) ** 1.15 * (half + 2)
    for (let i = Math.round(-wide); i <= wide; i++) {
      let s = 1.6 + (i / Math.max(1, wide)) * 1.9
      if ((y + (i & 1)) % 4 === 3) s -= 0.8
      canvas.set(x + i, top - roof + y, tone(ROOF, s))
    }
  }
  const tip = top - roof
  for (let y = 1; y < 6; y++) canvas.set(x, tip - y, WALL[3])
  canvas.stamp(x + 1, tip - 5, ['5555', '555', '55'], [FLAG], 0)
  windows.forEach(([i, y]) => {
    canvas.rect(x + i, top + y, 2, 3, WINDOW)
    canvas.set(x + i, top + y, hex('#fff4c0'))
  })
}

// Draws the backdrop with every art pixel `size` screen pixels big
export const drawTitleNight = (size) => {
  const k = HD.ZOOM / size
  const W = Math.ceil(HD.VIEW_W * k)
  const H = Math.ceil(240 * k)
  const px = (x) => Math.round((x + HD.OFFSET_X) * k)
  const py = (y) => Math.round(y * k)
  const r = seeded(1987)
  const canvas = new PixelCanvas(W, H)
  const shore = py(172)

  drawSky(canvas, SKY, shore)
  drawStars(canvas, 190, py(112), hex('#e0e0ff'), r)
  drawStars(canvas, 40, py(110), hex('#ffe0b0'), r)
  drawDisc(
    canvas,
    px(MOON.x),
    py(MOON.y),
    Math.round(19 * k),
    ramp('#e8d8b8 #fffae4'),
    true
  )
  for (const [x, y, w, h] of [
    [-20, 64, 120, 9],
    [312, 112, 110, 9],
    [222, 84, 70, 6],
    [60, 108, 90, 7],
    [340, 46, 80, 7],
  ])
    drawCloud(canvas, px(x), py(y), w * k, h * k, CLOUDS, r)

  const peaks = (list, high) => list.map(([x, h]) => [px(x), h * high * k])
  drawRange(
    canvas,
    shore,
    peaks(
      [
        [-40, 1],
        [14, 1.35],
        [70, 0.9],
        [128, 1.05],
        [214, 0.95],
        [262, 0.8],
        [316, 1.3],
        [366, 1],
      ],
      54
    ),
    FAR,
    3,
    0.4,
    1
  )
  drawRange(
    canvas,
    shore,
    peaks(
      [
        [-46, 0.9],
        [-4, 0.7],
        [46, 1],
        [104, 0.6],
        [226, 0.7],
        [290, 1],
        [344, 0.75],
      ],
      32
    ),
    NEAR,
    9,
    0,
    1
  )

  // ---- the lake, with the moon's path on it ----
  for (let y = shore; y < H; y++) {
    const t = (y - shore) / (H - shore)
    for (let x = 0; x < W; x++) {
      const wave = noise(x / (7 + t * 12), y / (1 + t * 1.5), 4)
      let s = 1.9 - t * 1.4 + (wave - 0.5) * 2.4
      const glint = Math.abs(x - px(MOON.x)) / ((13 + t * 26) * k)
      if (glint < 1) s += (1 - glint) * 2.6 * (wave > 0.48 ? 1.2 : 0.2)
      canvas.set(x, y, tone(WATER, clamp(s, 0, 5)))
    }
  }

  // ---- the crag and the castle on it ----
  const cx = px(160)
  const top = py(150)
  for (let x = cx - py(92); x <= cx + py(92); x++) {
    const u = Math.abs(x - cx) / (92 * k)
    const rise = u < 0.55 ? 1 : 1 - ((u - 0.55) / 0.45) ** 0.8
    const from = Math.round(
      shore + 5 - rise * (shore + 5 - top) - (noise(x / 4, 2, 6) - 0.5) * 4
    )
    for (let y = from; y < shore + 6 - u * 4; y++) {
      const side = (x - cx) / (92 * k)
      let s = rockTone(x, y, 31, 9, 15) * 0.8 + side * 1.5
      if (y < from + 2) s += 1
      canvas.set(x, y, tone(ROCK, s))
    }
  }
  const at = (x) => cx + Math.round(x * k)
  const up = (y) => Math.round(top - y * k)
  // the walls between the towers, with battlements
  const wall = (x0, x1, high) => {
    for (let x = at(x0); x <= at(x1); x++) {
      const tooth = ((x - at(x0)) >> 1) % 2 === 0 ? 2 : 0
      for (let y = up(high) - tooth; y < top + 3; y++) {
        const course = Math.floor(y / 3)
        let s = 2.4
        if (y < up(high) + 1) s = 3.6
        else if (
          (y % 3 === 0 || (x + (course % 2) * 3) % 6 === 0) &&
          hash(x >> 1, course, 5) < 0.55
        )
          s -= 0.9
        canvas.set(x, y, tone(WALL, s))
      }
    }
  }
  wall(-44, 44, 16)
  wall(-26, 26, 27)
  const foot = top + 3
  const half = (w) => Math.round(w * k)
  tower(canvas, at(-25), foot, up(42), half(5.5), py(17), [
    [-2, 8],
    [1, 18],
  ])
  tower(canvas, at(25), foot, up(45), half(5.5), py(17), [
    [0, 9],
    [-2, 22],
  ])
  tower(canvas, at(0), foot, up(56), half(8.5), py(24), [
    [-4, 8],
    [2, 8],
    [-1, 20],
  ])
  tower(canvas, at(-45), foot, up(27), half(6.5), py(19), [[0, 8]])
  tower(canvas, at(46), foot, up(30), half(6.5), py(19), [
    [-3, 9],
    [1, 18],
  ])
  // the gate
  for (let y = 0; y < py(13); y++)
    for (let x = -3; x <= 3; x++)
      if (y > 2 || Math.abs(x) < 3 - (y === 0 ? 1 : 0))
        canvas.set(
          cx + x,
          foot - py(13) + y,
          y < 3 || Math.abs(x) > 2 ? WALL[1] : hex('#f0a050')
        )
  ;[-36, -14, 13, 36].forEach((x) => canvas.rect(at(x), up(8), 2, 3, WINDOW))

  // ---- pines on the far shore and around the crag ----
  for (let i = 0; i < 64; i++) {
    const x = r() * W
    const off = Math.abs(x - cx) / k
    if (off < 70) continue
    const h = Math.round((14 + r() * 16 + off * 0.05) * k)
    const tree = conifer(
      i,
      { leaves: LEAVES, bark: BARK },
      { w: Math.round(h * 0.5), h }
    )
    canvas.blit(tree, x, shore + 3 + r() * 3 - h, r() < 0.5)
  }

  // ---- the bank in front, where the heroes stand ----
  for (let x = 0; x < W; x++) {
    const side = Math.abs(x - W / 2) / (W / 2)
    const rise = clamp((side - 0.3) / 0.3)
    const edge = Math.round(
      py(229 - rise * rise * (3 - 2 * rise) * 17) +
        (noise(x / 9, 1, 3) - 0.5) * 5
    )
    for (let y = edge; y < H; y++) {
      const down = y - edge
      const patch = fractal(x / 26, y / 9, 8)
      let s = 1 + (patch - 0.5) * 3.4
      if (down < 2) s = 3.6
      else if (down < 4) s += 1
      if (hash(x, y >> 1) < 0.06) s += 1
      canvas.set(x, y, tone(GRASS, clamp(s, 0, 5)))
    }
    if (r() < 0.3) {
      const tuft = tallGrass(x, GRASS, undefined, {
        w: 11,
        h: 5 + Math.round(r() * 6),
      })
      canvas.blit(tuft, x - 5, edge - tuft.h + 3)
    }
  }
  return canvas
}
