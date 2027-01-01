import { TonePainting, RAMPS, clamp } from './tones'
import { noise } from './landscape'
import { grain, line } from './beasts'

// The guardians of old places: golems of stone and knights in black plate. They face right, and colors
// replaces ramps for recolored kin and bosses, like the beasts in beasts.js

// A golem: a colossus cut from stone by a forgotten mason, with the light of its runes in the carvings.
// It stands on guard, one fist raised. shards grow out of its shoulders and arms, veins are cracks with
// light in them
export const golemSprite = (colors) => {
  const p = new TonePainting(140, 132, 22)
  const { stone, rune, moss, rough, shards, veins } = {
    stone: RAMPS.grey,
    rune: RAMPS.ice,
    moss: RAMPS.green,
    rough: 1,
    shards: null,
    veins: false,
    ...colors,
  }
  // A cut block: its outline, and the flat planes that fill it, each with its own light
  const block = (outline, planes) => {
    p.form(stone, outline, {
      smooth: false,
      light: planes[0][1],
      amt: 0,
      shadow: 0.36,
    })
    planes.forEach(([shape, light]) =>
      p.form(stone, shape, {
        smooth: false,
        light,
        round: 1.7,
        amt: 0.2,
        shadow: 0,
      })
    )
  }
  const crack = (path, t = 0.06) => p.line(stone, t, path)
  // light in a carved groove
  const carve = (path, t = 0.72) => {
    p.tone(-0.22, 2, path)
    p.line(rune, t, path)
  }
  const shard = (shape, ridge, light = 0.6) => {
    p.form(shards, shape, { smooth: false, light, round: 3, amt: 0.34 })
    p.line(shards, 0.95, ridge)
  }

  // ---- the far arm, its fist raised ----
  block('90,40 104,38 108,52 98,58 90,52', [
    ['90,40 104,38 108,52 98,58 90,52', 0.26],
  ])
  block('93,50 104,46 118,42 124,52 116,62 102,66 93,60', [
    ['93,50 104,46 118,42 120,50 106,54 95,56', 0.48],
    ['95,56 106,54 120,50 124,52 116,62 102,66 93,60', 0.28],
  ])
  block('108,30 118,24 128,28 132,38 128,49 116,53 108,46', [
    ['108,30 118,24 128,28 119,34', 0.6],
    ['108,30 119,34 119,52 116,53 108,46', 0.46],
    ['119,34 128,28 132,38 128,49 119,52', 0.28],
  ])
  crack('121,38 130,35')
  crack('121,43 130,41')
  crack('121,48 128,46')
  block('82,20 96,13 109,20 112,34 102,43 86,38', [
    ['82,20 96,13 109,20 97,25', 0.62],
    ['82,20 97,25 99,41 86,38', 0.44],
    ['97,25 109,20 112,34 102,43 99,41', 0.28],
  ])
  // ---- the far leg, a step ahead ----
  block('68,62 86,62 95,73 92,84 77,84', [
    ['68,62 86,62 87,83 77,84', 0.34],
    ['86,62 95,73 92,84 87,83', 0.22],
  ])
  block('77,82 89,76 99,82 103,101 78,101', [
    ['77,82 89,87 90,101 78,101', 0.46],
    ['77,82 89,76 99,82 89,87', 0.64],
    ['89,87 99,82 103,101 90,101', 0.26],
  ])
  block('75,101 92,97 110,101 112,110 75,110', [
    ['75,101 92,97 110,101 95,104', 0.6],
    ['75,101 95,104 95,110 75,110', 0.4],
    ['95,104 110,101 112,110 95,110', 0.25],
  ])
  // ---- the waist ----
  block('48,48 82,48 79,62 51,62', [
    ['48,48 65,48 65,62 51,62', 0.34],
    ['65,48 82,48 79,62 65,62', 0.2],
  ])
  crack('50,55 65,57 81,54', 0.02)
  // ---- the near leg ----
  block('42,64 62,64 64,80 42,84', [['42,64 62,64 64,80 42,84', 0.32]])
  block('37,86 50,80 64,86 69,101 36,101', [
    ['37,86 53,89 54,101 36,101', 0.5],
    ['53,89 64,86 69,101 54,101', 0.3],
  ])
  block('36,78 49,71 64,77 63,87 52,94 38,88', [
    ['36,78 49,71 64,77 52,81', 0.8],
    ['36,78 52,81 52,94 38,88', 0.54],
    ['52,81 64,77 63,87 52,94', 0.32],
  ])
  block('32,101 54,96 73,101 75,110 32,110', [
    ['32,101 54,96 73,101 56,104', 0.72],
    ['32,101 56,104 56,110 32,110', 0.48],
    ['56,104 73,101 75,110 56,110', 0.28],
  ])
  // ---- slabs hanging from the hips ----
  block('75,58 87,58 94,68 88,76 76,76', [
    ['75,58 87,58 86,76 76,76', 0.38],
    ['87,58 94,68 88,76 86,76', 0.24],
  ])
  block('36,68 43,58 59,58 59,76 48,81 37,77', [
    ['43,58 59,58 59,64 41,62', 0.72],
    ['41,62 59,64 59,76 48,81 37,77 36,68', 0.5],
  ])
  block('57,57 77,57 77,80 70,84 57,82', [
    ['57,57 77,57 77,62 57,62', 0.7],
    ['57,62 70,62 70,84 57,82', 0.52],
    ['70,62 77,62 77,80 70,84', 0.3],
  ])
  carve('63,66 67,71 63,76 59,71 63,66', 0.68)
  // ---- the chest ----
  block('36,26 52,14 80,14 96,24 92,42 80,53 50,53 38,42', [
    ['36,26 52,14 80,14 96,24 68,31', 0.74],
    ['36,26 68,31 67,53 50,53 38,42', 0.5],
    ['68,31 96,24 92,42 80,53 67,53', 0.32],
  ])
  crack('38,43 50,46 67,47', 0.16)
  crack('68,47 84,45 92,40', 0.06)
  carve('61,40 55,39 55,34')
  carve('75,39 82,37 82,33', 0.66)
  carve('68,48 68,54', 0.62)
  p.form(stone, '68,30 76,39 68,49 60,39', {
    smooth: false,
    light: 0.06,
    amt: 0,
    shadow: 0.1,
  })
  p.form(rune, '68,33 73,39 68,46 63,39', {
    smooth: false,
    light: 0.7,
    round: 2.4,
    amt: 0.3,
    shadow: 0,
  })
  p.dot(rune, 0.99, '67,38 67,39 68,39 68,40')
  // ---- the head: a carved helm, sunk between the shoulders ----
  block('58,15 72,8 90,10 95,21 76,28 60,24', [
    ['58,15 72,8 90,10 95,21 76,28 60,24', 0.16],
  ])
  block('65,0 78,-8 93,-5 98,4 96,18 88,27 78,26 67,17', [
    ['65,0 78,-8 93,-5 98,2 84,6 73,3', 0.78],
    ['65,0 73,3 75,24 67,17', 0.5],
    ['73,3 84,6 84,27 75,24', 0.4],
    ['84,6 98,2 96,18 88,27 84,27', 0.28],
  ])
  // the eyes lie deep under the brow
  p.form(stone, '74,8 84,11 84,17 75,15', {
    smooth: false,
    light: 0.01,
    amt: 0,
    shadow: 0,
  })
  p.form(stone, '87,11 98,6 97,13 87,17', {
    smooth: false,
    light: 0.01,
    amt: 0,
    shadow: 0,
  })
  p.line(rune, 0.8, '76,12 82,14')
  p.line(rune, 0.8, '89,14 95,11')
  p.dot(rune, 0.99, '78,13 79,13 80,13 91,13 92,12')
  // the jaw, a slab of its own, and the guard over the nose
  block('73,17 84,20 97,15 95,22 88,29 78,28 74,24', [
    ['73,17 84,20 85,29 78,28 74,24', 0.56],
    ['84,20 97,15 95,22 88,29 85,29', 0.34],
  ])
  crack('79,22 79,26', 0.1)
  crack('90,20 90,25', 0.04)
  block('83,9 88,9 88,20 84,21', [['83,9 88,9 88,20 84,21', 0.62]])
  // the brow over it all, and the crest from it back over the head
  block('66,-2 85,5 101,-4 100,3 85,12 68,5', [
    ['66,-2 85,5 85,12 68,5', 0.66],
    ['85,5 101,-4 100,3 85,12', 0.46],
  ])
  block('85,7 89,-6 75,-14 47,-21 57,-11 64,-3 73,3', [
    ['89,-6 75,-14 47,-21 71,-9 85,7', 0.82],
    ['47,-21 71,-9 85,7 73,3 64,-3 57,-11', 0.5],
  ])
  crack('63,-10 68,-2', 0.14)
  crack('71,-8 76,2', 0.14)
  // ---- the near arm ----
  block('16,42 38,42 37,58 18,60', [
    ['16,42 29,42 29,59 18,60', 0.34],
    ['29,42 38,42 37,58 29,59', 0.18],
  ])
  block('5,62 17,53 37,55 44,66 39,86 11,87', [
    ['5,62 17,53 37,55 44,66 23,68', 0.76],
    ['5,62 23,68 23,87 11,87', 0.52],
    ['23,68 44,66 39,86 23,87', 0.32],
  ])
  carve('33,71 37,75 33,79 29,75 33,71', 0.68)
  crack('10,68 14,74 12,79')
  // the fist: the back of the hand, and the fingers folded in front
  block('4,90 18,82 38,82 47,89 46,101 38,107 12,109 4,101', [
    ['4,90 18,82 38,82 47,89 23,93', 0.76],
    ['4,90 23,93 24,109 12,109 4,101', 0.54],
    ['23,93 47,89 46,101 38,107 24,109', 0.3],
  ])
  ;[
    ['23,93 31,92 31,108 24,109', 0.44],
    ['31,92 39,90 39,106 31,108', 0.38],
    ['39,90 47,89 46,101 39,106', 0.3],
  ].forEach(([shape, light]) =>
    p.form(stone, shape, {
      smooth: false,
      light,
      round: 2.4,
      amt: 0.34,
      shadow: 0.1,
    })
  )
  crack('9,95 12,101 10,106')
  // ---- the near shoulder: two slabs, one over the other ----
  block('10,40 50,38 46,50 30,54 13,51', [
    ['10,40 31,40 30,54 13,51', 0.44],
    ['31,40 50,38 46,50 30,54', 0.26],
  ])
  if (shards) {
    shard('12,20 1,0 25,13', '5,6 17,16', 0.52)
    shard('22,14 22,-15 38,10', '23,-9 29,11', 0.66)
  }
  block('3,35 12,13 38,4 56,20 52,40 12,45', [
    ['3,35 12,13 38,4 56,20 31,26', 0.8],
    ['3,35 31,26 29,43 12,45', 0.54],
    ['31,26 56,20 52,40 29,43', 0.34],
  ])
  carve('36,37 36,29 49,26 49,34 42,35 42,32', 0.68)
  crack('16,12 20,19 15,24 18,30')
  crack('18,31 13,37')
  if (veins) {
    carve('22,10 26,18 20,26 23,35 19,43', 0.66)
    carve('20,26 11,31', 0.6)
    carve('10,64 16,70 12,77 18,85', 0.6)
    carve('43,72 47,79 44,85 48,94 44,104', 0.6)
    carve('84,80 82,88 86,94 84,100', 0.5)
    carve('42,50 48,46 47,42', 0.56)
    carve('112,34 115,41 112,48', 0.56)
  }
  // the grain of the stone
  grain(
    p,
    stone,
    (x, y) => 0.01 + (noise(x / 2.4, y / 1.6) - 0.5) * 0.08 * rough
  )
  // a little moss where the rain stays, on the planes that face the sky
  p.px.forEach((q, i) => {
    if (!moss || !q || q.ramp !== stone || q.t < 0.5) return
    const [x, y] = [i % p.w, Math.floor(i / p.w)]
    let open = 0
    while (open < 6 && p.px[i - (open + 1) * p.w]) open++
    if (noise(x / 5 + 3, 2) * 9 + noise(x / 1.5, y) * 2 - 5.6 > open) {
      q.ramp = moss
      q.t = clamp(q.t - 0.06, 0.2, 0.7)
    }
  })
  return p.sprite(66)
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
    moss: null,
    rough: 0.3,
    shards: RAMPS.ice,
  })
export const magmaGolemSprite = () =>
  golemSprite({
    stone: RAMPS.basalt,
    rune: RAMPS.fire,
    moss: null,
    veins: true,
  })
export const bossKingSprite = () =>
  knightSprite({
    plate: RAMPS.grey,
    cape: RAMPS.purple,
    gem: RAMPS.azure,
    edge: RAMPS.ice,
    glow: ['#6ed8ff', '#f0feff'],
    crown: true,
  })
