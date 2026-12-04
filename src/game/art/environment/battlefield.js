import { HD } from '../../hd'
import {
  PixelCanvas,
  clamp,
  fractal,
  hash,
  mix,
  noise,
  seeded,
  tone,
} from './canvas'
import { drawSky, drawStars, drawDisc, drawCloud, drawRange } from './sky'
import { broadleaf, conifer, bareTree, bush } from './foliage'
import { boulder, pillar } from './stone'
import { tallGrass, crystal } from './props'
import { STORM } from './biomes'

// The battle backdrop of a biome: a clearing between old ruins at the edge of the woods, the same
// trees, stones and colors as on the map, with mountains and the sky behind. It is as wide as the
// screen, the 320 wide battle layout starts at HD.OFFSET_X

// where the ground starts, in layout units
export const HORIZON = 66

const TREES = { broadleaf, conifer, bareTree }

// Draws the backdrop with every art pixel `size` screen pixels big
export const drawBattlefield = (biome, size, stormy = false) => {
  // art pixels per layout unit, for everything placed below in layout units
  const k = HD.ZOOM / size
  const W = Math.ceil(HD.VIEW_W * k)
  const H = Math.ceil(240 * k)
  const px = (x) => (x + HD.OFFSET_X) * k
  const low = Math.round(HORIZON * k)
  const r = seeded(77)
  const canvas = new PixelCanvas(W, H)
  const sky = stormy ? STORM : biome.sky
  const air = sky.colors[sky.colors.length - 2]

  drawSky(canvas, sky.colors, low)
  if (sky.stars) drawStars(canvas, sky.stars, low * 0.8, 0xffffffff, r)
  if (sky.sun)
    drawDisc(
      canvas,
      Math.round(px(sky.sun.x)),
      Math.round(sky.sun.y * k),
      Math.round(sky.sun.r * k),
      sky.sun.colors,
      sky.stars
    )
  for (const [x, y, w, h] of [
    [56, 40, 96, 22],
    [214, 34, 130, 26],
    [330, 46, 80, 16],
    [140, 50, 60, 10],
    [-24, 50, 70, 14],
  ])
    drawCloud(canvas, px(x), Math.round(y * k), w * k, h * k, sky.clouds, r)

  // far mountains, and a nearer, greener range of hills in front of them
  const peaks = (list, high) => list.map(([x, h]) => [px(x), h * high * k])
  drawRange(
    canvas,
    low,
    peaks(
      [
        [-40, 0.8],
        [30, 1.05],
        [96, 0.7],
        [150, 1],
        [196, 1.3],
        [262, 0.85],
        [330, 1.1],
      ],
      34
    ),
    sky.hills,
    5,
    0.45
  )

  // the woods: rows of trees, the far ones smaller and fading into the air
  const woods = Object.values(biome.trees)
  const row = (footY, tall, count, haze, gap) => {
    for (let i = 0; i <= count; i++) {
      const x = ((i + (r() - 0.5) * 0.7) / count) * W
      // the middle stays open, so the mountains show
      const off = Math.abs(x - W / 2) / (W / 2)
      if (off < gap) continue
      const { kind, ...colors } = woods[Math.floor(r() * woods.length)]
      const h = Math.round(tall * k * (0.8 + r() * 0.35) * (0.8 + off * 0.35))
      const w = Math.round(
        h * { broadleaf: 0.8, conifer: 0.52, bareTree: 0.8 }[kind]
      )
      const tree = TREES[kind](i + 3 + count, colors, { w, h })
      const y = footY * k - h + r() * 2
      canvas.blit(tree, x - w / 2, y, r() < 0.4, air, haze)
    }
  }
  const { leaves } = biome.trees[biome.trees.dark.leaves ? 'dark' : 'pine']
  // undergrowth between the trunks, down to the edge of the field
  const thicket = (footY, tall, step, haze) => {
    for (let x = -4; x < W + 4; x += step) {
      const h = Math.round(tall * k * (0.8 + r() * 0.5))
      const art = bush(Math.round(x) + 90, { leaves }, { w: h * 2, h })
      canvas.blit(art, x - h, footY * k - h + 1, r() < 0.5, air, haze)
    }
  }
  row(HORIZON + 1, 26, 34, 0.55, 0)
  thicket(HORIZON + 1, 13, 7, 0.45)
  row(HORIZON + 3, 40, 20, 0.3, 0.2)
  row(HORIZON + 4, 64, 13, 0.1, 0.5)
  thicket(HORIZON + 3, 9, 6, 0.15)

  // the ground, seen at a slant: patches and blades of grass get bigger toward the front. The fight
  // has worn a clearing of bare earth into it
  const { grass, dirt } = biome
  const bare = new Uint8Array(W * H)
  for (let y = low; y < H; y++) {
    const t = (y - low) / (H - low)
    const z = 1 / (t + 0.16)
    for (let x = 0; x < W; x++) {
      const u = ((x - W / 2) / k) * z * 0.016
      const blade = hash(x, (y + hash(x, 1) * 5) >> 2) - 0.5
      let g = 2.9 + (fractal(u + 9, z * 1.7, 4, 4) - 0.5) * 4.4 + blade * 0.5
      // the shade of the woods on the far grass
      if (t < 0.12) g -= (1 - t / 0.12) * 1.6
      let c = tone(grass, clamp(g, 1, 4.4))
      const cx = ((x - W / 2) / k - 2) / 138
      const cy = (y / k - 136) / 35
      const ring =
        Math.hypot(cx, cy) + (fractal(x / k / 15, y / k / 5, 9) - 0.5) * 0.75
      if (ring < 0.86) {
        bare[y * W + x] = 1
        let d =
          3.1 - ring * 1.3 + (fractal(x / k / 18, y / k / 4, 12) - 0.5) * 2.2
        if (ring > 0.81) d = 1
        if (hash(x >> 1, y, 5) < 0.03) d -= 1
        c = tone(dirt, clamp(d, 0.5, 4))
      }
      canvas.set(x, y, c)
    }
  }

  // everything standing on the ground, the far things first
  const things = []
  const put = (x, y, art, flip) => things.push([x, y, art, flip])
  const far = (y) => 0.45 + ((y - HORIZON) / 100) * 0.75
  const ruins = { stone: biome.stone, leaves: biome.grass }
  const column = (x, y, tall, broken, seed) =>
    put(
      x,
      y,
      pillar(seed, ruins, {
        w: Math.round(tall * k * 0.36),
        h: Math.round(tall * k),
        broken,
      })
    )
  column(-30, 122, 88, false, 2)
  column(8, 84, 44, true, 3)
  column(350, 126, 70, true, 4)
  column(312, 82, 52, false, 5)
  column(336, 78, 30, true, 6)
  for (let i = 0; i < 150; i++) {
    const y = HORIZON + 3 + r() ** 1.3 * 120
    const x = -54 + r() * 428
    const cx = (x - 162) / 138
    const cy = (y - 136) / 35
    if (Math.hypot(cx, cy) < 1.02) continue
    const s = far(y) * k * 1.15
    const roll = r()
    const box = (w, h) => ({
      w: Math.max(6, Math.round(w * s)),
      h: Math.max(5, Math.round(h * s)),
    })
    if (roll < 0.07)
      put(
        x,
        y,
        boulder(i, { rock: biome.rock, moss: biome.grass }, box(17, 13))
      )
    else if (roll < 0.16 && s > 0.75)
      put(x, y, bush(i, { leaves }, box(22, 15)))
    else if (roll < 0.26 && biome.crystal)
      put(x, y, crystal(i, biome.crystal, box(15, 21)))
    else
      put(
        x,
        y,
        tallGrass(i, biome.grass, roll > 0.72 && biome.flowers, box(13, 11))
      )
  }
  // a few stones lying in the clearing
  for (let i = 0; i < 12; i++)
    put(
      40 + r() * 240,
      112 + r() * 50,
      boulder(
        i + 50,
        { rock: biome.rock },
        { w: 4 + Math.round(r() * 3), h: 4 }
      )
    )
  things
    .sort((a, b) => a[1] - b[1])
    .forEach(([x, y, art, flip]) => {
      // its shadow on the ground
      const half = art.w * 0.5
      for (let j = -2; j <= 2; j++)
        for (let i = -half; i < half * 1.5; i++) {
          if (((i - half * 0.25) / (half * 1.25)) ** 2 + (j / 2.6) ** 2 > 1)
            continue
          const sx = Math.round(px(x) + i)
          const sy = Math.round(y * k + j)
          const c = canvas.get(sx, sy)
          if (c) canvas.set(sx, sy, mix(c, grass[0], 0.3))
        }
      const t = clamp((y - HORIZON) / 60)
      canvas.blit(
        art,
        px(x) - half,
        y * k - art.h + 1,
        flip,
        air,
        0.3 * (1 - t)
      )
    })
  // grass leaning over the clearing's edge
  for (let y = low + 2; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++)
      if (bare[y * W + x] && !bare[(y - 1) * W + x] && noise(x / 2, y, 3) > 0.4)
        canvas.stamp(x, y - 1, ['5', '4'], grass, 2)
  return canvas
}
