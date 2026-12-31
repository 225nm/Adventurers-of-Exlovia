import { TonePainting, RAMPS } from './tones'

// The monsters, painted in tones like the heroes. They face right, toward the party

// A slime: a wave of jelly with a swept back crest, sharp eyes and the crystal core that keeps it alive
export const slimeSprite = () => {
  const p = new TonePainting(80, 64, 4)
  const { slime } = RAMPS
  // a wave of jelly rearing up, its crest swept back into points
  p.form(
    slime,
    '4,55 5,50 1,43 10,46 16,43 18,35 22,29 10,28 22,23 29,19 19,12 31,12 37,10 33,1 45,7 55,16 61,27 64,40 69,45 77,42 74,50 76,55 56,57 24,57',
    {
      smooth: false,
      light: 0.5,
      round: 12,
      amt: 0.36,
      folds: [
        [0.26, 5, '62,44 56,51 42,54'],
        [0.3, 2.6, '21,44 24,34 31,25'],
        [0.24, 2, '38,5 46,12 52,20'],
        [-0.2, 2, '24,13 34,16 40,24'],
        [-0.2, 2, '16,27 26,26 32,30'],
        [0.18, 2, '28,14 36,16 43,22'],
        [-0.16, 2.4, '22,46 19,51 20,55'],
      ],
    }
  )
  // the core that keeps it alive
  p.form(RAMPS.crystal, '31,38 36,43 34,50 29,52 25,46 27,40', {
    smooth: false,
    light: 0.44,
    round: 3,
    amt: 0.4,
    shadow: 0.14,
  })
  p.line(RAMPS.crystal, 0.8, '30,40 28,46 30,50')
  // blade-sharp eyes
  p.form([slime[0]], '38,29 45,32 49,36 47,39 42,38 39,34', {
    smooth: false,
    shadow: 0.1,
  })
  p.form([slime[0]], '62,30 57,32 53,36 54,39 58,38 61,34', {
    smooth: false,
    shadow: 0.1,
  })
  p.color('#fff4b0', '41,33 42,33 42,34 43,34 44,35 59,33 58,33 58,34 57,35')
  p.color('#f4b428', '43,35 44,36 45,36 45,37 43,36 44,37 57,36 56,36 56,37')
  // wet shine, bubbles
  p.color(
    '#f4fff0',
    '23,33 22,34 22,35 21,36 24,32 25,31 21,37 40,7 41,8 42,9 43,10'
  )
  ;['20,48', '39,48', '50,46', '47,50'].forEach((c, i) =>
    p.limb(slime, `${c} ${c}.1`, [i % 2 ? 1.5 : 2, i % 2 ? 1.5 : 2], {
      light: 0.62,
      amt: 0.3,
    })
  )
  return p.sprite(39)
}

// A bat diving in: broad wings, swept back ears and a ruff
export const batSprite = () => {
  const p = new TonePainting(104, 72, 4)
  const { violet, plum } = RAMPS
  const wing = (shape, bones, arm, light) => {
    p.form(plum, shape, {
      smooth: false,
      light: light - 0.06,
      round: 2,
      amt: 0.14,
      folds: bones.map((l) => [-0.16, 3.4, l]),
    })
    bones.forEach((l) =>
      p.limb(violet, l, [1.5, 1.2, 0.7], { light: light + 0.1 })
    )
    p.limb(violet, arm, [2.8, 2, 1.5], { light: light + 0.1 })
  }
  // far wing, then the near one
  wing(
    '56,32 62,18 72,4 100,8 92,16 95,27 84,26 80,36 70,32 64,40',
    ['72,4 86,5 99,8', '72,4 84,14 94,26', '71,5 76,20 80,35'],
    '56,33 64,20 72,4',
    0.34
  )
  p.lock(violet, '46,44 36,54 24,56', 3, {
    light: 0.4,
    shine: 0.1,
    shadow: 0.1,
  })
  wing(
    '46,36 42,18 34,2 2,8 12,18 6,31 19,32 20,46 32,42 38,52 46,48',
    [
      '34,2 18,4 3,8',
      '34,2 20,16 7,30',
      '35,3 27,24 20,45',
      '36,4 36,28 38,51',
    ],
    '48,38 43,20 34,2',
    0.48
  )
  // body, with a ruff of pale fur
  p.form(violet, '42,38 48,32 58,32 62,38 58,48 50,56 42,62 41,50', {
    light: 0.48,
    round: 7,
    amt: 0.34,
  })
  p.limb(violet, '46,56 42,62 44,66', [2, 1.5, 1], { light: 0.4 })
  p.limb(violet, '51,53 50,60 53,63', [2, 1.5, 1], { light: 0.5 })
  ;[
    '48,36 45,43 43,50',
    '51,38 48,46 46,54',
    '55,39 52,47 49,55',
    '59,39 56,47 52,54',
    '62,37 61,44 57,50',
  ].forEach((l, i) =>
    p.lock(violet, l, 2.4, { light: 0.6 + i * 0.03, shine: 0.22, shadow: 0.2 })
  )
  // head: far ear, sleek muzzle, near ear
  p.form(violet, '60,24 62,12 58,4 68,12 69,24', {
    smooth: false,
    light: 0.32,
    round: 2,
  })
  p.form(
    violet,
    '50,30 54,23 61,20 68,22 73,27 78,31 76,35 69,37 60,39 53,37',
    { light: 0.54, round: 6, amt: 0.32 }
  )
  p.form(violet, '51,31 43,23 37,13 34,3 45,8 54,15 60,23 59,28', {
    smooth: false,
    light: 0.5,
    round: 2.4,
    amt: 0.28,
  })
  p.form(plum, '53,27 46,20 41,12 39,8 47,14 54,20 56,25', {
    smooth: false,
    light: 0.4,
    round: 2,
    shadow: 0,
  })
  p.color(
    '#180a24',
    '61,27 62,27 63,27 64,28 65,28 66,28 67,29 63,28 62,28 68,29'
  )
  p.color('#fff4b0', '63,29 64,29')
  p.color('#f4b428', '64,30 65,29 65,30 66,30 66,29')
  p.dot(violet, 0.05, '77,31 76,31')
  p.line(violet, 0.1, '67,34 71,34 75,33')
  p.color('#fffbe8', '72,35 72,36')
  return p.sprite(52)
}

// A wisp: a spirit of living flame, its tails streaming behind it
const wisp = (ramp, dark) => {
  const p = new TonePainting(84, 72)
  p.glowing = true
  // tails of flame, swept back
  const flames = [
    ['54,56 36,60 22,54 12,58', 6],
    ['48,50 30,52 18,42 5,42', 8],
    ['48,44 32,40 24,26 9,22', 9],
    ['52,40 42,30 38,16 25,7', 9.5],
    ['58,40 54,28 54,16 46,3', 8],
    ['64,44 65,32 69,25 66,15', 5.5],
  ]
  const layers = [
    [1, 0.26, '38,46 44,35 56,31 68,36 74,47 70,58 58,65 45,61'],
    [0.7, 0.5, '42,47 47,39 56,35 66,39 70,47 67,56 58,61 47,58'],
    [0.4, 0.74, '47,48 51,42 57,39 64,42 67,48 64,54 58,57 51,55'],
  ]
  layers.forEach(([size, light, body]) => {
    flames.forEach(([line, width]) =>
      p.lock(ramp, line, width * size, {
        light: light + 0.08,
        shine: 0.08,
        at: 0.25,
        shadow: 0,
      })
    )
    p.form(ramp, body, { light, round: 3, amt: 0.06, shadow: 0 })
  })
  p.dot(ramp, 0.6, '4,32 5,32 16,12 30,2 14,50 72,24 60,8')
  // narrow eyes
  p.form([dark], '51,42 56,44 60,48 59,51 55,50 52,47', {
    smooth: false,
    shadow: 0,
  })
  p.form([dark], '72,43 68,44 64,48 65,51 68,50 71,47', {
    smooth: false,
    shadow: 0,
  })
  p.color('#ffffff', '55,46 56,47 57,48 56,46 68,47 67,48 68,46')
  return p.sprite(46)
}
export const wispFireSprite = () => wisp(RAMPS.fire, '#5a1008')
export const wispIceSprite = () => wisp(RAMPS.ice, '#10285c')

// A goblin: a hooded bandit with a scarf over its face and a dagger in each hand. colors replaces
// ramps, for the cutpurse
export const goblinSprite = (colors) => {
  const p = new TonePainting(104, 84, 10)
  const { goblin, hood, leather, brown, red, steel, brass } = {
    ...RAMPS,
    ...colors,
  }
  const foot = (x, light) => {
    p.form(
      brown,
      `${x},64 ${x + 5},64 ${x + 8},67 ${x + 12},69 ${x + 12},71 ${x - 1},71 ${x - 1},67`,
      { smooth: false, light, round: 2, amt: 0.24 }
    )
    p.tone(-0.22, 0.9, `${x + 5},66 ${x + 6},70`)
  }
  const dagger = (blade, shine, guard, light) => {
    p.form(steel, blade, { smooth: false, light, round: 1, amt: 0.1 })
    p.tone(0.4, 1.2, shine)
    p.limb(brass, guard, [1.3, 1.3], { light: 0.6 })
  }
  // scarf tails
  p.form(
    red,
    '40,32 32,29 25,30 17,27 8,29 13,32 10,36 19,35 26,37 34,36 41,37',
    {
      smooth: false,
      light: 0.42,
      round: 2,
      amt: 0.2,
      folds: [
        [0.2, 1.3, '37,32 26,33 14,31'],
        [-0.18, 1.2, '38,35 27,35 16,34'],
      ],
    }
  )
  // far arm, dagger thrust ahead
  dagger(
    '66,38 76,33 88,32 79,39 68,42',
    '68,39 77,35 85,33',
    '65,36 68,43',
    0.52
  )
  p.limb(goblin, '50,33 57,39 63,40', [3, 2.8, 2.3], { light: 0.38 })
  p.limb(leather, '57,39 62,40', [3, 2.6], { light: 0.4 })
  p.limb(goblin, '64,40 65,39', [2.5, 2.3], { light: 0.48 })
  // legs, braced to spring
  p.limb(brown, '45,47 56,51', [4.8, 3.8], { light: 0.34 })
  p.limb(leather, '56,51 58,57 55,64', [3.6, 3.2, 2.6], {
    light: 0.36,
    bands: [
      [0.55, 0.04, -0.2],
      [0.75, 0.04, -0.2],
    ],
  })
  foot(52, 0.4)
  p.limb(brown, '39,47 29,53', [5.2, 4], { light: 0.44 })
  p.limb(leather, '29,53 26,59 22,64', [3.8, 3.4, 2.7], {
    light: 0.48,
    bands: [
      [0.4, 0.04, -0.2],
      [0.6, 0.04, -0.2],
      [0.8, 0.04, -0.2],
    ],
  })
  foot(19, 0.5)
  // sash
  p.form(red, '36,44 50,43 52,48 50,55 46,50 42,58 39,51 33,54 33,48', {
    smooth: false,
    light: 0.44,
    round: 2,
    amt: 0.2,
    folds: [
      [-0.2, 1.3, '40,46 39,52'],
      [0.2, 1.3, '43,46 43,55'],
      [-0.18, 1.2, '47,45 48,51'],
    ],
  })
  // jerkin
  p.form(goblin, '40,29 52,30 53,36 48,40 42,36', { light: 0.46, round: 3 })
  p.form(leather, '35,32 41,29 46,36 52,33 53,38 51,44 36,45 34,38', {
    smooth: false,
    light: 0.48,
    round: 4,
    amt: 0.26,
    folds: [
      [-0.22, 1.1, '46,36 46,44'],
      [0.2, 1.8, '39,34 39,42'],
    ],
  })
  p.line(brass, 0.55, '41,30 46,36 52,34')
  p.form(brown, '35,42 52,41 52,45 35,46', {
    smooth: false,
    light: 0.4,
    round: 2,
  })
  p.form(brass, '45,41 49,41 49,46 45,46', {
    smooth: false,
    light: 0.6,
    round: 2,
  })
  // near arm, the other dagger held back
  dagger(
    '26,46 17,49 5,57 17,56 28,50',
    '24,47 17,51 9,55',
    '25,44 29,51',
    0.56
  )
  p.limb(goblin, '37,34 30,39', [3.6, 3.2], { light: 0.56 })
  p.limb(leather, '30,39 30,45', [3.3, 2.8], {
    light: 0.5,
    bands: [[0.5, 0.12, -0.2]],
  })
  p.limb(goblin, '30,47 28,48', [2.8, 2.5], { light: 0.56 })
  p.dot(goblin, 0.25, '28,48 29,50')
  // shoulder guard
  p.form(steel, '31,35 33,31 38,30 42,33 41,38 36,39 32,38', {
    light: 0.5,
    round: 4,
    amt: 0.28,
    folds: [[0.28, 1.6, '34,34 37,32']],
  })
  p.line(brass, 0.6, '32,37 37,38 41,36')
  // the hood's collar
  p.form(hood, '34,31 44,28 54,31 57,35 52,40 44,41 36,37', {
    light: 0.42,
    round: 3,
    amt: 0.26,
  })
  // shadowed face
  p.form(goblin, '45,15 56,14 61,18 62,23 60,29 54,32 47,30', {
    light: 0.6,
    round: 4,
    amt: 0.2,
  })
  p.tone(-0.34, 3, '46,16 54,16 62,18')
  p.tone(-0.2, 2.6, '46,18 47,26')
  // scarf pulled up over the nose
  p.form(red, '45,26 51,25 58,25 63,24 65,27 62,31 59,34 52,36 45,34 42,30', {
    light: 0.5,
    round: 4,
    amt: 0.28,
    folds: [
      [-0.2, 1, '46,30 54,31 62,28'],
      [0.2, 1.2, '47,27 55,27 62,26'],
      [-0.18, 1, '48,34 55,34 60,31'],
    ],
  })
  // hood, its point falling back
  p.form(
    hood,
    '64,21 62,13 56,8 48,6 41,8 35,12 29,12 19,9 24,16 32,21 34,27 39,32 45,33 47,28 46,22 49,18 56,18',
    {
      light: 0.5,
      round: 5,
      amt: 0.32,
      folds: [
        [0.2, 2, '55,9 47,8 39,12'],
        [-0.22, 1.5, '45,15 40,21 41,30'],
        [-0.16, 1.3, '39,13 33,15 26,12'],
        [0.16, 1.3, '43,18 42,27'],
      ],
    }
  )
  p.tone(0.22, 1.1, '63,20 56,17 49,17 46,21 46,28')
  // blade-sharp eyes in the hood's shadow
  p.color(
    '#14101c',
    '47,19 48,19 49,19 50,20 51,20 52,20 53,21 54,21 55,21 56,22'
  )
  p.color('#14101c', '48,20 49,20 53,20 54,20 59,21 60,21 61,20')
  p.color('#fff4b0', '49,21 50,21 50,22 51,21')
  p.color('#f4b428', '52,21 51,22 52,22 52,23 54,22 54,23 60,22')
  p.color('#2a1408', '53,22 53,23')
  // ear swept back through it, with a ring
  p.form(goblin, '45,21 37,17 28,16 16,18 24,22 32,26 39,28 44,27', {
    smooth: false,
    light: 0.6,
    round: 3,
    amt: 0.28,
  })
  p.form(goblin, '42,22 36,20 27,19 33,23 39,25', {
    smooth: false,
    light: 0.3,
    round: 2,
    shadow: 0,
  })
  return p.sprite(40)
}

// A dark mage: a floating ragged robe, two eyes burning in the shadow of the hood, and a violet orb
// colors replaces ramps, for the bosses
export const darkMageSprite = (colors) => {
  const p = new TonePainting(98, 92)
  const { shadow, violet, brass } = { ...RAMPS, ...colors }
  // the back of the robe, trailing in tatters
  p.form(
    shadow,
    '36,38 28,50 20,62 8,70 16,71 12,80 22,76 24,86 33,78 42,84 46,60',
    {
      smooth: false,
      light: 0.3,
      round: 2,
      amt: 0.2,
      folds: [
        [0.16, 2, '34,48 26,64 15,74'],
        [0.14, 2, '38,52 32,68 25,82'],
      ],
    }
  )
  // far sleeve and the hand holding up the orb
  p.form(shadow, '54,38 63,37 73,31 77,35 75,44 69,52 63,47 55,47', {
    smooth: false,
    light: 0.38,
    round: 2,
    folds: [
      [0.16, 1.6, '58,40 68,38 75,34'],
      [-0.14, 1.6, '60,45 70,43'],
    ],
  })
  p.line(brass, 0.5, '74,31 77,36 75,44 70,51')
  p.limb(RAMPS.violet, '75,34 79,33', [2.8, 2.6], { light: 0.5 })
  ;['78,33 83,34 88,32', '77,33 74,30 76,27'].forEach((l) =>
    p.limb(RAMPS.violet, l, [2, 1.8, 1.4], { light: 0.5 })
  )
  // robe
  p.form(
    shadow,
    '35,37 46,33 57,37 60,48 62,62 70,76 62,74 60,85 53,77 47,90 41,78 34,84 32,74 25,76 31,60 32,47',
    {
      smooth: false,
      light: 0.44,
      round: 4,
      amt: 0.22,
      folds: [
        [0.2, 2, '38,44 37,60 32,74'],
        [-0.18, 2, '42,46 42,64 38,80'],
        [0.18, 2, '46,50 47,68 47,86'],
        [-0.18, 2, '51,50 53,66 56,80'],
        [0.16, 1.8, '55,50 58,64 65,74'],
      ],
    }
  )
  p.form(violet, '45,36 53,36 55,56 57,72 52,68 49,74 46,56', {
    smooth: false,
    light: 0.48,
    round: 2,
    folds: [[-0.2, 1.2, '50,42 51,56 52,68']],
  })
  p.line(brass, 0.55, '45,37 46,56 49,73')
  p.line(brass, 0.45, '54,37 55,56 57,71')
  p.form(RAMPS.brown, '33,52 46,55 60,52 60,55 46,58 33,55', {
    smooth: false,
    light: 0.4,
    round: 1,
  })
  p.form(brass, '48,52 53,52 53,58 48,58', { light: 0.6, round: 2 })
  // near sleeve, wide and hanging, with a clawed hand
  p.form(
    shadow,
    '33,40 40,38 47,44 57,47 61,50 58,60 51,68 47,59 38,54 32,49',
    {
      light: 0.48,
      round: 4,
      amt: 0.28,
      folds: [
        [-0.2, 1.6, '40,48 49,54 53,62'],
        [0.18, 1.6, '37,42 46,48 57,50'],
      ],
    }
  )
  p.line(brass, 0.55, '60,50 58,59 52,66')
  p.limb(RAMPS.violet, '60,52 63,53', [3, 2.8], { light: 0.5 })
  ;['62,52 66,51 69,53', '62,54 66,55 68,57'].forEach((l) =>
    p.limb(RAMPS.violet, l, [2, 1.8, 1.4], { light: 0.5 })
  )
  // mantle of pointed plates
  p.form(
    violet,
    '34,35 46,33 60,36 66,42 57,42 54,47 47,42 40,47 36,42 25,45 28,39',
    { smooth: false, light: 0.46, round: 3, amt: 0.28 }
  )
  p.line(brass, 0.55, '27,44 36,42 40,46 47,42 54,46 57,42 64,42')
  // hood, its point falling back
  p.form([RAMPS.shadow[0]], '44,14 58,12 62,22 60,32 50,36 43,30', {
    light: 0.1,
  })
  p.form(
    shadow,
    '62,18 59,9 51,3 42,3 34,8 29,16 17,21 28,25 31,33 38,39 50,39 59,35 52,34 47,29 46,21 50,15 57,14',
    {
      light: 0.48,
      round: 5,
      amt: 0.32,
      folds: [
        [0.2, 2, '52,6 42,8 34,16'],
        [-0.2, 1.6, '45,13 39,20 39,32'],
        [-0.14, 1.4, '37,14 31,20 24,22'],
      ],
    }
  )
  p.tone(0.2, 1.1, '60,16 55,12 48,15 44,22 46,31 53,36')
  p.color(
    '#ff4ad0',
    '50,21 51,22 52,22 52,23 53,23 53,24 59,22 59,23 58,23 60,21'
  )
  p.color('#ffd0f4', '51,21 52,21 60,22')
  // the orb
  p.limb(violet, '83,24 83,24.1', [7, 7], { light: 0.56, amt: 0.4 })
  p.tone(0.3, 4, '85,27 85,28')
  p.color('#ffffff', '80,20 81,20 80,21')
  p.color('#ff9af0', '85,26 86,27 84,28 85,28')
  return p.sprite(47)
}

// An ogre: a broad warrior in a horned helmet, a great axe held across the body
export const ogreSprite = (colors) => {
  const p = new TonePainting(136, 122, 10)
  const { ogre, leather, brown, steel, brass, red, wood, cream } = {
    ...RAMPS,
    ...colors,
  }
  const boot = (x, light) => {
    p.form(
      leather,
      `${x},88 ${x + 12},88 ${x + 14},95 ${x + 22},99 ${x + 22},103 ${x - 2},103 ${x - 1},96`,
      { smooth: false, light, round: 3, amt: 0.26 }
    )
    p.form(
      steel,
      `${x + 13},97 ${x + 19},98 ${x + 23},101 ${x + 23},103 ${x + 11},103`,
      { smooth: false, light: light + 0.04, round: 2 }
    )
    p.form(
      steel,
      `${x - 1},82 ${x + 6},79 ${x + 13},82 ${x + 12},91 ${x + 6},94 ${x},91`,
      { smooth: false, light: light + 0.04, round: 4, amt: 0.3 }
    )
    p.line(brass, light, `${x},90 ${x + 6},93 ${x + 12},90`)
  }
  // far leg and far arm
  p.limb(brown, '64,70 77,76 79,86', [10, 8.4, 6.6], { light: 0.34 })
  boot(72, 0.38)
  p.limb(ogre, '78,40 88,48 84,56', [8, 7, 6], { light: 0.38 })
  // near leg
  p.limb(brown, '50,71 36,77 32,86', [11.5, 9.4, 7], { light: 0.44 })
  boot(25, 0.5)
  // sash
  p.form(red, '40,66 72,65 76,76 70,84 64,78 58,92 50,80 42,86 36,76', {
    smooth: false,
    light: 0.46,
    round: 3,
    amt: 0.22,
    folds: [
      [-0.2, 2, '50,70 49,80'],
      [0.2, 2, '57,70 57,86'],
      [-0.18, 2, '65,70 67,79'],
    ],
  })
  // broad chest, narrow waist
  p.form(ogre, '34,38 44,29 62,26 78,31 84,42 79,54 73,68 40,69 37,54', {
    light: 0.48,
    round: 13,
    amt: 0.36,
    folds: [
      [-0.24, 1.8, '40,50 52,54 62,52 76,50'],
      [-0.2, 1.4, '63,34 63,44 62,52'],
      [-0.16, 1.3, '58,54 58,61 58,66'],
      [0.16, 5, '50,42 52,44'],
      [0.12, 4, '70,42 72,43'],
      [-0.14, 1.2, '48,60 58,61 70,59'],
    ],
  })
  p.form(leather, '40,32 46,30 76,60 73,66', {
    smooth: false,
    light: 0.46,
    round: 2,
  })
  p.form(brown, '39,64 73,63 74,70 38,71', {
    smooth: false,
    light: 0.42,
    round: 3,
  })
  p.form(brass, '55,62 64,62 66,67 63,72 56,72 53,67', {
    light: 0.58,
    round: 3,
  })
  // great axe held across the body
  p.limb(wood, '18,86 104,32', [2.2, 2.2], { light: 0.5 })
  p.form(steel, '98,33 94,20 105,28', { smooth: false, light: 0.5, round: 2 })
  p.form(
    steel,
    '96,36 101,46 99,61 109,62 119,58 126,50 129,40 117,39 106,30',
    { smooth: false, light: 0.5, round: 2, amt: 0.2 }
  )
  p.tone(0.36, 2.4, '100,60 109,60 118,56 125,49 128,41')
  p.tone(-0.2, 1.2, '103,57 111,56 117,52 122,46')
  p.line(steel, 0.95, '101,61 109,61 118,57 125,50 128,42')
  p.form(brass, '95,34 103,28 110,35 101,41', {
    smooth: false,
    light: 0.56,
    round: 2,
  })
  p.limb(brass, '103,31 107,29', [2.4, 1.6], { light: 0.6 })
  p.limb(brass, '20,85 16,87', [3, 2.6], { light: 0.54 })
  p.limb(ogre, '82,50 78,46', [6, 5.4], { light: 0.46 })
  p.line(ogre, 0.2, '79,48 83,53')
  // near arm
  p.limb(ogre, '38,44 27,54 34,66', [9.6, 8.6, 7], { light: 0.52 })
  p.form(steel, '23,56 32,53 41,61 43,70 35,74 26,67', {
    light: 0.48,
    round: 5,
    amt: 0.32,
  })
  p.line(brass, 0.56, '25,57 32,55')
  p.limb(ogre, '45,69 49,66', [5.8, 5.4], { light: 0.56 })
  p.line(ogre, 0.22, '48,64 52,68')
  p.line(ogre, 0.22, '45,66 49,71')
  // spiked shoulder guard
  ;['28,32 33,27 23,15', '38,27 45,26 39,12', '25,40 25,33 12,30'].forEach(
    (s) => p.form(cream, s, { smooth: false, light: 0.62, round: 2 })
  )
  p.form(steel, '22,42 26,32 36,26 48,29 53,37 48,44 36,47 26,47', {
    light: 0.5,
    round: 9,
    amt: 0.36,
    folds: [
      [0.26, 2.6, '30,35 38,31'],
      [-0.2, 1.2, '25,42 37,42 50,37'],
    ],
  })
  p.line(brass, 0.56, '24,46 36,47 47,44 52,38')
  // head set low, in a horned helmet
  p.form(ogre, '62,22 80,20 85,26 85,34 80,40 70,41 63,35', {
    light: 0.54,
    round: 6,
    amt: 0.3,
  })
  p.form([ogre[0]], '70,23 85,23 85,28 72,28', { smooth: false, shadow: 0 })
  p.form(ogre, '80,25 85,26 88,31 83,32 79,30', { light: 0.58, round: 2 })
  p.line(ogre, 0.06, '72,35 78,36 85,34')
  p.form(cream, '73,36 76,36 75,29', { smooth: false, light: 0.76, round: 1 })
  p.form(cream, '81,35 84,35 84,29', { smooth: false, light: 0.76, round: 1 })
  p.lock(cream, '78,12 86,8 90,0 89,-7', 3.4, {
    light: 0.4,
    shine: 0.14,
    shadow: 0.1,
  })
  p.form(steel, '58,28 58,17 64,9 74,7 83,12 87,22 78,22 72,24 70,36 64,36', {
    light: 0.5,
    round: 7,
    amt: 0.34,
    folds: [[0.24, 2, '64,15 70,11 76,11']],
  })
  p.line(brass, 0.6, '72,25 71,30 70,35')
  p.lock(cream, '65,15 57,10 54,2 56,-7', 4, {
    light: 0.56,
    shine: 0.2,
    shadow: 0.16,
  })
  p.color(
    '#14080c',
    '73,23 74,23 75,23 76,23 77,23 78,24 79,24 80,24 81,24 82,24 83,23 84,23'
  )
  p.color('#fff4b0', '75,24 76,25')
  p.color('#f4b428', '76,24 77,25 78,26 77,26 83,25 82,26')
  return p.sprite(57)
}

// A dragon: a horned, finned head on a curved neck, raised wings and a tail with a blade
const dragon = (scale, wing) => {
  const p = new TonePainting(156, 124, 8)
  const { cream } = RAMPS
  const foot = (x, y, light) => {
    p.form(
      scale,
      `${x},${y} ${x + 7},${y} ${x + 13},${y + 5} ${x + 13},${y + 8} ${x - 2},${y + 8} ${x - 1},${y + 4}`,
      { light, round: 3 }
    )
    ;[2, 7, 12].forEach((d) =>
      p.form(
        cream,
        `${x + d - 1},${y + 5} ${x + d + 2},${y + 5} ${x + d + 5},${y + 9} ${x + d},${y + 8}`,
        { smooth: false, light: light + 0.2, round: 1 }
      )
    )
  }
  // far wing
  const bones = (list, light) =>
    list.forEach((l) => p.limb(scale, l, [1.8, 1.4, 0.8], { light }))
  p.form(
    wing,
    '80,54 84,30 96,8 126,0 118,12 124,24 110,26 112,40 98,38 94,50',
    {
      smooth: false,
      light: 0.3,
      round: 2,
      amt: 0.12,
      folds: [
        [-0.12, 4, '98,10 112,12 122,23'],
        [-0.12, 4, '97,12 106,26 111,39'],
      ],
    }
  )
  bones(['96,8 110,3 125,1', '96,8 112,14 123,24', '96,8 106,24 111,39'], 0.36)
  p.limb(scale, '80,54 84,30 96,8', [5, 3.2, 2.2], { light: 0.34 })
  // tail, with a blade at its end
  p.form(wing, '14,62 14,48 4,36 1,50 6,58 2,64 12,68', {
    smooth: false,
    light: 0.52,
    round: 2,
  })
  p.limb(scale, '58,82 40,98 22,97 11,82 14,62', [13, 8, 5, 3, 1.6], {
    light: 0.46,
  })
  ;['44,90 38,80 47,86', '34,93 27,85 37,91', '24,93 18,87 27,92'].forEach(
    (s) => p.form(wing, s, { smooth: false, light: 0.56, round: 1 })
  )
  // far legs
  p.limb(scale, '72,82 82,88 76,96 80,104', [9, 6.4, 4.2, 3.4], { light: 0.3 })
  foot(77, 102, 0.34)
  p.limb(scale, '94,72 106,80 101,91 106,101', [7, 5, 3.6, 3], { light: 0.32 })
  foot(103, 99, 0.36)
  // fins down the back of the neck
  ;[
    '104,22 98,30 88,16',
    '98,28 94,37 80,26',
    '93,36 89,45 74,37',
    '87,45 82,54 69,48',
    '52,62 45,68 37,55',
  ].forEach((s) => p.form(wing, s, { smooth: false, light: 0.54, round: 2 }))
  // body and curved neck, plated in front
  p.form(
    scale,
    '40,78 45,63 58,54 76,52 92,55 100,66 95,82 80,91 58,94 45,90',
    {
      light: 0.48,
      round: 14,
      amt: 0.4,
      folds: [
        [-0.16, 2.2, '62,60 57,74 62,86'],
        [-0.12, 1.6, '76,66 74,76 78,86'],
      ],
    }
  )
  p.limb(scale, '84,66 98,56 99,40 104,25', [14, 10.5, 7.4, 6.4], {
    light: 0.5,
  })
  p.limb(cream, '92,82 103,71 108,56 106,41 109,31', [4, 6, 4.6, 3.4, 2.2], {
    light: 0.56,
    amt: 0.26,
    bands: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82].map((at) => [
      at,
      0.018,
      -0.3,
    ]),
  })
  // near legs
  p.limb(scale, '58,78 64,90 50,96 54,105', [13, 9, 5.4, 4], { light: 0.54 })
  foot(50, 103, 0.54)
  p.limb(scale, '86,74 96,84 88,94 92,105', [9, 6.4, 4.4, 3.4], { light: 0.54 })
  foot(88, 103, 0.54)
  // near wing
  p.form(
    wing,
    '72,62 60,34 48,4 8,2 16,14 4,28 18,34 14,50 31,48 35,64 50,57 58,66',
    {
      smooth: false,
      light: 0.5,
      round: 2,
      amt: 0.16,
      folds: [
        [-0.2, 5, '46,8 26,14 8,28'],
        [-0.2, 5, '48,10 32,28 17,48'],
        [-0.2, 5, '50,12 42,38 36,62'],
        [0.14, 4, '52,18 54,40 58,60'],
      ],
    }
  )
  bones(
    [
      '48,4 28,3 9,2',
      '48,4 26,14 5,28',
      '48,4 32,26 15,49',
      '48,4 44,34 35,63',
    ],
    0.6
  )
  p.limb(scale, '74,62 60,34 48,4', [6, 3.8, 2.6], { light: 0.58 })
  p.form(cream, '46,5 50,-7 52,5', { smooth: false, light: 0.7, round: 1 })
  // head: far horn, jaw, sleek wedge of a skull
  p.lock(cream, '108,17 98,12 88,10 79,11', 2.6, {
    light: 0.4,
    shine: 0.16,
    shadow: 0.1,
  })
  p.form(scale, '103,27 113,29 124,30 134,31 129,35 116,36 106,33', {
    smooth: false,
    light: 0.4,
    round: 2,
  })
  p.form([scale[0]], '108,27 136,26 133,33 110,33', { smooth: false })
  p.form(
    scale,
    '98,26 101,17 108,12 117,13 126,18 137,23 139,28 132,30 120,29 112,31 103,32',
    { light: 0.54, round: 6, amt: 0.34 }
  )
  p.line(scale, 0.06, '112,31 121,30 131,31 136,30')
  p.color('#fffbe8', '125,31 125,32 132,31')
  // cheek fins and swept back horn
  ;['107,29 98,36 92,33 100,28', '106,26 94,28 89,23 101,22'].forEach((s) =>
    p.form(wing, s, { smooth: false, light: 0.58, round: 2 })
  )
  p.lock(cream, '110,14 101,6 89,2 80,-5', 3.4, {
    light: 0.58,
    shine: 0.2,
    shadow: 0.16,
  })
  // narrow eye under a ridge
  p.form([scale[0]], '111,17 121,20 119,23 113,21', {
    smooth: false,
    shadow: 0,
  })
  p.limb(scale, '108,14 115,16 123,20', [1.6, 1.8, 0.9], { light: 0.66 })
  p.color('#fff4b0', '115,20 116,20')
  p.color('#ffc83a', '117,20 117,21 118,21 116,21')
  p.dot(scale, 0.05, '134,24 135,25')
  return p.sprite(74)
}
export const dragonOrangeSprite = () => dragon(RAMPS.scarlet, RAMPS.red)
export const dragonBlueSprite = () => dragon(RAMPS.azure, RAMPS.purple)
// the goblin cutpurse, in a thief's dark hood and a plum scarf
export const cutpurseSprite = () =>
  goblinSprite({ hood: RAMPS.shadow, red: RAMPS.plum, leather: RAMPS.grey })

// The bosses are the same monsters in grander colors, shown larger
export const bossOgreSprite = () =>
  ogreSprite({ ogre: RAMPS.steel, red: RAMPS.purple, steel: RAMPS.brass })
export const bossMageSprite = () =>
  darkMageSprite({ shadow: RAMPS.red, violet: RAMPS.fire })
export const bossDragonSprite = () => dragon(RAMPS.brass, RAMPS.red)
