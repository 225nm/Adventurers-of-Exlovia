import { TonePainting, RAMPS } from './tones'

// More monsters, painted like those in monsters.js: they face right, toward the party. colors
// replaces ramps, for recolored kin and bosses

// A wolf: lean and low, ready to spring, its eyes burning amber
export const wolfSprite = (colors) => {
  const p = new TonePainting(100, 62, 2)
  const { fur, belly, eye } = {
    fur: RAMPS.grey,
    belly: RAMPS.cream,
    eye: ['#ffc83a', '#fff4b0'],
    ...colors,
  }
  const paw = (x, y, light) =>
    p.form(
      fur,
      `${x - 3},${y - 3} ${x + 3},${y - 3} ${x + 6},${y} ${x - 3},${y}`,
      {
        smooth: false,
        light,
        round: 1,
      }
    )
  // far legs and the tail, raised behind
  p.limb(fur, '64,38 68,46 64,52 67,57', [5, 3.6, 2.6, 2.2], { light: 0.3 })
  paw(67, 60, 0.3)
  p.form(fur, '20,26 30,26 32,38 26,46 24,54 20,58 18,50 20,40', {
    light: 0.3,
    round: 4,
    amt: 0.3,
  })
  paw(21, 60, 0.3)
  ;[
    ['22,24 12,18 6,12 0,12', 4.6, 0.42],
    ['22,26 13,22 4,20', 3.6, 0.5],
    ['22,22 14,14 10,6', 3, 0.46],
  ].forEach(([l, w, light]) =>
    p.lock(fur, l, w, { light, shine: 0.18, at: 0.4, shadow: 0.16 })
  )
  // body, the shoulders high and the hips low, crouched to spring
  p.form(
    fur,
    '20,26 30,20 44,20 58,15 68,18 74,28 68,38 56,40 44,37 32,40 22,36',
    {
      light: 0.5,
      round: 8,
      amt: 0.34,
      folds: [
        [-0.2, 2.4, '30,30 44,31 58,28'],
        [0.18, 2, '32,22 46,22 58,18'],
      ],
    }
  )
  p.tone(-0.16, 3, '28,21 44,20 58,16 66,17')
  p.form(belly, '48,35 58,38 68,36 64,41 56,42 49,39', {
    light: 0.46,
    round: 3,
    amt: 0.24,
  })
  // near legs: a thick thigh behind, the forelegs braced
  p.form(fur, '24,26 36,28 40,38 34,44 32,52 28,58 24,50 26,40', {
    light: 0.5,
    round: 5,
    amt: 0.32,
  })
  paw(30, 60, 0.48)
  p.limb(fur, '66,32 74,42 72,50 74,57', [6, 4, 2.8, 2.4], { light: 0.5 })
  paw(75, 60, 0.5)
  // the ruff round the neck
  ;[
    '64,16 60,28 62,38',
    '68,17 66,29 68,38',
    '72,20 70,30 72,38',
    '60,16 54,22 50,30',
  ].forEach((l, i) =>
    p.lock(fur, l, 3.2, {
      light: 0.6 + i * 0.03,
      shine: 0.22,
      at: 0.3,
      shadow: 0.2,
    })
  )
  // head, held low and forward, ears laid back
  p.form(fur, '70,22 74,12 79,8 80,16 78,22', {
    smooth: false,
    light: 0.4,
    round: 2,
  })
  p.form(fur, '68,26 74,21 82,21 88,25 95,30 98,34 95,37 86,38 77,36 70,32', {
    light: 0.58,
    round: 5,
    amt: 0.32,
  })
  p.form(belly, '82,35 90,35 96,35 93,38 85,39', { light: 0.5, round: 1.4 })
  p.form(fur, '75,22 78,12 83,8 84,16 82,22', {
    smooth: false,
    light: 0.54,
    round: 2,
  })
  p.tone(-0.3, 1.2, '80,14 81,19')
  p.color('#141016', '98,33 98,34 97,33')
  p.color('#141016', '80,26 81,26 82,26 83,27 84,27 85,27')
  p.color(eye[1], '82,27')
  p.color(eye[0], '83,28 84,28 82,28')
  p.line(fur, 0.12, '86,36 96,35')
  p.color('#fffbe8', '90,37')
  return p.sprite(48)
}

// A viper: a long serpent rearing up, its hood spread wide and its eyes narrowed
export const viperSprite = (colors) => {
  const p = new TonePainting(96, 84, 2)
  const { scale, belly, hood } = {
    scale: RAMPS.goblin,
    belly: RAMPS.cream,
    hood: RAMPS.green,
    ...colors,
  }
  // coils on the ground, back to front
  p.limb(scale, '6,68 18,62 34,62 46,68', [2, 5, 6.4, 7], { light: 0.34 })
  p.limb(scale, '28,76 44,72 58,72 68,76', [7, 7.4, 7.4, 6], { light: 0.44 })
  p.limb(scale, '12,76 26,78 40,79 56,78', [4, 6.4, 7.4, 7.4], {
    light: 0.52,
    bands: [
      [0.3, 0.03, -0.16],
      [0.55, 0.03, -0.16],
      [0.8, 0.03, -0.16],
    ],
  })
  // the body rising
  p.limb(scale, '58,74 66,62 64,50 58,40 60,30', [7.4, 7, 6.4, 6, 5], {
    light: 0.5,
    bands: [
      [0.25, 0.03, -0.16],
      [0.45, 0.03, -0.16],
      [0.65, 0.03, -0.16],
    ],
  })
  p.limb(belly, '64,72 71,62 69,50 64,40 66,32', [3, 3.2, 3, 2.6, 2], {
    light: 0.5,
    bands: [
      [0.2, 0.02, -0.2],
      [0.35, 0.02, -0.2],
      [0.5, 0.02, -0.2],
      [0.65, 0.02, -0.2],
    ],
  })
  // the hood, spread round the neck
  p.form(hood, '46,40 44,28 48,16 56,10 64,10 70,18 72,30 68,42 60,46 52,46', {
    smooth: false,
    light: 0.44,
    round: 5,
    amt: 0.3,
    folds: [
      [0.2, 2, '52,16 50,30 54,42'],
      [-0.2, 2, '66,18 68,30 64,42'],
    ],
  })
  p.tone(-0.12, 3, '58,18 58,40')
  p.dot(RAMPS.brass, 0.7, '50,24 51,25 52,32 68,24 67,25 66,32')
  // head, a sharp wedge pointed at the party
  p.form(scale, '56,12 64,8 72,8 82,12 88,15 84,19 74,20 64,20 58,18', {
    smooth: false,
    light: 0.6,
    round: 3,
    amt: 0.3,
  })
  p.line(scale, 0.12, '70,18 84,17')
  p.color('#102014', '68,11 69,11 70,12 71,12 72,12 73,13')
  p.color('#ffe46a', '70,13 71,13 72,14')
  p.color('#fffbd0', '69,13')
  p.dot(scale, 0.05, '86,14')
  p.line(RAMPS.red, 0.5, '88,17 90,17')
  p.dot(RAMPS.red, 0.5, '91,16 91,18')
  return p.sprite(40)
}

// A storm hawk: a great bird of prey on raised wings, sparks crackling along its feathers
export const hawkSprite = (colors) => {
  const p = new TonePainting(116, 90, 2)
  const { feather, chest, beak, spark } = {
    feather: RAMPS.azure,
    chest: RAMPS.white,
    beak: RAMPS.brass,
    spark: RAMPS.ice,
    ...colors,
  }
  const wing = (shape, quills, light) => {
    p.form(feather, shape, {
      smooth: false,
      light,
      round: 3,
      amt: 0.26,
      folds: quills.map((l) => [-0.16, 1.4, l]),
    })
    quills.forEach((l) => p.tone(0.1, 0.8, l))
  }
  // far wing, up and back
  wing(
    '60,34 66,22 76,10 90,2 100,2 94,8 108,8 98,14 112,16 100,20 110,26 96,26 100,32 84,30 70,36',
    ['70,30 86,16 100,6', '72,32 90,22 106,16', '74,34 92,28 104,26'],
    0.34
  )
  // tail, a fan of long feathers
  p.form(feather, '34,46 22,50 8,54 2,60 12,60 6,66 18,64 16,70 28,62 38,54', {
    smooth: false,
    light: 0.42,
    round: 2,
    amt: 0.22,
    folds: [
      [-0.16, 1.2, '32,50 12,60'],
      [-0.16, 1.2, '34,52 18,66'],
    ],
  })
  // body
  p.form(feather, '30,46 38,36 50,30 62,30 72,34 74,42 66,52 52,58 40,56', {
    light: 0.48,
    round: 8,
    amt: 0.3,
  })
  p.form(chest, '62,36 70,37 72,42 67,51 60,55 58,46', {
    light: 0.6,
    round: 5,
    amt: 0.3,
    folds: [
      [-0.12, 1, '60,42 64,40'],
      [-0.12, 1, '58,47 64,45'],
      [-0.12, 1, '58,52 63,50'],
    ],
  })
  // talons, held ready
  p.limb(beak, '58,56 62,64 66,68', [2.2, 1.8, 1.2], { light: 0.5 })
  p.limb(beak, '64,56 70,62 74,64', [2.2, 1.8, 1.2], { light: 0.56 })
  p.dot(RAMPS.grey, 0.2, '67,69 68,68 75,65 76,64')
  // near wing, swept up high
  wing(
    '58,38 52,26 46,14 38,4 28,0 32,6 18,2 24,10 8,8 16,16 2,18 14,24 4,30 18,30 12,36 30,36 44,40',
    [
      '54,34 40,16 30,4',
      '52,36 34,20 16,10',
      '50,38 30,28 12,22',
      '46,40 28,34 14,34',
    ],
    0.52
  )
  // head and hooked beak
  p.form(feather, '64,24 68,16 76,12 84,13 90,18 86,24 78,28 68,31', {
    light: 0.58,
    round: 4,
    amt: 0.3,
  })
  p.form(chest, '74,25 82,23 86,23 82,28 74,30', { light: 0.6, round: 2 })
  p.form(beak, '86,15 94,16 99,21 96,25 93,21 87,21', {
    smooth: false,
    light: 0.6,
    round: 2,
    amt: 0.3,
  })
  p.line(feather, 0.12, '76,15 84,16')
  p.color('#141016', '78,17 79,17 80,17 81,18 82,18')
  p.color('#fff4b0', '80,18')
  p.color('#ffb428', '81,19 82,19 80,19')
  // sparks along the wings
  p.dot(spark, 0.9, '30,2 16,6 6,18 104,10 108,22 96,4')
  p.dot(spark, 0.7, '31,3 7,19 105,11')
  return p.sprite(56)
}

// A treant: a walking tree with antlers of bare branch, a crown of pointed leaves, roots for legs and
// eyes glowing deep in the bark
export const treantSprite = (colors) => {
  const p = new TonePainting(108, 112, 6)
  const { bark, leaf, eye, bloom } = {
    bark: RAMPS.wood,
    leaf: RAMPS.green,
    eye: ['#e8ff8a', '#fffbd0'],
    bloom: null,
    ...colors,
  }
  const leaves = (shape, light) =>
    p.form(leaf, shape, {
      smooth: false,
      light,
      round: 4,
      amt: 0.3,
      folds: [[0.18, 2, shape.split(' ').slice(1, 4).join(' ')]],
    })
  // branches and leaves behind
  p.limb(bark, '56,22 62,8 60,-2 66,-6', [3, 2.4, 1.6, 0.8], { light: 0.34 })
  leaves('58,14 66,2 74,-4 84,0 78,4 88,8 78,12 84,18 72,18 64,22', 0.38)
  leaves('28,24 20,14 22,4 30,8 32,-2 38,10 40,20', 0.36)
  // far arm
  p.limb(bark, '62,40 74,48 82,60 86,72', [5, 4, 3, 2], { light: 0.32 })
  p.limb(bark, '80,58 88,56 94,58', [2, 1.6, 1], { light: 0.34 })
  // roots for legs
  p.limb(bark, '54,74 60,86 66,96 76,104', [7, 6, 4.4, 1.6], { light: 0.34 })
  p.limb(bark, '40,74 34,86 28,96 18,104', [8, 6.4, 4.6, 1.6], { light: 0.5 })
  p.limb(bark, '46,80 47,92 44,104', [6, 4.6, 2], { light: 0.44 })
  // trunk, twisted and cracked
  p.form(
    bark,
    '34,30 42,20 52,18 62,22 68,32 66,50 60,68 52,80 40,80 34,66 30,48',
    {
      smooth: false,
      light: 0.5,
      round: 8,
      amt: 0.34,
      folds: [
        [-0.2, 1.6, '40,28 38,50 42,76'],
        [0.18, 1.4, '48,22 46,48 48,78'],
        [-0.2, 1.6, '58,26 60,50 54,74'],
        [0.16, 1.4, '36,40 34,62'],
      ],
    }
  )
  p.line(bark, 0.16, '52,52 56,58 54,64')
  // a heavy brow and two narrow eyes
  p.form(bark, '40,32 50,30 60,32 64,36 56,37 50,35 44,37', {
    smooth: false,
    light: 0.64,
    round: 1.6,
  })
  p.color('#1a100c', '46,37 47,38 48,38 49,38 54,38 55,38 56,38 57,37')
  p.color(eye[0], '47,39 48,39 49,39 54,39 55,39 56,39')
  p.color(eye[1], '48,39 55,39')
  // antlers of bare branch
  p.limb(bark, '44,22 40,10 34,2 30,-4', [3, 2.4, 1.6, 0.8], { light: 0.56 })
  p.limb(bark, '40,10 46,4 48,-2', [1.6, 1.2, 0.7], { light: 0.56 })
  p.limb(bark, '36,4 28,4 24,0', [1.4, 1, 0.6], { light: 0.5 })
  // near arm, reaching forward with twig claws
  p.limb(bark, '38,40 28,50 34,60 46,62 58,60', [6, 5, 4.4, 3.6, 2.6], {
    light: 0.52,
  })
  p.limb(bark, '56,60 64,55 72,52', [2.2, 1.8, 0.8], { light: 0.56 })
  p.limb(bark, '56,61 65,62 73,62', [2, 1.6, 0.8], { light: 0.52 })
  p.limb(bark, '55,62 60,68 65,73', [2, 1.6, 0.8], { light: 0.48 })
  // leaves in front: on the shoulders and the antlers
  leaves('20,40 14,30 18,22 26,26 28,18 34,26 38,34 30,42', 0.52)
  leaves('62,30 70,22 78,20 76,26 86,26 78,32 82,38 70,38', 0.48)
  leaves('22,4 28,-4 36,-2 34,4 42,6 34,10 30,14', 0.58)
  if (bloom)
    p.dot(bloom, 0.85, '24,30 30,22 74,28 80,24 30,4 76,2 82,12 20,12 36,0')
  return p.sprite(48)
}

// A golem: a hulk of stone with glowing runes, fists like boulders
export const golemSprite = (colors) => {
  const p = new TonePainting(110, 104, 2)
  const { stone, rune, moss } = {
    stone: RAMPS.grey,
    rune: RAMPS.ice,
    moss: RAMPS.green,
    ...colors,
  }
  const block = (shape, light, folds = []) =>
    p.form(stone, shape, { smooth: false, light, round: 4, amt: 0.32, folds })
  // far arm and leg
  block('70,30 84,32 90,44 86,60 76,62 72,48', 0.32)
  block('80,60 94,60 98,72 90,78 78,74', 0.34)
  block('56,70 70,70 72,86 76,100 56,100 58,86', 0.36)
  // body
  block('28,24 46,14 70,16 80,28 78,52 70,70 40,72 30,56', 0.5, [
    [-0.2, 2, '40,30 42,56'],
    [0.16, 2, '56,22 60,50'],
  ])
  p.line(rune, 0.8, '50,36 54,32 58,36 54,44 50,40')
  p.dot(rune, 0.95, '54,36 54,37')
  p.line(rune, 0.7, '40,58 46,62 56,62 64,58')
  p.form(moss, '30,30 40,20 48,18 44,26 36,32', { light: 0.5, round: 2 })
  // near leg
  block('32,70 48,70 50,86 52,100 28,100 32,86', 0.48)
  // head, sunk between the shoulders
  block('46,8 60,4 70,8 70,20 60,24 48,22', 0.58)
  p.color('#0c1a2a', '58,12 64,12 58,13 64,13')
  p.color(rune[5], '59,12 60,12 65,12')
  p.color(rune[6], '59,13 65,13')
  // near arm, the great fist forward
  block('24,28 36,26 42,40 38,56 26,58 20,44', 0.54, [[0.16, 2, '28,32 30,52']])
  block('28,54 44,52 52,62 48,74 34,76 26,66', 0.6, [
    [-0.18, 1, '36,58 38,72'],
    [-0.18, 1, '42,56 44,70'],
  ])
  p.line(rune, 0.7, '30,40 34,46')
  return p.sprite(56)
}

// Recolored kin, and the bosses: the same monsters in grander colors, shown larger
export const crystalGolemSprite = () =>
  golemSprite({ stone: RAMPS.crystal, rune: RAMPS.violet, moss: RAMPS.plum })
export const magmaGolemSprite = () =>
  golemSprite({ stone: RAMPS.brown, rune: RAMPS.fire, moss: RAMPS.scarlet })
export const shadowWolfSprite = () =>
  wolfSprite({
    fur: RAMPS.shadow,
    belly: RAMPS.violet,
    eye: ['#7ae8ff', '#e8fdff'],
  })
export const bossRocSprite = () =>
  hawkSprite({ feather: RAMPS.purple, chest: RAMPS.white, spark: RAMPS.brass })
export const bossWardenSprite = () =>
  treantSprite({
    bark: RAMPS.brown,
    leaf: RAMPS.scarlet,
    bloom: RAMPS.brass,
    eye: ['#ffd060', '#fffbe0'],
  })
export const bossKingSprite = () =>
  knightSprite({
    plate: RAMPS.brass,
    cape: RAMPS.purple,
    trim: RAMPS.white,
    glow: ['#9ce8ff', '#f4ffff'],
  })

// A black knight: dark plate, a tattered red cape, a greatsword raised and a light in the visor
export const knightSprite = (colors) => {
  const p = new TonePainting(110, 100, 8)
  const { plate, cape, trim, blade, glow } = {
    plate: RAMPS.hood,
    cape: RAMPS.red,
    trim: RAMPS.brass,
    blade: RAMPS.steel,
    glow: ['#ff5a3a', '#ffd0a0'],
    ...colors,
  }
  // cape behind
  p.form(
    cape,
    '40,24 32,34 24,48 14,62 6,70 16,72 12,78 26,76 34,80 40,66 46,46',
    {
      smooth: false,
      light: 0.42,
      round: 3,
      amt: 0.22,
      folds: [
        [0.2, 2, '38,30 28,50 14,68'],
        [-0.2, 1.8, '42,36 34,56 24,74'],
      ],
    }
  )
  // the greatsword, held high behind the head
  p.limb(blade, '60,26 72,8 86,-6', [2.6, 2.4, 1.2], { light: 0.7, amt: 0.3 })
  p.line(blade, 0.95, '62,24 73,7 85,-5')
  // far leg and arm
  p.limb(plate, '50,58 58,68 60,80', [5, 4.4, 3.6], { light: 0.32 })
  p.form(plate, '56,78 64,78 68,84 54,84', {
    smooth: false,
    light: 0.34,
    round: 2,
  })
  p.limb(plate, '54,30 62,24 64,18', [4, 3.6, 3], { light: 0.34 })
  // near leg
  p.limb(plate, '42,58 34,68 30,80', [5.6, 4.8, 3.8], {
    light: 0.5,
    bands: [[0.5, 0.06, 0.14]],
  })
  p.form(plate, '24,78 34,78 38,84 22,84', {
    smooth: false,
    light: 0.5,
    round: 2,
  })
  // body
  p.form(plate, '36,24 46,20 56,22 60,32 58,46 54,60 40,60 36,46 34,34', {
    light: 0.5,
    round: 6,
    amt: 0.32,
    folds: [
      [0.2, 2, '44,26 44,40'],
      [-0.18, 1.6, '52,28 52,44'],
    ],
  })
  p.line(trim, 0.6, '38,46 46,48 56,46')
  p.form(cape, '38,46 56,46 58,58 50,62 44,56 38,60', {
    smooth: false,
    light: 0.46,
    round: 2,
  })
  // pauldron and the near arm, both hands on the hilt
  p.limb(plate, '40,28 48,22 56,20 60,22', [5, 4.4, 3.8, 3], { light: 0.54 })
  p.form(plate, '32,22 40,18 48,20 48,28 40,32 32,30', {
    light: 0.6,
    round: 4,
    amt: 0.3,
  })
  p.line(trim, 0.66, '32,28 40,30 47,27')
  p.form(trim, '58,20 64,22 64,26 58,26', {
    smooth: false,
    light: 0.6,
    round: 1,
  })
  p.limb(trim, '61,24 63,28', [1.2, 1.2], { light: 0.5 })
  // helmet with a visor slit and a plume
  p.lock(cape, '48,8 40,4 32,8 24,6', 3, {
    light: 0.5,
    shine: 0.2,
    at: 0.3,
    shadow: 0.1,
  })
  p.form(plate, '42,8 50,4 58,6 62,12 60,20 52,22 44,20 42,14', {
    light: 0.6,
    round: 4,
    amt: 0.3,
  })
  p.form(plate, '50,12 62,12 62,15 50,15', {
    smooth: false,
    light: 0.08,
    round: 1,
  })
  p.color(glow[0], '55,13 56,13 59,13 60,13')
  p.color(glow[1], '56,13 60,13')
  p.line(trim, 0.64, '44,10 50,6 58,8')
  return p.sprite(46)
}
