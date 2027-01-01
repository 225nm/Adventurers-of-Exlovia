import { TonePainting, RAMPS } from './tones'

// The warlock: swept silver hair, a long dark coat lined in plum, a grimoire at the hip and a curse
// burning violet in the outstretched hand
export const warlockSprite = (step) => {
  const p = new TonePainting(98, 74, 0, step)
  const boot = (x, light) => {
    p.form(
      RAMPS.brown,
      `${x},64 ${x + 6},64 ${x + 7},67 ${x + 11},69 ${x + 12},71 ${x - 1},71 ${x - 1},67`,
      { smooth: false, light, round: 2, amt: 0.22 }
    )
  }
  // hair swept back in sharp locks
  const back = [
    '41,13 33,14 24,17',
    '41,15 33,18 25,23',
    '41,17 34,22 28,28',
    '41,12 34,10 26,9',
    '42,19 37,25 33,31',
  ]
  back.forEach((l, i) =>
    p.lock(RAMPS.white, l, 3, {
      light: 0.42 + (i % 2) * 0.08,
      shine: 0.22,
      at: 0.4,
      shadow: 0.16,
    })
  )
  // coat tails blowing back, the plum lining showing
  p.sway('41,33', '1,3', () => {
    p.form(
      RAMPS.hood,
      '41,30 35,34 30,42 23,49 13,53 19,56 14,61 24,60 32,62 39,56 43,45',
      {
        light: 0.4,
        round: 3,
        amt: 0.22,
        smooth: false,
        folds: [
          [0.18, 1.8, '38,36 30,46 18,53'],
          [-0.2, 1.6, '40,41 33,51 21,58'],
          [0.16, 1.4, '41,46 35,56 27,60'],
        ],
      }
    )
    p.form(RAMPS.plum, '39,47 33,54 27,59 33,60 38,56 42,49', {
      smooth: false,
      light: 0.36,
      round: 2,
      amt: 0.2,
    })
  })
  // far leg
  p.leg('far', '44,47 52,55 54,66', () => {
    p.limb(RAMPS.shadow, '44,47 52,55', [3.8, 3.1], { light: 0.42 })
    p.limb(RAMPS.brown, '52,55 54,60 54,66', [3.2, 2.9, 2.4], { light: 0.34 })
    boot(51, 0.36)
  })
  // near leg
  p.leg('near', '39,47 31,56 25,66', () => {
    p.limb(RAMPS.shadow, '39,47 31,56', [4.2, 3.3], { light: 0.5, amt: 0.26 })
    p.limb(RAMPS.brown, '31,56 27,61 25,66', [3.4, 3.1, 2.4], { light: 0.44 })
    boot(22, 0.46)
  })
  // far arm, reaching out with the curse
  p.limb(RAMPS.hood, '47,33 55,31 61,29', [3, 2.7, 2.3], { light: 0.4 })
  p.line(RAMPS.violet, 0.6, '59,26 59,32')
  p.limb(RAMPS.skin, '63,29 65,28', [2.4, 2.1], { light: 0.6 })
  p.dot(RAMPS.skin, 0.4, '66,27 66,28 65,30')
  // coat
  p.form(
    RAMPS.hood,
    '37,30 44,29 50,31 50,37 49,44 52,53 45,55 39,52 33,54 36,44 36,36',
    {
      light: 0.48,
      round: 4,
      amt: 0.24,
      folds: [
        [-0.2, 1.3, '42,46 40,53'],
        [0.18, 1.3, '38,45 35,52'],
        [-0.18, 1.2, '47,45 49,53'],
      ],
    }
  )
  p.line(RAMPS.violet, 0.66, '45,31 46,37 46,44 48,53')
  p.form(RAMPS.plum, '36,41 49,41 49,44 36,44', {
    smooth: false,
    light: 0.34,
    round: 2,
  })
  p.form(RAMPS.brass, '42,40 46,40 46,45 42,45', {
    smooth: false,
    light: 0.56,
    round: 2,
  })
  p.dot(RAMPS.violet, 0.8, '44,42')
  // the grimoire, held at the hip
  p.form(RAMPS.cream, '31,41 41,40 42,51 32,52', {
    smooth: false,
    light: 0.6,
    round: 1,
    amt: 0.2,
  })
  p.form(RAMPS.plum, '29,40 40,39 41,50 30,51', {
    smooth: false,
    light: 0.46,
    round: 2,
    amt: 0.24,
  })
  p.line(RAMPS.brass, 0.62, '30,44 40,43')
  p.dot(RAMPS.brass, 0.7, '29,40 30,40 40,39 39,39 30,51 41,50')
  p.form(RAMPS.brass, '33,43 36,43 36,46 33,46', { light: 0.58, round: 1 })
  p.dot(RAMPS.violet, 0.9, '34,44 35,45')
  // near arm, round the book
  p.limb(RAMPS.hood, '37,32 32,38 34,44', [3.4, 3.1, 2.8], { light: 0.5 })
  p.line(RAMPS.violet, 0.6, '31,42 36,44')
  p.limb(RAMPS.skin, '36,45 37,45', [2.2, 2.1], { light: 0.6 })
  // high collar and shoulders
  p.limb(RAMPS.skin, '46,24 45,29', [2.6, 2.6], { light: 0.3 })
  p.form(RAMPS.hood, '35,27 43,26 50,27 53,30 50,33 43,34 37,36 31,35 32,30', {
    light: 0.5,
    round: 4,
    amt: 0.26,
    folds: [
      [-0.22, 1.3, '38,31 45,32 52,29'],
      [0.2, 1.4, '35,29 33,34'],
    ],
  })
  p.form(RAMPS.plum, '38,20 42,23 42,29 37,29 35,24', {
    light: 0.38,
    round: 2,
    amt: 0.2,
  })
  p.line(RAMPS.violet, 0.7, '31,34 37,35 43,33 50,32')
  p.form(RAMPS.brass, '45,29 48,29 48,32 45,32', { light: 0.6, round: 2 })
  p.dot(RAMPS.violet, 0.9, '46,30')
  // face
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.66,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.26, 1.8, '43,22 46,26 49,27')
  p.tone(-0.28, 2.2, '42,15 54,15')
  p.color('#1c0f22', '46,17 47,17 48,17 49,17 50,18 46,18')
  p.color('#f4f0fc', '47,19 47,20')
  p.color('#2c1440', '48,19 49,19 48,20')
  p.color('#8650b0', '49,20 48,21 49,21')
  p.color('#dcb4f4', '48,22 49,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.9, '51,21 51,22 52,21')
  p.color('#c87a74', '46,23 47,23')
  // hair: a sharp fringe over the brow and the crown swept back
  p.form(
    RAMPS.white,
    '55,13 52,8 46,5 39,5 34,8 31,12 33,17 38,18 42,15 47,12 51,12',
    {
      light: 0.56,
      round: 4,
      amt: 0.3,
      folds: [
        [0.2, 1.6, '48,7 40,8 35,12'],
        [-0.2, 1.4, '43,12 38,15'],
      ],
    }
  )
  const fringe = [
    '50,11 54,13 56,17',
    '48,11 51,14 52,18',
    '46,11 47,15 48,19',
    '44,12 43,17 44,22',
    '42,13 40,19 41,24',
  ]
  fringe.forEach((l, i) =>
    p.lock(RAMPS.white, l, i === 4 ? 2.4 : 1.9, {
      light: 0.54 + (i % 2) * 0.08,
      shine: 0.3,
      at: 0.45,
      shadow: 0.2,
    })
  )
  // the curse: a violet flame over the palm
  const flame = [
    ['66,28 68,23 67,17 69,12', 3.2, 0.5],
    ['66,28 64,24 63,19', 2.2, 0.56],
    ['67,28 70,24 72,20', 2, 0.6],
    ['66,27 67,23 66,19', 1.6, 0.78],
  ]
  flame.forEach(([l, width, light]) =>
    p.lock(RAMPS.violet, l, width, { light, shine: 0.3, at: 0.3, shadow: 0 })
  )
  p.color('#f4dcff', '66,25 67,24 66,23')
  p.color('#dcb4f4', '67,22 65,26')
  p.dot(RAMPS.violet, 0.9, '71,15 62,15 73,23')

  return p.sprite(42)
}
