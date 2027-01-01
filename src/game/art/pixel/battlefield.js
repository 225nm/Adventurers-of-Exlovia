import { clamp, curve } from './tones'
import { BuildingPainting, WALLS, Shape, hash, ramp, text } from './building'
import { airy, noise } from './landscape'
import { Terrain } from './terrain'

// The battlefield: a meadow among old ruins at the edge of a wood, a path winding back to the trees, and
// mountains and a castle far away. It is painted once for each light an area can have, at three
// screen pixels for each of its own, the same as the fighters standing on it. The camp and the ending
// use it too. The scene's look (see Fx.mood) darkens and tints it further, so nights are painted
// brighter than they show
const W = 640
const H = 360
const HORIZON = 86

// The sky from its top to the horizon, and the colors of everything far away
const SKIES = {
  day: {
    sky: ramp(
      '2f6fc8 3a7cd0 4788d8 5594de 65a0e2 76ade6 88b9ea 9ac5ec acd0ee bddaee cce2ee d9e9ee'
    ),
    colors: {
      air: '#cfe0ea',
      cloud: ramp('8fa6cc a6badb bccce4 d2def0 e6eef6 f6fafc ffffff'),
      rock: ramp('3a4c78 4e628e 6a7ca4 8a98b8 acb4c8 ccd0d8 e6e6e6'),
      snow: ramp('7c98cc 9cb4dc bed0ea dce6f4 f0f5fa fcfdff ffffff'),
      hill: ramp('285248 326a4a 46864e 629e54 84b65e a8cc70 cade8c'),
    },
  },
  afternoon: {
    sky: ramp(
      '3a66b0 4472ba 507fc2 5e8cc8 6e9ace 80a7d2 94b4d4 a9c0d2 beccce d2d4c6 e4dabc f1deb2 f8e2b0 fce8ba'
    ),
    colors: {},
  },
  dusk: {
    sky: ramp(
      '3c3478 4c3c86 604690 785096 925a98 ac6496 c47090 d87e88 e88e7e f2a076 f8b474 fcc87c'
    ),
    colors: {
      air: '#eea084',
      cloud: ramp('5c4688 7a5496 9c6298 c0748e de8c84 f4ac80 ffd498'),
      rock: ramp('342c5c 463a70 5e4a82 7e5e8e a47894 c89898 e8bca4'),
      snow: ramp('6c5c9c 8c74ac b08cb4 d0a4b4 eabeb0 fad8b8 ffeecc'),
      hill: ramp('28383e 364a42 4c5e44 6a7448 8e8a50 b4a45e d8c078'),
    },
    sun: { x: 462, y: 58, r: 13 },
  },
  night: {
    sky: ramp(
      '1a2660 1e2c6a 243476 2a3e82 32488e 3b5499 4660a4 526dae 607ab6 6e88be 7e96c6'
    ),
    colors: {
      air: '#6a84bc',
      cloud: ramp('22306c 2c3c7c 384c8e 4860a0 5e78b4 7e98cc a6bce4'),
      rock: ramp('1c2450 26305e 343f70 485484 606e9a 8290b6 aab8d4'),
      snow: ramp('3c4c88 5064a0 687cb6 8698ca a4b6dc c4d2ee e4ecfc'),
      hill: ramp('16303c 1e4044 2a524a 3a6650 507c58 6c9464 90ae7c'),
    },
    stars: ['#ffffff', '#d8e4ff', '#fff0c0'],
    moon: { x: 456, y: 30, r: 11 },
  },
  abyss: {
    sky: ramp(
      '2a1046 341452 401a60 4e2270 5e2c80 70388e 84469a 9856a4 ac68ae c07eb8 d298c4'
    ),
    colors: {
      air: '#a468b0',
      cloud: ramp('2e1452 3e1c66 54287c 703a92 9050a6 b470ba da9cd0'),
      rock: ramp('22103e 30184e 442462 5c347a 7a4a92 9e68aa c892c6'),
      snow: ramp('4c2c78 643c90 8250a6 a06aba be88cc dcacde f6d4f0'),
      hill: ramp('1c2040 262e48 363e50 4c5058 686466 8a7e78 b09c90'),
    },
    stars: ['#e8b0ff', '#ffa0d8', '#b0ccff'],
  },
  rain: {
    sky: ramp(
      '4c566a 545f74 5d697e 677488 727f92 7e8a9c 8a96a6 96a1af a2acb8 aeb7c0'
    ),
    colors: {
      air: '#a6b0bc',
      cloud: ramp('3e4658 4c5568 5b6579 6c778b 808b9d 97a1b0 b2bac6'),
      rock: ramp('303a4e 3e4a60 505c72 667186 808a9a 9ca4b0 bac0c6'),
      snow: ramp('6c7a94 8490a8 9ca8bc b4bece cad2dc dee4ea f0f4f6'),
      hill: ramp('283e40 344e46 46624e 5c7658 768a66 929e7a b0b696'),
    },
    storm: true,
  },
}

// A column of the ruins: a fluted shaft on a square foot, broken off at the top or still bearing its
// capital, with ivy on it
const column = (tall, width, broken, seed) => {
  const p = new BuildingPainting(width * 2 + 14, tall + 12, seed)
  const { box } = Shape
  const mid = width + 7
  const half = width / 2
  const [top, foot] = [8, tall + 4]
  const stone = ramp('2e2c3e 4c4a5c 6c6a78 8e8c94 b0acac d0cabe ece6d4')
  // the break runs down at a slant, with a notch in it
  const jag = (x) =>
    broken
      ? top + (x - mid + half) * 0.5 + hash(Math.floor(x / 3), seed) * 6
      : 0
  const shaft = broken
    ? [
        ...Array.from({ length: 7 }, (_, i) => {
          const x = mid - half + (i / 7) * width
          return [x, jag(x)]
        }),
        [mid + half, top + half + 4],
        [mid + half, foot - 7],
        [mid - half, foot - 7],
      ]
    : box(mid - half, top + 7, mid + half, foot - 7)
  p.fill(stone, shaft, (x, y) => {
    const u = (x + 0.5 - mid) / half
    // rounded, lit from the left, with a groove every few pixels
    const groove = (Math.asin(clamp(u, -1, 1)) * 5 + 20) % 1
    let t = 0.66 - (u + 0.35) ** 2 * 0.4 - (groove < 0.34 ? 0.16 : 0)
    // the drums it is built of
    if ((y - foot) % 26 === 0) t -= 0.26
    else if ((y - foot) % 26 === 1) t += 0.1
    return t + (noise(x / 3, y / 5) - 0.5) * 0.2
  })
  const slab = (reach, y1, y2, light = 0.62) =>
    p.fill(stone, box(mid - reach, y1, mid + reach, y2), (x, y) =>
      y === y1
        ? light + 0.26
        : light - (x - mid + reach) * 0.012 - (y > y2 - 2 ? 0.22 : 0)
    )
  slab(half + 2, foot - 9, foot - 5)
  slab(half + 4, foot - 5, foot + 1, 0.56)
  if (!broken) {
    slab(half + 1, top + 5, top + 9)
    slab(half + 4, top, top + 5)
  }
  p.moss(box(0, foot - 22, mid * 2, foot + 2), (x, y) => (y - foot + 22) / 30)
  p.leaves(
    curve([
      [mid - half + 1, foot - 2],
      [mid + half * 0.5, foot - tall * 0.3],
      [mid - half * 0.4, foot - tall * 0.55],
    ]),
    Math.round(tall * 0.7),
    width * 0.24,
    { light: 0.46 }
  )
  p.grass(mid - half - 6, mid + half + 7, foot + 1, 5)
  return p.sprite(mid)
}
// A fallen drum of a column, lying in the grass
const drum = () => {
  const p = new BuildingPainting(46, 24, 4)
  const stone = ramp('2e2c3e 4c4a5c 6c6a78 8e8c94 b0acac d0cabe ece6d4')
  p.fill(stone, Shape.box(8, 4, 38, 19), (x, y) => {
    const v = (y - 4) / 15
    return (
      0.78 -
      v * 0.56 -
      (y % 4 === 1 ? 0.14 : 0) +
      (noise(x / 4, y) - 0.5) * 0.16
    )
  })
  p.limb(stone, '8,11.5 8.1,11.5', [7.6, 7.6], { light: 0.62, amt: 0.2 })
  p.limb(stone, '8,11.5 8.1,11.5', [3, 3], { light: 0.36, amt: 0.1 })
  p.moss(Shape.box(14, 2, 40, 12), (x, y) => 0.9 - y * 0.05)
  p.grass(3, 42, 20, 4)
  return p.sprite(23)
}
const rock = (size, seed) => {
  const p = new BuildingPainting(size * 2 + 16, size + 14, seed)
  const [x, y] = [size + 8, size + 8]
  const at = (u, v) => [x + u * size, y - v * size]
  p.form(
    WALLS.stone,
    text([
      at(-1, 0),
      at(-0.92, 0.42),
      at(-0.5, 0.78),
      at(0.05, 0.9),
      at(0.62, 0.62),
      at(0.95, 0.26),
      at(1, 0),
    ]),
    {
      light: 0.56,
      round: size * 0.5,
      amt: 0.4,
      smooth: false,
      folds: [
        [-0.2, 1.6, `${x - size * 0.1},${y - size * 0.8} ${x + 2},${y - 3}`],
        [0.16, 2, `${x - size * 0.6},${y - size * 0.5} ${x - 3},${y - 4}`],
      ],
    }
  )
  p.moss(Shape.box(0, 0, x + 4, y - size * 0.3), () => 0.72)
  p.grass(x - size - 4, x + size + 4, y + 1, 4)
  return p.sprite(x)
}

export const battlefield = (light = 'day') => {
  const { sky, colors, sun, moon, stars, storm } = SKIES[light]
  const land = new Terrain(W, H, { horizon: HORIZON, seed: 7, colors })

  // ---- the sky ----
  const hues = airy(sky)
  const shine = sun || { x: 180, y: 20 }
  land.rows(0, HORIZON + 8, (x, y) => {
    const away = Math.hypot((x - shine.x) / 260, (y - shine.y) / 90)
    const warm = moon || stars || storm ? 0 : Math.max(0, 1 - away) * 0.2
    const t = (y / HORIZON) ** 0.9 * 0.96 + warm
    return [hues, clamp(t + (noise(x / 50, y / 7) - 0.5) * 0.07, 0, 0.99), 1]
  })
  if (stars) {
    const night = airy(stars)
    for (let i = 0; i < 130; i++) {
      const [x, y] = [land.random() * W, land.random() ** 1.5 * 74]
      const color = [night[Math.floor(land.random() * night.length)]]
      const [px, py] = [Math.floor(x), Math.floor(y)]
      // most are a single dim pixel, a few shine
      if (i > 12) {
        if (land.random() < 0.6) land.put(px, py, color, 0)
        else land.put(px, py, hues, 0.96)
        continue
      }
      ;[
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].forEach(([dx, dy]) =>
        land.put(px + dx, py + dy, dx || dy ? hues : color, dx || dy ? 0.9 : 0)
      )
    }
  }
  const disc = ({ x, y, r }, tones, seas) => {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r + r * 0.6) continue
        const sea = seas && noise((dx + 40) / 4, (dy + 40) / 4) > 0.6
        const t = 0.86 - (dx + dy) / r / 7 - (sea ? 0.34 : 0)
        land.put(x + dx, y + dy, tones, clamp(t, 0, 0.99), 0.4)
      }
    }
  }
  if (moon) disc(moon, airy(ramp('a8a890 ccc8a8 e8e2c0 fbf6dc fffdf0')), true)
  if (sun) disc(sun, airy(ramp('ffb868 ffcf80 ffe49c fff2bc fffce0')))

  if (storm) {
    // low clouds over the whole sky
    ;[
      [60, 46, 300, 50],
      [330, 38, 340, 46],
      [590, 48, 300, 52],
      [190, 70, 260, 34],
      [470, 72, 280, 36],
    ].forEach(([x, y, wide, tall], i) =>
      land.cloud(x, y, wide, tall, 0.04 + i * 0.03, 0.5)
    )
  } else {
    land.streaks(6, 46, { much: 0.44 })
    land.cloud(sun || moon ? 566 : 498, 76, 190, sun || moon ? 50 : 62, 0.1)
    land.cloud(140, 62, 150, 42, 0.12)
    land.cloud(318, 76, 120, 22, 0.34)
    land.cloud(20, 78, 110, 24, 0.3)
    land.cloud(630, 74, 90, 30, 0.24)
  }

  // ---- far away ----
  land.range(
    [
      [36, 48, 0.85],
      [150, 50, 0.8],
      [290, 46, 0.85],
      [440, 42, 0.8],
      [560, 52, 0.9],
      [636, 44, 0.85],
    ],
    0.42
  )
  land.range(
    [
      [92, 56, 1],
      [250, 54, 1],
      [384, 24, 0.95],
      [508, 50, 1],
      [606, 56, 1],
    ],
    0.16
  )
  land.hill(80, 0.36, 3, 20, [178, 70])
  land.castle(178, 72, 0.26)
  land.hill(90, 0.18, 11, 16)
  land.wood(88, 8, 0.24, 11, 2)
  land.wood(93, 11, 0.1, 16, 2.4)
  land.floor(HORIZON + 7, HORIZON + 22)
  land.wood(99, 13, 0, 22, 2.8)
  land.meadow()

  // ---- the path, winding down from the wood ----
  const bends = curve(
    [
      [328, 92],
      [326, 102],
      [314, 122],
      [330, 146],
      [350, 176],
      [338, 216],
      [324, 256],
      [320, 370],
    ],
    10
  )
  const pathAt = (y) => {
    const i = bends.findIndex(([, py]) => py > y)
    const [[ax, ay], [bx, by]] = [bends[Math.max(0, i - 1)], bends[i]]
    return ax + ((bx - ax) * (y - ay)) / (by - ay || 1)
  }
  const middle = Array.from({ length: H }, (_, y) => pathAt(Math.max(93, y)))
  const onPath = (x, y) => {
    const half = 3.5 + clamp((y - 98) / 262) ** 0.85 * 33
    return 1 - Math.abs(x - middle[clamp(y, 0, H - 1)]) / half
  }
  const pebble = airy(WALLS.stone)
  land.rows(HORIZON + 12, H, (x, y) => {
    const close = land.near(y)
    // the grass eats into its edges, in lobes that lie at a slant
    const size = 2.5 + close * 6
    const [u, v] = [x + y * 0.7, y - x * 0.5]
    const ragged =
      (noise(u / size, v / size) - 0.5) * 0.34 +
      (noise(u / 1.8 + 30, v / 1.8) - 0.5) * 0.14
    const way = onPath(x, y)
    if (way + ragged < 0.12) return null
    // two ruts worn by wagons, and stones pressed into the earth
    const rut = Math.abs(Math.abs(x - middle[y]) - close * 17) < 1 + close * 2
    const grit = 1.4 + close * 1.3
    const stones = noise(u / grit, v / grit) > 0.9
    if (stones && way > 0.2) return [pebble, 0.5 + noise(x, y) * 0.3, 0.3]
    const [colors, t, dither] = land.trodden(x, y, way + ragged < 0.24)
    return [colors, clamp(t - (rut ? 0.12 : 0), 0, 0.99), dither]
  })
  land.growth(700, (x, y) => onPath(x, y) > -0.1)

  // ---- the ruins on both sides, and what lies about ----
  const stand = (sprite, x, y, shade) => {
    land.shadow(x + Math.round(shade * 0.5), y - 2, shade, shade * 0.24, 0.6)
    land.stand(sprite, x, y)
  }
  stand(column(28, 7, true, 5), 46, 120, 13)
  stand(column(26, 7, true, 8), 590, 118, 13)
  land.bush(101, 110, 8)
  land.bush(266, 115, 6)
  land.bush(530, 113, 9)
  stand(drum(), 606, 162, 22)
  stand(column(104, 15, false, 3), 25, 186, 26)
  stand(column(72, 15, true, 6), 628, 192, 26)
  land.bush(58, 191, 12)
  stand(rock(11, 2), 66, 231, 17)
  stand(rock(10, 7), 576, 230, 16)
  stand(rock(5, 9), 224, 108, 8)
  land.bush(14, 300, 20, 3)
  land.bush(628, 318, 22, 3)
  return land.sprite()
}
export const BATTLEFIELDS = Object.keys(SKIES)
export const SUN = SKIES.dusk.sun
export const MOON = SKIES.night.moon
