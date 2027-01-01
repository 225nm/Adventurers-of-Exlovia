import { TonePainting, RAMPS, clamp } from './tones'
import { noise } from './landscape'
import { grain, line } from './beasts'

// The guardians of old places: golems of stone and knights in black plate. They face right, and colors
// replaces ramps for recolored kin and bosses, like the beasts in beasts.js

// A golem: boulders held together by the light of its runes, one great fist ahead of it
export const golemSprite = (colors) => {
  const p = new TonePainting(132, 118, 6)
  const { stone, rune, moss, rough } = {
    stone: RAMPS.grey,
    rune: RAMPS.ice,
    moss: RAMPS.green,
    rough: 1,
    ...colors,
  }
  // a boulder with flat faces: facets are lines where two faces meet, light on one side of them
  const boulder = (shape, light, facets = [], round = 6) =>
    p.form(stone, shape, {
      smooth: false,
      light,
      round,
      amt: 0.42,
      shadow: 0.34,
      folds: facets.flatMap(([path, change = 0.18]) => [
        [change, 2.2, path],
        [
          -change * 1.1,
          1.4,
          path
            .split(' ')
            .map((point) => {
              const [x, y] = point.split(',').map(Number)
              return `${x + 2},${y + 1.6}`
            })
            .join(' '),
        ],
      ]),
    })
  // light shining out of a crack
  const glow = (path, t = 0.72) => {
    p.tone(-0.3, 1.8, path)
    p.line(rune, t, path)
  }
  const crack = (path) => p.line(stone, 0.04, path)

  // ---- the far side ----
  boulder('84,30 96,28 104,36 102,48 90,50 82,42', 0.34)
  boulder('92,46 104,46 108,56 104,64 94,62', 0.28)
  boulder('90,62 104,58 116,64 120,76 114,88 100,90 90,82 88,70', 0.36, [
    ['104,60 102,74 110,87', 0.12],
  ])
  glow('96,68 100,72 98,78', 0.5)
  boulder('66,76 82,74 86,88 80,96 68,94', 0.3)
  boulder('66,92 84,90 92,100 94,111 64,111', 0.36, [
    ['82,92 84,102 92,104', 0.12],
  ])
  // ---- the body: a broad chest over a narrow waist ----
  boulder('46,68 76,66 80,78 70,86 52,86 44,78', 0.34, [
    ['60,68 62,78 58,85', 0.1],
  ])
  boulder(
    '32,34 44,20 64,14 84,20 94,34 90,52 78,66 60,72 44,66 34,52',
    0.48,
    [
      ['46,22 52,36 42,54', 0.16],
      ['84,24 78,36 84,54', 0.14],
      ['52,36 66,32 78,36', 0.14],
      ['50,62 62,58 76,62', 0.12],
    ],
    10
  )
  // the heart: a rune of light in a dark hollow
  p.form(stone, '66,32 76,36 80,46 74,56 64,58 56,52 54,42 58,35', {
    light: 0.02,
    round: 3,
    amt: 0.3,
    shadow: 0.1,
  })
  p.form(rune, '67,35 74,39 76,46 71,53 64,55 59,50 57,43 60,38', {
    light: 0.46,
    round: 5,
    amt: -0.1,
    shadow: 0.3,
  })
  p.form(rune, '66,38 71,45 66,53 61,45', {
    smooth: false,
    light: 0.94,
    round: 2,
    amt: 0.1,
    shadow: -0.1,
  })
  glow('56,40 50,36 47,30')
  glow('78,48 84,50 87,46', 0.6)
  glow('62,58 60,64 64,69', 0.6)
  // ---- the near leg ----
  boulder('40,78 58,76 62,88 56,98 40,98 36,88', 0.44, [
    ['48,78 50,88 46,97', 0.12],
  ])
  boulder('34,94 58,92 66,102 68,111 30,111 30,102', 0.52, [
    ['54,94 56,103 66,105', 0.14],
  ])
  crack('40,104 44,106 43,110')
  crack('52,105 53,110')
  // ---- the head, sunk between the shoulders ----
  boulder('68,16 72,6 84,2 96,6 100,16 96,26 84,29 72,26', 0.56, [
    ['74,8 82,11 92,8', 0.16],
  ])
  p.form(stone, '78,15 100,13 100,19 80,20', {
    smooth: false,
    light: 0.02,
    round: 1,
    amt: 0.1,
    shadow: 0.2,
  })
  p.form(stone, '74,13 82,9 94,8 102,12 101,15 90,14 80,17', {
    smooth: false,
    light: 0.64,
    round: 2,
    amt: 0.3,
    shadow: 0.2,
  })
  p.line(rune, 0.78, '82,18 87,17')
  p.line(rune, 0.78, '93,16 97,16')
  p.dot(rune, 0.99, '84,17 85,17 86,17 94,16 95,16')
  crack('84,24 90,23 95,24')
  // ---- the near shoulder and arm ----
  boulder('24,48 42,46 46,58 42,70 28,70 20,60', 0.42)
  boulder(
    '14,42 16,28 28,16 42,16 52,26 52,40 42,50 24,52',
    0.56,
    [
      ['30,18 34,30 24,48', 0.18],
      ['34,30 44,30 51,36', 0.14],
    ],
    8
  )
  // stones jutting from it
  boulder('20,28 18,14 30,20', 0.58, [], 3)
  boulder('32,18 36,4 44,18', 0.62, [], 3)
  glow('28,30 34,36 30,42 36,46')
  p.dot(rune, 0.99, '34,36 30,42')
  // the forearm, and the fist with its fingers
  boulder(
    '10,70 20,60 40,60 50,70 50,86 38,94 18,92 8,82',
    0.54,
    [
      ['22,62 24,76 16,90', 0.18],
      ['24,76 38,74 49,78', 0.14],
    ],
    8
  )
  glow('30,64 36,68 33,73 40,80', 0.7)
  boulder('14,90 28,84 46,86 54,94 52,106 42,112 22,112 12,104', 0.6, [
    ['28,86 30,96 26,110', 0.1],
  ])
  ;['24,98 25,111', '33,97 34,111', '43,96 43,111'].forEach(crack)
  p.tone(0.16, 1.4, '18,94 30,90 46,91')
  // the grain of the stone
  grain(
    p,
    stone,
    (x, y) =>
      ((noise(x / 4, y / 3) - 0.5) * 0.16 +
        (noise(x / 1.5, y / 1.5) - 0.5) * 0.12) *
      rough
  )
  // moss on everything that faces the sky
  p.px.forEach((q, i) => {
    if (!q || q.ramp !== stone) return
    const [x, y] = [i % p.w, Math.floor(i / p.w)]
    let open = 0
    while (open < 7 && y - open - 1 >= 0 && p.px[i - (open + 1) * p.w]) open++
    const patch = noise(x / 6 + 3, 2) * 0.7 + noise(x / 2, y / 2) * 0.5
    if (open < 7 && patch * 7 - 2.2 > open) {
      q.ramp = moss
      q.t = clamp(q.t + 0.02, 0.2, 0.8)
    }
  })
  return p.sprite(58)
}

// A black knight: heavy plate under a torn cape, a horned helm with a light in its visor, and a
// greatsword held ready. crown: a king's crown in place of the horns
export const knightSprite = (colors) => {
  const p = new TonePainting(136, 122, 16)
  const { plate, cape, trim, blade, edge, glow, gem, crown } = {
    plate: RAMPS.hood,
    cape: RAMPS.red,
    trim: RAMPS.brass,
    blade: RAMPS.steel,
    edge: null,
    glow: ['#ff4a2e', '#ffd8a0'],
    gem: RAMPS.red,
    crown: false,
    ...colors,
  }
  // ---- the cape, blown back and torn ----
  p.form(
    cape,
    '50,30 38,36 30,48 20,62 8,74 2,84 11,82 7,91 18,87 17,96 28,89 33,97 40,88 50,90 56,66',
    {
      smooth: false,
      light: 0.42,
      round: 4,
      amt: 0.26,
      folds: [
        [0.24, 2.6, '44,38 32,56 12,80'],
        [-0.26, 2.2, '48,42 38,62 20,86'],
        [0.2, 2.2, '52,48 44,68 33,90'],
        [-0.22, 2, '54,56 50,72 44,88'],
      ],
    }
  )
  const sabaton = (x, light) => {
    p.form(
      plate,
      `${x},84 ${x + 10},84 ${x + 13},88 ${x + 22},91 ${x + 25},94 ${x - 2},94 ${x - 1},89`,
      { smooth: false, light, round: 2.6, amt: 0.34 }
    )
    p.line(plate, light - 0.3, `${x + 9},86 ${x + 10},92`)
    p.line(plate, light - 0.3, `${x + 14},89 ${x + 15},93`)
    p.line(trim, light + 0.12, `${x - 1},84 ${x + 10},84`)
  }
  // ---- the far leg ----
  p.limb(plate, '64,62 74,72', [8, 6.6], { light: 0.32 })
  p.limb(plate, '74,72 78,80 78,88', [6.2, 5.8, 4.4], { light: 0.34 })
  sabaton(74, 0.38)
  p.form(plate, '68,70 74,66 81,69 82,76 76,80 70,77', {
    light: 0.44,
    round: 4,
    amt: 0.36,
  })
  p.dot(trim, 0.7, '76,72 76,73')
  // ---- the far arm ----
  p.limb(plate, '72,38 82,46 79,54', [6, 5.4, 4.6], { light: 0.32 })
  p.form(plate, '66,32 74,27 84,31 88,40 82,44 72,40', {
    light: 0.38,
    round: 5,
    amt: 0.36,
  })
  p.line(trim, 0.48, '72,41 82,45 88,41')
  // ---- the near leg ----
  p.limb(plate, '54,64 43,74', [8.8, 7], { light: 0.44 })
  p.limb(plate, '43,74 39,82 38,88', [6.8, 6.2, 4.8], { light: 0.48 })
  sabaton(33, 0.54)
  p.form(plate, '35,72 42,67 50,71 50,79 43,83 36,79', {
    light: 0.56,
    round: 5,
    amt: 0.4,
  })
  p.line(trim, 0.6, '37,80 43,82 49,79')
  p.dot(trim, 0.86, '42,74 42,75 43,74')
  // ---- cloth and plates at the waist ----
  p.form(cape, '54,58 68,58 72,74 67,72 64,84 59,76 54,80', {
    smooth: false,
    light: 0.46,
    round: 3,
    amt: 0.26,
    folds: [
      [0.2, 1.8, '60,62 60,74'],
      [-0.2, 1.6, '65,62 66,74'],
    ],
  })
  p.form(plate, '42,57 57,58 57,70 50,77 40,71', {
    smooth: false,
    light: 0.5,
    round: 5,
    amt: 0.36,
    folds: [[-0.24, 1.3, '41,65 49,67 57,65']],
  })
  p.line(trim, 0.6, '40,71 50,77 57,70')
  p.form(plate, '66,58 76,57 80,66 74,72 67,68', {
    smooth: false,
    light: 0.38,
    round: 4,
    amt: 0.34,
  })
  p.line(trim, 0.5, '67,68 74,72 80,66')
  // ---- the cuirass ----
  p.form(plate, '42,36 52,29 66,29 77,35 78,46 73,58 46,59 41,48', {
    light: 0.48,
    round: 10,
    amt: 0.38,
    folds: [
      [0.24, 2.6, '68,33 69,42 66,50'],
      [-0.24, 1.6, '72,36 72,46 68,55'],
      [-0.2, 1.4, '48,51 60,54 73,50'],
      [0.14, 2, '52,35 50,44'],
    ],
  })
  p.line(trim, 0.58, '54,31 60,38 69,38 75,34')
  p.form(gem, '64,39 67,43 64,48 61,43', {
    smooth: false,
    light: 0.66,
    round: 2,
    amt: 0.4,
  })
  p.form(RAMPS.leather, '45,56 74,55 75,60 45,61', {
    smooth: false,
    light: 0.38,
    round: 2,
  })
  p.form(trim, '59,54 66,54 67,61 59,62', {
    smooth: false,
    light: 0.62,
    round: 2,
  })
  // ---- the greatsword ----
  const [hx, hy] = [78, 50]
  const [ux, uy] = [0.53, -0.848]
  const at = (d, s = 0) => [hx + ux * d - uy * s, hy + uy * d + ux * s]
  p.limb(RAMPS.leather, line([at(-13), at(6)]), [1.8, 1.8], { light: 0.44 })
  p.form(
    blade,
    line([at(7, -4.6), at(50, -3.8), at(61), at(50, 3.8), at(7, 4.6)]),
    { smooth: false, light: 0.56, round: 2, amt: 0.1 }
  )
  p.tone(0.34, 2, line([at(9, -2.6), at(56, -1.8)]))
  p.tone(-0.3, 2, line([at(9, 2.8), at(55, 1.8)]))
  p.line(blade, 0.16, line([at(10), at(40)]))
  if (edge) {
    p.line(edge, 0.8, line([at(10, -4), at(50, -3.2), at(60)]))
    p.dot(
      edge,
      0.98,
      line([at(18), at(25), at(32)].map((q) => q.map(Math.round)))
    )
  }
  p.form(
    trim,
    line([at(4, -12), at(8, -10), at(8, 10), at(4, 12), at(3, 6), at(3, -6)]),
    { smooth: false, light: 0.58, round: 2, amt: 0.4 }
  )
  p.form(gem, line([at(9), at(6, 2.4), at(3), at(6, -2.4)]), {
    smooth: false,
    light: 0.7,
    round: 1.6,
    shadow: 0.1,
  })
  p.limb(trim, line([at(-14), at(-13.9)]), [2.8, 2.8], { light: 0.6 })
  // both gauntlets on the grip
  p.limb(plate, line([at(1, 2), at(1, -2)]), [3.8, 3.8], { light: 0.42 })
  // ---- the near arm ----
  p.limb(plate, '46,42 52,55 62,58', [6.6, 6, 5], { light: 0.46 })
  p.form(plate, '47,50 53,47 58,52 57,59 51,61 46,57', {
    light: 0.54,
    round: 4,
    amt: 0.38,
  })
  p.limb(plate, '60,58 70,59', [5.4, 4.6], {
    light: 0.52,
    bands: [[0.2, 0.08, -0.16]],
  })
  p.line(trim, 0.6, '60,53 61,58 60,63')
  p.limb(plate, line([at(-8, 1.6), at(-8, -2)]), [4.4, 4.2], { light: 0.6 })
  p.line(plate, 0.14, line([at(-6.6, -4), at(-6.6, 1)]))
  p.line(plate, 0.14, line([at(-9.4, -4), at(-9.4, 1)]))
  // ---- the near pauldron: three plates, each with its edge, and a spike ----
  p.form(plate, '34,45 46,49 58,44 58,50 47,56 35,52', {
    smooth: false,
    light: 0.44,
    round: 3,
    amt: 0.36,
  })
  p.line(trim, 0.52, '35,52 47,56 58,50')
  p.form(plate, '40,30 34,14 49,26', {
    smooth: false,
    light: 0.56,
    round: 3,
    amt: 0.4,
  })
  p.form(plate, '32,42 34,32 44,25 55,28 60,38 57,45 46,49 35,47', {
    light: 0.56,
    round: 8,
    amt: 0.42,
    folds: [
      [0.28, 3, '39,35 45,31 51,31'],
      [-0.2, 1.3, '34,42 46,44 58,40'],
    ],
  })
  p.line(trim, 0.64, '34,47 46,49 57,45 60,39')
  p.dot(trim, 0.9, '37,45 46,46 55,42')
  // ---- the helm ----
  ;[
    '58,10 50,10 42,16 36,24',
    '58,13 51,15 46,22 42,31',
    '60,8 52,5 43,8 35,13',
  ].forEach((lock, i) =>
    p.lock(cape, lock, 3.6, {
      light: 0.5 + i * 0.05,
      shine: 0.26,
      at: 0.4,
      shadow: 0.16,
    })
  )
  const horn = (path, light) =>
    p.lock(RAMPS.cream, path, 4, { light, shine: 0.2, at: 0.3, shadow: 0.1 })
  if (!crown) horn('72,6 82,2 87,-7 84,-15', 0.4)
  p.form(
    plate,
    '56,20 57,10 64,3 74,2 82,7 85,15 84,22 80,30 72,33 62,31 57,26',
    {
      light: 0.52,
      round: 7,
      amt: 0.4,
      folds: [
        [0.26, 2.4, '63,9 69,6 76,8'],
        [-0.2, 1.4, '60,22 64,29'],
      ],
    }
  )
  // the visor: a slit under a brow, split by a guard over the nose, the jaw a wedge
  p.form(plate, '67,15 86,13 86,17 68,19', {
    smooth: false,
    light: 0.01,
    round: 1,
    amt: 0.02,
    shadow: 0.2,
  })
  p.color(glow[0], '72,16 73,16 74,17 75,17 81,16 82,16 83,15 84,15')
  p.color(glow[1], '74,16 75,16 82,15')
  p.form(plate, '66,20 78,19 87,18 86,25 80,32 72,33 67,28', {
    smooth: false,
    light: 0.56,
    round: 4,
    amt: 0.36,
    folds: [[0.24, 1.6, '78,20 79,31']],
  })
  p.form(plate, '77,12 80,12 80,22 78,22', {
    smooth: false,
    light: 0.66,
    round: 1.4,
    amt: 0.3,
    shadow: 0.1,
  })
  p.dot(plate, 0.03, '72,24 72,27 75,25 75,28 81,24 81,27 84,23')
  p.line(trim, 0.66, '64,14 70,13 78,12 86,11')
  p.line(trim, 0.54, '71,12 70,6 72,2')
  if (crown) {
    p.form(
      trim,
      '55,10 53,-2 60,4 62,-7 69,1 74,-8 78,1 86,-4 85,9 72,6 62,8',
      { smooth: false, light: 0.62, round: 3, amt: 0.4, shadow: 0.34 }
    )
    p.dot(gem, 0.7, '62,3 63,3 62,4 63,4 73,1 74,1 73,2 74,2 82,3 82,4')
    p.dot(gem, 0.98, '62,3 73,1')
  } else horn('61,9 52,2 50,-8 55,-15', 0.52)
  return p.sprite(56)
}

// Recolored kin and the fallen king
export const crystalGolemSprite = () =>
  golemSprite({
    stone: RAMPS.crystal,
    rune: RAMPS.plum,
    moss: RAMPS.ice,
    rough: 0.5,
  })
export const magmaGolemSprite = () =>
  golemSprite({ stone: RAMPS.brown, rune: RAMPS.fire, moss: RAMPS.scarlet })
export const bossKingSprite = () =>
  knightSprite({
    plate: RAMPS.grey,
    cape: RAMPS.purple,
    gem: RAMPS.azure,
    edge: RAMPS.ice,
    glow: ['#6ed8ff', '#f0feff'],
    crown: true,
  })
