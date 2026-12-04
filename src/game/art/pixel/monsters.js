import { TonePainting, RAMPS } from './tones'

// The monsters, painted in tones like the heroes. They face right, toward the party

// mirrors points around a vertical line
const mirror = (text, middle) =>
  text
    .split(' ')
    .map((point) => {
      const [x, y] = point.split(',')
      return `${2 * middle - x},${y}`
    })
    .join(' ')

// A slime: a sagging dome of green jelly that light shines through, with hollow eyes and a gaping maw
export const slimeSprite = () => {
  const p = new TonePainting(66, 48)
  const { slime } = RAMPS
  p.form(slime, '2,44 7,39 20,36 46,36 59,39 64,44 55,46 32,47 11,46', {
    light: 0.36,
    round: 3,
    amt: 0.24,
  })
  p.form(
    slime,
    '7,42 7,32 11,21 18,12 27,7 37,6 47,10 54,19 58,30 59,41 48,44 32,45 17,44',
    {
      light: 0.5,
      round: 12,
      amt: 0.34,
      folds: [
        [0.34, 5, '56,30 53,39 41,42'],
        [-0.16, 7, '28,24 34,33 46,30'],
        [0.36, 3, '14,28 18,19 26,12'],
        [-0.14, 2, '22,32 20,39 22,44'],
      ],
    }
  )
  p.color('#f4fff0', '17,23 17,22 18,21 18,20 19,19 20,18 21,17 18,22 19,20')
  // bubbles and drips
  p.limb(slime, '22,34 22,34.1', [2.4, 2.4], { light: 0.62, amt: 0.3 })
  p.limb(slime, '27,40 27,40.1', [1.6, 1.6], { light: 0.66, amt: 0.3 })
  p.limb(slime, '46,15 46,15.1', [1.7, 1.7], { light: 0.7, amt: 0.3 })
  // slanted hollow eyes with a glint deep inside, and the maw with strings of slime across it
  p.form(slime, '31,19 36,21 40,25 38,28 34,27 31,23', {
    light: 0.02,
    round: 1,
    amt: 0,
  })
  p.form(slime, '54,18 50,21 46,25 48,28 52,27 54,23', {
    light: 0.02,
    round: 1,
    amt: 0,
  })
  p.color('#e8ff8a', '36,25 37,25 36,26 49,25 50,25 50,26')
  p.form(slime, '32,33 38,31 47,31 53,33 51,38 45,41 38,40 34,37', {
    light: 0.04,
    round: 1,
    amt: 0,
  })
  p.line(slime, 0.62, '38,31 38,35')
  p.line(slime, 0.62, '46,31 46,37')
  p.dot(slime, 0.7, '42,32 42,33 50,33 35,33 41,39 42,39 47,39')
  return p.sprite(33)
}

// A bat with spread wings: long fingers through a thin membrane, a furry body and big ears
export const batSprite = () => {
  const p = new TonePainting(84, 50)
  const { violet } = RAMPS
  const M = 42
  const both = (draw) =>
    [(text) => text, (text) => mirror(text, M)].forEach((side, i) =>
      draw(side, i)
    )
  both((side, i) => {
    const light = 0.36 + i * 0.1
    p.form(
      violet,
      side(
        '46,22 52,12 60,5 70,4 81,12 77,17 79,27 71,24 68,34 60,28 55,37 47,31'
      ),
      {
        smooth: false,
        light,
        round: 2,
        amt: 0.12,
        folds: [
          [-0.16, 2.4, side('61,8 73,15 78,24')],
          [-0.16, 2.4, side('59,9 66,20 68,31')],
          [-0.16, 2.4, side('57,10 57,22 55,34')],
        ],
      }
    )
    p.limb(violet, side('60,6 70,12 79,26'), [1.2, 1, 0.7], {
      light: light + 0.2,
    })
    p.limb(violet, side('59,6 65,18 68,33'), [1.2, 1, 0.7], {
      light: light + 0.2,
    })
    p.limb(violet, side('59,6 58,20 55,36'), [1.2, 1, 0.7], {
      light: light + 0.2,
    })
    p.limb(violet, side('46,24 52,14 60,5 81,12'), [2.2, 1.7, 1.5, 0.7], {
      light: light + 0.16,
    })
    p.form(violet, side('59,5 60,0 62,5'), {
      smooth: false,
      light: 0.7,
      round: 1,
    })
  })
  // feet, then the furry body
  both((side) =>
    p.limb(RAMPS.brown, side('44,38 45,44'), [1.5, 1], { light: 0.5 })
  )
  p.form(violet, '34,22 42,19 50,22 51,32 47,39 42,42 37,39 33,32', {
    light: 0.46,
    round: 7,
    amt: 0.3,
  })
  ;[
    '37,27 36,33 37,38',
    '47,27 48,33 47,38',
    '40,28 39,34 40,40',
    '44,28 45,34 44,40',
    '42,27 42,33 42,41',
  ].forEach((l) =>
    p.lock(violet, l, 2, { light: 0.6, shine: 0.16, shadow: 0.16 })
  )
  // head
  both((side) => {
    p.form(violet, side('43,14 47,1 52,4 52,15 48,20'), {
      smooth: false,
      light: 0.44,
      round: 2,
    })
    p.form(RAMPS.red, side('46,14 48,5 50,7 50,14'), {
      smooth: false,
      light: 0.42,
      round: 1,
    })
  })
  p.form(violet, '33,17 37,12 42,11 47,12 51,17 50,24 46,28 38,28 34,24', {
    light: 0.54,
    round: 6,
    amt: 0.3,
  })
  both((side) => {
    p.color('#3c0410', side('44,17 45,17 46,17 47,17 48,16'))
    p.color('#ff3a2a', side('45,18 46,18 47,18 45,19 46,19 47,19'))
  })
  p.color('#ffe08a', '46,18 38,18')
  p.dot(violet, 0.08, '41,22 42,22 43,22 42,21')
  p.line(violet, 0.04, '38,24 40,25 44,25 46,24')
  p.color('#fffbe8', '39,25 39,26 45,25 45,26')
  return p.sprite(M)
}

// A wisp: a spirit of living flame, white hot inside, with burning hollow eyes
const wisp = (ramp, dark) => {
  const p = new TonePainting(60, 66)
  p.glowing = true
  const flames = [
    ['20,50 10,42 13,30 6,20', 6.5],
    ['40,50 49,41 45,30 53,20', 6.5],
    ['24,48 15,32 22,20 15,8', 8.5],
    ['36,48 45,32 37,21 44,10', 8.5],
    ['34,50 38,36 33,24 35,13', 8],
    ['30,50 25,30 34,17 28,2', 10],
  ]
  const layers = [
    [1, 0.26, '10,44 14,34 30,28 46,34 50,44 45,55 30,63 15,55'],
    [0.72, 0.5, '14,45 18,37 30,32 42,37 46,45 41,54 30,60 19,54'],
    [0.42, 0.72, '18,46 22,40 30,36 38,40 42,46 38,53 30,57 22,53'],
  ]
  // each layer is a smaller, hotter flame inside the last
  layers.forEach(([size, light, body]) => {
    p.form(ramp, body, { light, round: 3, amt: 0.06, shadow: 0 })
    flames.forEach(([line, width]) =>
      p.lock(ramp, line, width * size, {
        light: light + 0.06,
        shine: 0.06,
        at: 0.2,
        shadow: 0,
      })
    )
  })
  // sparks
  p.dot(ramp, 0.6, '4,14 5,14 55,13 22,3 50,6 10,10')
  // eyes slanting down to the middle, and a jagged mouth
  p.form([dark], '18,38 24,41 27,45 24,47 20,45', { smooth: false, shadow: 0 })
  p.form([dark], '43,38 37,41 34,45 37,47 41,45', { smooth: false, shadow: 0 })
  p.dot(ramp, 0.9, '23,43 24,44 38,43 37,44')
  p.form(
    [dark],
    '21,50 24,52 26,50 29,53 32,50 35,52 40,49 37,55 31,58 25,56',
    { smooth: false, shadow: 0 }
  )
  return p.sprite(30)
}
export const wispFireSprite = () => wisp(RAMPS.fire, '#5a1008')
export const wispIceSprite = () => wisp(RAMPS.ice, '#10285c')

// A goblin: long ears and nose, yellow eyes, a leather vest, and a spear held ready
export const goblinSprite = () => {
  const p = new TonePainting(92, 74)
  const { goblin, leather, brown } = RAMPS
  // far leg and arm
  p.limb(goblin, '46,50 52,57 50,64', [4.6, 3.6, 2.6], { light: 0.36 })
  p.form(goblin, '47,63 53,63 59,67 60,70 47,70', {
    smooth: false,
    light: 0.4,
    round: 2,
  })
  p.limb(goblin, '49,37 57,41 62,36', [3.6, 3, 2.4], { light: 0.38 })
  // near leg
  p.limb(goblin, '37,50 29,57 30,64', [5, 4, 2.8], { light: 0.5 })
  p.form(goblin, '27,63 33,63 39,67 41,70 26,70', {
    smooth: false,
    light: 0.52,
    round: 2,
  })
  p.dot(RAMPS.cream, 0.7, '38,69 40,69 57,69 59,69')
  // loincloth and vest
  p.form(brown, '33,46 51,45 53,53 48,57 45,53 40,60 36,54 31,55', {
    smooth: false,
    light: 0.5,
    round: 2,
    folds: [
      [-0.2, 1.4, '42,47 40,56'],
      [-0.18, 1.2, '47,47 48,55'],
    ],
  })
  p.form(leather, '33,35 41,31 49,32 53,38 51,47 42,49 33,48 30,41', {
    light: 0.48,
    round: 6,
    amt: 0.3,
    folds: [
      [-0.3, 1, '45,33 46,40 44,48'],
      [0.14, 2, '35,37 34,44'],
    ],
  })
  p.line(RAMPS.brass, 0.5, '33,47 42,48 51,46')
  p.dot(leather, 0.85, '44,37 47,37 43,41 47,41')
  // spear
  p.limb(RAMPS.wood, '18,58 78,27', [1.3, 1.3], { light: 0.56 })
  p.form(RAMPS.steel, '75,26 78,20 89,20 83,29 78,31', {
    smooth: false,
    light: 0.64,
    round: 2,
  })
  p.dot(RAMPS.steel, 0.95, '80,23 81,22 82,22 83,22 84,21')
  p.limb(RAMPS.red, '74,29 77,31', [2, 1.6], { light: 0.5 })
  p.limb(goblin, '61,36 63,35', [2.8, 2.6], { light: 0.5 })
  // near arm
  p.limb(goblin, '35,38 29,44 33,49 40,47', [4, 3.6, 3.2, 2.6], { light: 0.54 })
  p.limb(leather, '31,48 36,49', [3.4, 3.2], { light: 0.56 })
  p.limb(goblin, '41,46 43,46', [3, 2.8], { light: 0.6 })
  p.dot(goblin, 0.3, '42,46 43,47 44,45')
  // head: far ear, skull, nose, near ear
  p.form(goblin, '49,14 57,6 66,3 62,12 55,19', {
    smooth: false,
    light: 0.36,
    round: 2,
  })
  p.form(goblin, '33,22 35,13 43,9 51,11 56,18 55,26 49,32 39,32 34,28', {
    light: 0.54,
    round: 8,
    amt: 0.32,
  })
  p.limb(goblin, '53,20 59,23 64,27', [2.8, 2.5, 1.5], { light: 0.6, amt: 0.3 })
  p.form(goblin, '40,20 30,11 12,8 17,15 26,23 37,27', {
    smooth: false,
    light: 0.56,
    round: 3,
  })
  p.form(RAMPS.ogre, '35,20 28,14 18,11 26,19 34,23', {
    smooth: false,
    light: 0.4,
    round: 2,
  })
  p.limb(RAMPS.brass, '25,22 25,24', [1.5, 1.5], { light: 0.6 })
  // eyes under a heavy brow, and a crooked grin
  p.line(goblin, 0.1, '44,16 47,17 51,19')
  p.color('#ffe24a', '46,18 47,18 48,19 46,19 47,19 46,20 47,20 48,20')
  p.color('#281008', '48,19 48,20')
  p.color('#ffe24a', '54,19')
  p.line(goblin, 0.05, '42,26 46,29 51,29 55,27')
  p.color('#fff6d8', '44,27 47,28 50,28 53,28 48,30')
  return p.sprite(41)
}

// A dark mage: a floating ragged robe, two eyes burning in the shadow of the hood, and a violet orb
export const darkMageSprite = () => {
  const p = new TonePainting(98, 92)
  const { shadow, violet, brass } = RAMPS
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
  p.limb(RAMPS.white, '75,34 79,32', [2, 1.7], { light: 0.5 })
  ;['79,32 83,33 88,31', '78,32 76,29 77,25', '79,31 81,29 80,26'].forEach(
    (l) => p.limb(RAMPS.white, l, [1.2, 0.9, 0.6], { light: 0.5 })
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
  p.limb(RAMPS.white, '60,52 63,53', [2.2, 1.8], { light: 0.5 })
  ;['63,52 67,50 70,52', '63,53 67,54 69,57', '62,54 64,57 65,60'].forEach(
    (l) => p.limb(RAMPS.white, l, [1.2, 1, 0.7], { light: 0.5 })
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
  p.color('#ff4ad0', '51,23 52,23 53,24 52,24 58,23 59,23 58,24')
  p.color('#ffd0f4', '53,23 58,22')
  p.color('#7a1a6a', '51,24 50,22 53,25 59,24 57,24')
  // the orb
  p.limb(violet, '83,24 83,24.1', [7, 7], { light: 0.56, amt: 0.4 })
  p.tone(0.3, 4, '85,27 85,28')
  p.color('#ffffff', '80,20 81,20 80,21')
  p.color('#ff9af0', '85,26 86,27 84,28 85,28')
  return p.sprite(47)
}

// An ogre: small head, huge belly, tusks, a hide loincloth, and a spiked club over the shoulder
export const ogreSprite = () => {
  const p = new TonePainting(112, 114, 18)
  const { ogre, leather, wood, cream, steel } = RAMPS
  // club, behind the head
  ;[
    '12,-8 12,-2 1,-8',
    '15,3 16,9 5,4',
    '17,-8 19,-2 28,-11',
    '21,3 21,9 32,3',
    '11,-8 18,-9 13,-18',
  ].forEach((s) => p.form(steel, s, { smooth: false, light: 0.62, round: 2 }))
  p.limb(wood, '26,30 20,12 14,-4', [2.4, 5, 7.5], {
    light: 0.48,
    amt: 0.36,
    bands: [
      [0.35, 0.03, -0.25],
      [0.6, 0.03, -0.25],
    ],
  })
  p.limb(steel, '17,2 17,2.1', [1.7, 1.7], { light: 0.6 })
  p.limb(steel, '13,-5 13,-5.1', [1.7, 1.7], { light: 0.6 })
  // far leg and arm
  p.limb(ogre, '64,70 69,80 67,90', [10, 8, 6], { light: 0.36 })
  p.form(ogre, '61,87 72,87 80,91 82,95 60,95', { light: 0.42, round: 3 })
  p.limb(ogre, '73,38 85,46 89,57', [7.5, 6.5, 5.4], { light: 0.4 })
  p.limb(leather, '87,52 89,56', [6.2, 6], { light: 0.44 })
  p.limb(ogre, '90,61 91,63', [6, 5.4], { light: 0.46 })
  p.line(ogre, 0.2, '90,64 95,62')
  p.line(ogre, 0.2, '90,67 95,65')
  // near leg
  p.limb(ogre, '45,70 40,80 41,90', [11, 9, 6.6], { light: 0.48 })
  p.form(ogre, '33,87 46,87 56,91 58,95 32,95', { light: 0.5, round: 3 })
  p.dot(cream, 0.75, '54,93 55,93 51,92 78,93 79,93 75,92')
  // torso: chest over a hanging belly
  p.form(
    ogre,
    '33,36 45,28 62,27 75,33 80,46 80,60 73,71 54,76 36,71 28,58 28,46',
    {
      light: 0.5,
      round: 15,
      amt: 0.4,
      folds: [
        [-0.24, 2.4, '38,47 50,52 62,50 74,45'],
        [-0.2, 2, '57,33 58,42 57,50'],
        [0.16, 8, '50,60 60,62 68,58'],
        [-0.16, 2, '36,64 52,71 70,66'],
      ],
    }
  )
  p.dot(ogre, 0.08, '62,64 63,64 62,65 63,65')
  p.dot(ogre, 0.24, '45,45 46,45 68,43 69,43')
  // scars
  p.line(ogre, 0.86, '66,53 72,58')
  p.dot(ogre, 0.2, '67,56 69,54 71,59 70,55')
  // loincloth
  p.form(
    leather,
    '34,68 54,74 75,68 77,76 69,79 66,87 60,81 54,90 47,82 40,85 33,77',
    {
      smooth: false,
      light: 0.46,
      round: 3,
      folds: [
        [-0.2, 1.8, '45,73 44,83'],
        [0.16, 1.8, '53,76 54,88'],
        [-0.2, 1.8, '62,74 64,84'],
      ],
    }
  )
  p.limb(RAMPS.brown, '33,67 54,73 76,67', [2.4, 2.6, 2.4], { light: 0.5 })
  p.form(cream, '51,68 59,68 61,73 58,77 57,80 53,80 52,77 49,73', {
    light: 0.64,
    round: 3,
  })
  p.color('#2a1410', '52,73 53,73 52,74 57,73 58,73 58,74 55,76')
  p.dot(cream, 0.1, '54,79 56,79')
  // near arm, the club resting in its fist
  p.limb(ogre, '37,39 25,48 20,39', [9, 7.6, 6], { light: 0.52 })
  p.limb(leather, '21,43 20,38', [6.6, 6.2], {
    light: 0.5,
    bands: [[0.5, 0.2, 0.12]],
  })
  p.limb(ogre, '22,33 25,29', [5.6, 5.2], { light: 0.56 })
  p.line(ogre, 0.22, '24,26 29,28')
  p.line(ogre, 0.22, '23,29 28,31')
  p.line(ogre, 0.22, '22,32 27,34')
  // head
  ;[
    '60,10 54,4 47,4',
    '60,10 56,1 51,-2',
    '61,10 61,2 58,-5',
    '62,10 65,4 64,-1',
  ].forEach((l) =>
    p.lock(RAMPS.brownHair, l, 2.6, { light: 0.46, shine: 0.2, shadow: 0.15 })
  )
  p.form(ogre, '50,20 52,12 60,7 69,10 74,17 76,26 70,33 58,33 51,28', {
    light: 0.54,
    round: 7,
    amt: 0.32,
  })
  p.form(ogre, '52,18 47,14 45,18 48,23 53,24', { light: 0.46, round: 2 })
  p.limb(RAMPS.brass, '46,24 46,24.1', [1.5, 1.5], { light: 0.7 })
  p.limb(ogre, '60,18 64,17 67,19 70,17 74,18', [1.1, 1.7, 1.4, 1.7, 1], {
    light: 0.5,
    amt: 0.3,
  })
  p.color('#ffd83a', '63,20 64,20 65,20 71,20 72,20')
  p.color('#40100a', '65,20 72,20 62,20')
  p.limb(ogre, '69,21 71,24', [1.8, 2.6], { light: 0.6 })
  p.dot(ogre, 0.06, '70,26 72,26')
  p.form([ogre[0]], '58,28 66,28 75,27 73,31 64,32', { smooth: false })
  p.form(cream, '60,30 62,30 62,23 60,25', {
    smooth: false,
    light: 0.75,
    round: 1,
  })
  p.form(cream, '70,30 73,30 73,23 71,25', {
    smooth: false,
    light: 0.75,
    round: 1,
  })
  p.color('#f0dcb4', '65,28 67,28')
  return p.sprite(53)
}

// A dragon: horned head on a long neck, raised wings, a pale plated belly and a tail with a blade
const dragon = (scale, wing) => {
  const p = new TonePainting(150, 118, 5)
  const { cream, scarlet } = RAMPS
  const claws = (x, y) =>
    [0, 4, 8].forEach((d) =>
      p.form(
        cream,
        `${x + d},${y - 2} ${x + d + 3},${y - 2} ${x + d + 4},${y + 1} ${x + d},${y + 1}`,
        { smooth: false, light: 0.75, round: 1 }
      )
    )
  // far wing
  p.form(wing, '76,52 74,28 84,10 98,2 94,14 100,24 92,30 94,42 86,44', {
    smooth: false,
    light: 0.28,
    round: 2,
    amt: 0.12,
  })
  p.limb(scale, '76,50 74,28 84,10 99,1', [3, 2.4, 2, 1], { light: 0.34 })
  // tail
  p.form(scale, '17,66 14,54 4,47 8,57 5,64 12,66', {
    smooth: false,
    light: 0.5,
    round: 2,
  })
  p.limb(scale, '56,84 38,97 20,94 11,80 14,64', [13, 8.5, 5.5, 3.4, 1.6], {
    light: 0.46,
  })
  // far legs
  p.limb(scale, '72,84 78,92 74,104', [9, 6.5, 4.5], { light: 0.3 })
  p.form(scale, '69,101 79,101 86,106 87,110 68,110', { light: 0.34, round: 2 })
  p.limb(scale, '92,74 103,86 100,101', [6.5, 5, 3.6], { light: 0.32 })
  p.form(scale, '96,99 103,99 109,103 110,107 96,107', {
    light: 0.36,
    round: 2,
  })
  ;[
    '103,21 101,28 91,17',
    '96,31 94,38 82,27',
    '91,41 88,48 76,37',
    '84,50 78,56 70,44',
    '50,62 44,67 37,56',
  ].forEach((s) => p.form(cream, s, { smooth: false, light: 0.56, round: 2 }))
  // body, neck and the plates down their front
  p.form(scale, '40,76 46,62 60,53 78,51 92,56 98,68 93,84 78,95 58,97 44,90', {
    light: 0.48,
    round: 15,
    amt: 0.4,
    folds: [[-0.14, 2.4, '60,60 56,74 62,88']],
  })
  p.limb(scale, '82,64 96,52 98,36 106,24', [15, 11.5, 8.5, 7.5], {
    light: 0.5,
  })
  p.limb(cream, '93,79 100,70 106,54 105,39 110,30', [5, 7, 5.6, 4, 2.6], {
    light: 0.56,
    amt: 0.26,
    bands: [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].map((at) => [
      at,
      0.018,
      -0.3,
    ]),
  })
  // scales catching the light
  p.dot(
    scale,
    0.78,
    '54,66 58,70 52,72 62,64 66,69 60,76 56,80 70,63 94,46 92,40 96,34 89,52'
  )
  // near hind leg
  p.limb(scale, '58,80 50,91 56,104', [12, 8.5, 5.2], { light: 0.54 })
  p.form(scale, '50,100 62,100 70,106 71,110 48,110', { light: 0.54, round: 3 })
  claws(60, 109)
  // near front leg
  p.limb(scale, '84,74 93,87 88,103', [8.5, 6, 4.2], { light: 0.54 })
  p.form(scale, '84,101 92,101 99,105 100,110 83,110', {
    light: 0.54,
    round: 2,
  })
  claws(89, 109)
  // near wing
  p.form(
    wing,
    '70,60 54,36 46,10 30,8 10,16 17,27 11,39 23,43 22,58 37,55 44,68 56,62',
    {
      smooth: false,
      light: 0.5,
      round: 2,
      amt: 0.16,
      folds: [
        [-0.2, 5, '44,14 28,20 16,27'],
        [-0.2, 5, '46,16 34,32 23,43'],
        [-0.2, 5, '48,18 44,40 37,55'],
        [0.16, 4, '48,24 54,44 58,58'],
      ],
    }
  )
  ;[
    '46,10 28,10 11,16',
    '46,10 26,24 11,39',
    '46,10 34,36 22,58',
    '46,10 48,40 44,68',
  ].forEach((l) => p.limb(scale, l, [1.8, 1.4, 0.8], { light: 0.6 }))
  p.limb(scale, '72,62 58,38 46,10', [5.4, 3.6, 2.4], { light: 0.58 })
  p.form(cream, '44,11 46,1 49,10', { smooth: false, light: 0.7, round: 1 })
  // head: horns, lower jaw, mouth, upper jaw
  p.lock(cream, '105,15 96,11 89,12 82,9', 2.4, {
    light: 0.5,
    shine: 0.2,
    shadow: 0.1,
  })
  p.form(scale, '102,24 112,29 124,31 133,31 130,35 118,37 106,35 100,30', {
    light: 0.42,
    round: 3,
  })
  p.form(scarlet, '110,25 126,24 133,30 122,32 111,30', {
    smooth: false,
    light: 0.3,
    round: 2,
  })
  p.form(
    scale,
    '98,22 102,14 110,9 118,12 128,15 138,19 139,24 130,26 118,26 108,30 100,29',
    { light: 0.56, round: 6, amt: 0.34 }
  )
  p.lock(cream, '109,13 102,5 94,3 86,-3', 2.8, {
    light: 0.6,
    shine: 0.2,
    shadow: 0.15,
  })
  p.limb(scale, '110,13 115,14 120,17', [2.2, 2.2, 1.2], { light: 0.66 })
  p.color('#ffe24a', '114,17 115,17 116,17 115,18 116,18 117,18')
  p.color('#20080a', '116,17 116,18')
  p.dot(scale, 0.05, '134,19 135,19')
  ;[117, 121, 125, 129].forEach((x) =>
    p.color('#fffbe8', `${x},26 ${x},27 ${x + 1},26`)
  )
  ;[120, 125, 130].forEach((x) => p.color('#f0dcb4', `${x},31 ${x},30`))
  return p.sprite(72)
}
export const dragonOrangeSprite = () => dragon(RAMPS.scarlet, RAMPS.red)
export const dragonBlueSprite = () => dragon(RAMPS.azure, RAMPS.blue)
