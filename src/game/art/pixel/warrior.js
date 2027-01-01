import { TonePainting, RAMPS } from './tones'

// The warrior: wild red hair and scarf, steel armor over a blue coat, sword held ready
export const warriorSprite = (step) => {
  const p = new TonePainting(98, 74, 0, step)
  const boot = (x, light) => {
    p.form(
      RAMPS.steel,
      `${x},64 ${x + 6},64 ${x + 7},67 ${x + 11},69 ${x + 12},71 ${x - 1},71 ${x - 1},67`,
      { smooth: false, light, round: 2, amt: 0.22 }
    )
    p.tone(-0.22, 0.9, `${x + 5},66 ${x + 6},70`)
  }
  // scarf tails
  p.sway('40,31', '1,3', () => {
    p.form(
      RAMPS.red,
      '40,29 32,27 24,29 16,26 6,29 11,31 8,35 17,34 25,36 33,34 40,34',
      {
        light: 0.46,
        round: 2,
        amt: 0.2,
        smooth: false,
        folds: [
          [0.22, 1.5, '36,30 25,31 12,29'],
          [-0.2, 1.4, '38,33 26,34 14,33'],
        ],
      }
    )
    p.form(
      RAMPS.red,
      '39,32 32,35 26,40 19,42 12,47 18,47 17,50 26,47 33,43 40,37',
      {
        light: 0.34,
        round: 2,
        amt: 0.2,
        smooth: false,
        folds: [[0.16, 1.4, '36,35 27,42 17,46']],
      }
    )
  })
  // far leg
  p.leg('far', '43,46 52,53 54,66', () => {
    p.limb(RAMPS.brown, '43,46 52,53', [4.6, 3.6], { light: 0.34 })
    p.limb(RAMPS.steel, '52,53 54,59 54,66', [3.4, 3.2, 2.5], { light: 0.4 })
    boot(51, 0.44)
    p.form(RAMPS.steel, '49,53 53,51 57,54 56,58 52,59 49,57', {
      light: 0.5,
      round: 3,
    })
  })
  // near leg
  p.leg('near', '38,46 29,55 24,66', () => {
    p.limb(RAMPS.brown, '38,46 29,55', [4.8, 3.8], { light: 0.42 })
    p.limb(RAMPS.steel, '29,55 26,61 24,66', [3.6, 3.4, 2.5], { light: 0.54 })
    boot(21, 0.56)
    p.form(RAMPS.steel, '25,55 29,53 33,56 32,60 28,61 25,59', {
      light: 0.6,
      round: 3,
    })
    p.dot(RAMPS.brass, 0.7, '28,60 29,60')
  })
  // coat
  p.sway('43,42', '2,0', () => {
    p.form(RAMPS.blue, '44,42 49,42 54,46 59,51 54,54 47,50', {
      light: 0.4,
      round: 2,
      amt: 0.2,
      smooth: false,
      folds: [[0.2, 1.5, '48,43 56,50']],
    })
    p.form(RAMPS.blue, '35,42 48,42 47,49 43,55 38,51 32,55 23,54 28,48', {
      light: 0.46,
      round: 2,
      amt: 0.2,
      smooth: false,
      folds: [
        [0.22, 1.5, '36,44 31,49 26,53'],
        [-0.2, 1.6, '39,43 35,49 31,54'],
        [0.16, 1.3, '43,45 42,53'],
        [-0.2, 1.3, '46,44 45,51'],
      ],
    })
    p.line(RAMPS.brass, 0.6, '24,53 31,54 38,50 42,54')
    p.line(RAMPS.brass, 0.5, '54,53 58,51')
  })
  // far arm
  p.limb(RAMPS.blue, '48,32 52,38 51,42', [2.8, 2.6, 2.2], { light: 0.34 })
  // cuirass, narrow at the waist
  p.form(RAMPS.steel, '36,30 43,29 50,30 51,35 49,40 48,43 37,43 36,37', {
    light: 0.5,
    round: 5,
    amt: 0.2,
    folds: [
      [0.28, 2.6, '47,31 48,35 47,38'],
      [-0.22, 1.1, '39,40 44,41 49,39'],
    ],
  })
  p.form(RAMPS.brown, '36,42 49,42 49,45 36,45', {
    smooth: false,
    light: 0.42,
    round: 2,
  })
  p.form(RAMPS.brass, '43,41 47,41 47,46 43,46', {
    smooth: false,
    light: 0.6,
    round: 2,
  })
  // neck, with the scarf wrapped round it
  p.limb(RAMPS.skin, '46,24 45,29', [3, 3], { light: 0.3 })
  p.form(RAMPS.red, '36,28 42,27 49,28 53,27 54,30 50,33 43,34 36,32', {
    light: 0.5,
    round: 3,
    amt: 0.24,
    folds: [
      [-0.22, 1.1, '38,31 45,32 53,29'],
      [0.2, 1.2, '42,28 47,29 52,28'],
    ],
  })
  // sword
  p.form(RAMPS.steel, '55,39 80,23 90,17 87,24 59,45', {
    smooth: false,
    light: 0.58,
    round: 1,
    amt: 0.1,
  })
  p.tone(0.45, 1.9, '57,39 80,24 88,18')
  p.tone(-0.26, 1.5, '60,44 86,25')
  p.line(RAMPS.steel, 0.4, '58,42 82,26')
  p.form(RAMPS.brass, '52,35 55,34 61,46 58,48', {
    smooth: false,
    light: 0.6,
    round: 2,
    amt: 0.35,
  })
  p.dot(RAMPS.crystal, 0.75, '56,40')
  p.dot(RAMPS.crystal, 0.5, '57,41 56,41')
  p.limb(RAMPS.red, '46,48 56,41', [1.4, 1.4], { light: 0.4 })
  p.form(RAMPS.brass, '43,47 47,47 47,51 43,51', { light: 0.6, round: 2 })
  // near arm
  p.limb(RAMPS.blue, '36,35 35,42', [3.2, 2.8], { light: 0.48 })
  p.limb(RAMPS.steel, '35,42 41,45 47,45', [3, 2.9, 2.3], {
    light: 0.54,
    amt: 0.32,
    bands: [[0.72, 0.05, -0.22]],
  })
  p.limb(RAMPS.brown, '48,45 50,44', [2.7, 2.6], { light: 0.5, amt: 0.3 })
  p.dot(RAMPS.brown, 0.2, '50,45 51,45 50,47 51,46')
  // pauldron
  p.form(RAMPS.steel, '31,37 33,34 39,34 41,38 37,41 32,41', {
    light: 0.4,
    round: 3,
    amt: 0.2,
  })
  p.line(RAMPS.brass, 0.5, '33,40 37,40 40,38')
  p.form(RAMPS.steel, '30,34 32,30 36,29 41,31 42,35 36,37 31,37', {
    light: 0.52,
    round: 5,
    amt: 0.26,
    folds: [[0.3, 1.8, '33,33 36,31']],
  })
  p.line(RAMPS.brass, 0.6, '31,36 36,36 41,35')
  // face
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.7,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.26, 1.8, '43,22 46,26 49,27')
  p.tone(-0.2, 2, '42,16 54,16')
  p.dot(RAMPS.skin, 0.5, '47,24 48,24')
  p.dot(RAMPS.skin, 0.36, '51,24 52,24')
  // eye
  p.color('#24141c', '47,18 48,18 49,18 50,18 46,19')
  p.color('#f4f8fc', '47,19 47,20 47,21')
  p.color('#14203e', '48,19 49,19 49,20 48,20')
  p.color('#3c84c8', '49,21 48,21')
  p.color('#8cccf0', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.9, '51,21 51,22 52,21')
  p.color('#e88c78', '46,23 47,23')
  // hair: spikes behind, the crown, then the locks that fall over it
  const behind = [
    '41,18 39,24 37,29',
    '40,17 34,22 30,28',
    '40,16 32,19 25,24',
    '40,13 32,14 23,18',
    '40,11 33,9 25,10',
    '42,10 36,6 29,4',
    '44,10 41,5 36,1',
    '47,10 47,5 45,1',
    '49,10 53,5 55,2',
  ]
  behind.forEach((l, i) =>
    p.lock(RAMPS.redHair, l, 3.6, {
      light: i < 3 ? 0.4 : 0.58,
      shine: 0.2,
      at: 0.55,
      shadow: 0.1,
    })
  )
  p.form(RAMPS.redHair, '34,14 35,8 39,5 46,3 52,5 55,11 45,13 42,19 36,19', {
    light: 0.56,
    round: 5,
    amt: 0.16,
  })
  const over = [
    '43,6 36,9 31,14 28,20',
    '43,6 37,11 34,18 31,24',
    '44,6 40,11 37,18 36,25',
    '45,6 42,11 41,17 40,24',
    '48,5 54,7 58,11 59,14',
    '48,5 53,9 56,13 56,18',
    '47,5 51,10 53,14 52,18',
    '46,5 48,10 50,14 49,17',
    '46,5 46,11 46,15 47,18',
    '45,5 44,11 43,17 44,22',
  ]
  over.forEach((l, i) =>
    p.lock(RAMPS.redHair, l, 2.3, {
      light: 0.54 + (i % 2) * 0.07,
      shine: 0.36,
      at: 0.36,
      shadow: 0.13,
    })
  )

  return p.sprite(42)
}
