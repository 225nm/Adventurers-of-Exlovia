import { TonePainting, RAMPS } from './tones'

// The death knight: dark slate plate traced with frost, a deep blue cape, long black hair and a
// greatsword whose runes glow ice blue
export const deathKnightSprite = (step) => {
  const p = new TonePainting(102, 76, 2, step)
  const boot = (x, light) => {
    p.form(
      RAMPS.hood,
      `${x},64 ${x + 6},64 ${x + 7},67 ${x + 12},69 ${x + 13},71 ${x - 1},71 ${x - 1},67`,
      { smooth: false, light, round: 2, amt: 0.22 }
    )
    p.line(RAMPS.crystal, 0.6, `${x},66 ${x + 6},66`)
  }
  // the cape, falling long behind
  p.sway('39,31', '2,1', () => {
    p.form(
      RAMPS.blue,
      '40,29 32,30 25,37 19,47 13,58 10,66 18,64 24,67 28,60 33,51 38,41',
      {
        light: 0.34,
        round: 2,
        amt: 0.2,
        smooth: false,
        folds: [
          [0.22, 1.5, '35,33 26,45 17,60'],
          [-0.22, 1.4, '38,37 31,50 25,62'],
        ],
      }
    )
  })
  // far leg
  p.leg('far', '43,46 52,53 54,66', () => {
    p.limb(RAMPS.hood, '43,46 52,53', [4.6, 3.6], { light: 0.38 })
    p.limb(RAMPS.hood, '52,53 54,59 54,66', [3.4, 3.2, 2.5], { light: 0.42 })
    boot(51, 0.44)
    p.form(RAMPS.hood, '49,53 53,50 57,53 56,58 52,59 49,57', {
      light: 0.56,
      round: 3,
    })
  })
  // near leg
  p.leg('near', '38,46 29,55 24,66', () => {
    p.limb(RAMPS.hood, '38,46 29,55', [4.8, 3.8], { light: 0.5 })
    p.limb(RAMPS.hood, '29,55 26,61 24,66', [3.6, 3.4, 2.5], { light: 0.56 })
    boot(21, 0.58)
    p.form(RAMPS.hood, '25,55 29,52 33,55 32,60 28,61 25,59', {
      light: 0.64,
      round: 3,
    })
    p.dot(RAMPS.crystal, 0.75, '29,57')
  })
  // the plated skirt
  p.form(RAMPS.hood, '35,42 49,42 53,49 48,52 42,49 37,53 29,52', {
    light: 0.5,
    round: 2,
    amt: 0.2,
    smooth: false,
    folds: [
      [0.2, 1.4, '38,44 34,51'],
      [-0.2, 1.4, '46,44 49,50'],
    ],
  })
  p.line(RAMPS.crystal, 0.62, '29,52 37,53 42,49 48,52 53,49')
  // far arm
  p.limb(RAMPS.hood, '48,32 52,38 51,42', [2.8, 2.6, 2.2], { light: 0.38 })
  // cuirass, with a frost rune
  p.form(RAMPS.hood, '36,30 43,29 50,30 51,35 49,40 48,43 37,43 36,37', {
    light: 0.56,
    round: 5,
    amt: 0.22,
    folds: [
      [0.3, 2.6, '47,31 48,35 47,38'],
      [-0.22, 1.1, '39,40 44,41 49,39'],
    ],
  })
  p.line(RAMPS.crystal, 0.7, '43,33 43,38')
  p.line(RAMPS.crystal, 0.6, '41,35 45,35')
  p.form(RAMPS.grey, '36,41 49,41 49,44 36,44', {
    smooth: false,
    light: 0.36,
    round: 2,
  })
  p.form(RAMPS.crystal, '42,40 45,40 45,45 42,45', {
    smooth: false,
    light: 0.5,
    round: 2,
  })
  // the greatsword, its runes glowing
  p.form(RAMPS.steel, '57,38 82,21 94,13 91,21 61,45', {
    smooth: false,
    light: 0.42,
    round: 1,
    amt: 0.1,
  })
  p.tone(0.4, 1.6, '59,39 82,22 92,15')
  p.tone(-0.24, 1.5, '62,44 89,23')
  p.dot(RAMPS.crystal, 0.8, '65,39 69,36 73,33 77,30 81,27 85,24')
  p.dot(RAMPS.crystal, 0.95, '67,38 75,32 83,26')
  p.form(RAMPS.hood, '53,34 57,33 63,46 59,48', {
    smooth: false,
    light: 0.6,
    round: 2,
    amt: 0.35,
  })
  p.dot(RAMPS.crystal, 0.85, '58,40')
  p.limb(RAMPS.grey, '46,48 57,41', [1.5, 1.5], { light: 0.44 })
  p.form(RAMPS.hood, '43,47 47,47 47,51 43,51', { light: 0.6, round: 2 })
  // near arm
  p.limb(RAMPS.hood, '36,35 35,42', [3.2, 2.8], { light: 0.5 })
  p.limb(RAMPS.hood, '35,42 41,45 48,45', [3, 2.9, 2.3], {
    light: 0.58,
    amt: 0.32,
    bands: [[0.72, 0.05, -0.22]],
  })
  p.limb(RAMPS.grey, '49,45 51,44', [2.7, 2.6], { light: 0.46, amt: 0.3 })
  // a pointed pauldron
  p.form(RAMPS.hood, '29,35 30,31 33,26 37,29 42,31 43,35 37,38 31,38', {
    light: 0.6,
    round: 5,
    amt: 0.26,
    folds: [[0.3, 1.8, '33,32 36,29']],
  })
  p.line(RAMPS.crystal, 0.62, '31,37 37,37 42,35')
  // neck and face
  p.limb(RAMPS.skin, '46,24 45,29', [3, 3], { light: 0.26 })
  p.form(RAMPS.hood, '37,28 43,27 50,28 52,31 44,32 38,32', {
    light: 0.5,
    round: 3,
  })
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.7,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.26, 1.8, '43,22 46,26 49,27')
  p.tone(-0.22, 2, '42,16 54,16')
  p.dot(RAMPS.skin, 0.5, '47,24 48,24')
  // narrow eyes the blue of ice
  p.color('#1c1428', '46,18 47,18 48,18 49,18 50,18 46,19')
  p.color('#e8fcff', '47,19 47,20')
  p.color('#1e5c98', '48,19 49,19 48,20')
  p.color('#64d4f8', '49,20')
  p.color('#b8f0fc', '48,21 49,21')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.85, '51,21 51,22 52,21')
  // long black hair under a silver circlet
  p.form(
    RAMPS.grey,
    '55,13 53,8 47,5 40,5 35,8 32,13 33,20 35,26 39,29 41,22 43,16 47,13 52,12',
    {
      light: 0.38,
      round: 4,
      amt: 0.3,
      folds: [
        [0.2, 1.6, '50,7 41,7 35,12'],
        [-0.22, 1.4, '38,14 36,24'],
      ],
    }
  )
  ;[
    '40,8 32,13 27,22 24,32',
    '39,10 33,17 30,26 29,36',
    '41,13 36,20 34,29 34,38',
    '50,9 55,12 57,17',
    '47,11 51,14 53,19',
    '44,12 43,17 44,22',
  ].forEach((l, i) =>
    p.lock(RAMPS.grey, l, i < 3 ? 2.6 : 1.9, {
      light: 0.36 + (i % 2) * 0.06,
      shine: 0.3,
      at: 0.4,
      shadow: 0.14,
    })
  )
  p.line(RAMPS.steel, 0.6, '36,12 41,9 47,8 53,10')
  p.dot(RAMPS.crystal, 0.9, '47,8')

  return p.sprite(42)
}
