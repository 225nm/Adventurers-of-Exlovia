import { TonePainting, RAMPS } from './tones'

// The ranger: a green hood and cloak, leather tunic, a quiver and a drawn longbow
export const rangerSprite = (step) => {
  const p = new TonePainting(98, 74, 0, step)
  const boot = (x, light) => {
    p.form(
      RAMPS.leather,
      `${x},64 ${x + 6},64 ${x + 7},67 ${x + 11},69 ${x + 12},71 ${x - 1},71 ${x - 1},67`,
      { smooth: false, light, round: 2, amt: 0.22 }
    )
  }
  // cloak blowing back
  p.sway('40,31', '1,3', () => {
    p.form(
      RAMPS.green,
      '40,29 32,31 25,37 17,40 8,39 12,44 7,49 15,50 14,55 23,52 30,54 38,48 42,38',
      {
        light: 0.44,
        round: 3,
        amt: 0.22,
        smooth: false,
        folds: [
          [0.2, 2, '36,33 26,41 13,43'],
          [-0.22, 1.8, '38,37 28,45 14,48'],
          [0.16, 1.6, '38,40 30,48 19,52'],
          [-0.2, 1.4, '40,42 34,50'],
        ],
      }
    )
  })
  // far leg
  p.leg('far', '43,46 52,54 54,66', () => {
    p.limb(RAMPS.grey, '43,46 52,54', [4.4, 3.4], { light: 0.36 })
    p.limb(RAMPS.leather, '52,54 54,60 54,66', [3.3, 3, 2.4], { light: 0.34 })
    boot(51, 0.38)
    p.form(RAMPS.leather, '49,53 56,52 57,55 49,57', {
      smooth: false,
      light: 0.5,
      round: 1,
    })
  })
  // near leg
  p.leg('near', '39,46 30,55 25,66', () => {
    p.limb(RAMPS.grey, '39,46 30,55', [4.8, 3.7], { light: 0.34, amt: 0.26 })
    p.limb(RAMPS.leather, '30,55 27,61 25,66', [3.5, 3.2, 2.4], { light: 0.46 })
    boot(22, 0.48)
    p.form(RAMPS.leather, '26,53 34,55 33,59 25,57', {
      smooth: false,
      light: 0.62,
      round: 1,
    })
  })
  // quiver behind the shoulder, with red and white fletching
  p.limb(RAMPS.leather, '28,25 35,41', [3, 2.6], {
    light: 0.4,
    bands: [[0.2, 0.05, 0.25]],
  })
  for (const x of [24, 27, 30]) {
    p.limb(RAMPS.white, `${x},19 ${x + 1.5},24`, [1.3, 1.1], { light: 0.6 })
    p.limb(RAMPS.red, `${x - 0.5},18 ${x + 0.6},21`, [1.4, 1.2], { light: 0.5 })
  }
  // far arm, straight out to the bow
  p.limb(RAMPS.green, '47,33 55,34 61,34', [3, 2.7, 2.3], { light: 0.4 })
  p.limb(RAMPS.leather, '60,34 66,34', [2.5, 2.2], { light: 0.46 })
  // tunic
  p.form(
    RAMPS.leather,
    '37,30 44,29 50,31 50,37 48,42 50,50 43,52 38,49 32,51 36,42 36,36',
    {
      light: 0.5,
      round: 4,
      amt: 0.22,
      folds: [
        [-0.2, 1.3, '42,44 40,50'],
        [0.18, 1.3, '38,44 35,50'],
        [-0.18, 1.2, '47,44 47,50'],
      ],
    }
  )
  p.tone(-0.3, 1, '38,31 48,41')
  p.form(RAMPS.brown, '36,41 49,41 49,44 36,44', {
    smooth: false,
    light: 0.3,
    round: 2,
  })
  p.form(RAMPS.brass, '43,40 47,40 47,45 43,45', {
    smooth: false,
    light: 0.6,
    round: 2,
  })
  // bow, drawn
  p.limb(
    RAMPS.wood,
    '60,11 64,17 68,25 69,34 68,43 64,51 60,57',
    [0.9, 1.5, 1.8, 1.9, 1.8, 1.5, 0.9],
    { light: 0.56, amt: 0.3 }
  )
  p.limb(RAMPS.brass, '67,24 68,27', [2, 2], { light: 0.55 })
  p.limb(RAMPS.brass, '68,41 67,44', [2, 2], { light: 0.5 })
  p.line(RAMPS.white, 0.75, '60,11 51,33')
  p.line(RAMPS.white, 0.66, '60,57 51,35')
  // arrow
  p.line(RAMPS.wood, 0.62, '51,34 80,34')
  p.form(RAMPS.steel, '79,31 86,34 79,37 80,34', {
    smooth: false,
    light: 0.7,
    round: 1,
    amt: 0.15,
  })
  p.dot(RAMPS.steel, 0.7, '80,33 81,33 82,33 81,34 82,34 83,34 84,34')
  p.line(RAMPS.red, 0.6, '52,33 56,33')
  p.line(RAMPS.red, 0.45, '52,35 56,35')
  p.limb(RAMPS.skin, '67,34 68,35', [2.5, 2.4], { light: 0.6 })
  p.dot(RAMPS.skin, 0.36, '68,34 69,34 68,36 69,36')
  // near arm, drawing the string
  p.limb(RAMPS.green, '37,33 32,38', [3.4, 3], { light: 0.5 })
  p.limb(RAMPS.leather, '32,38 40,37 47,35', [3, 2.7, 2.2], {
    light: 0.54,
    amt: 0.32,
    bands: [
      [0.35, 0.04, -0.2],
      [0.65, 0.04, -0.2],
    ],
  })
  p.limb(RAMPS.skin, '49,35 50,34', [2.3, 2.1], { light: 0.64 })
  p.dot(RAMPS.skin, 0.38, '50,35 51,35')
  // cloak over the shoulders
  p.limb(RAMPS.skin, '46,24 45,29', [2.8, 2.8], { light: 0.3 })
  p.form(RAMPS.green, '36,27 43,27 50,27 53,30 50,33 43,34 37,37 31,36 32,31', {
    light: 0.5,
    round: 4,
    amt: 0.26,
    folds: [
      [-0.22, 1.3, '38,31 45,32 52,29'],
      [0.2, 1.4, '35,29 33,34'],
      [-0.18, 1.2, '39,30 37,36'],
    ],
  })
  p.form(RAMPS.brass, '45,29 48,29 48,32 45,32', { light: 0.62, round: 2 })
  // face
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.68,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.26, 1.8, '43,22 46,26 49,27')
  p.tone(-0.28, 2.2, '42,15 54,15')
  p.color('#24141c', '47,18 48,18 49,18 50,18 46,19')
  p.color('#f4f8fc', '47,19 47,20 47,21')
  p.color('#2c1c10', '48,19 49,19 49,20 48,20')
  p.color('#9a6a28', '49,21 48,21')
  p.color('#dcb060', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.9, '51,21 51,22 52,21')
  p.color('#e08c74', '46,23 47,23')
  // hood, falling to a point behind, with the fringe showing under it
  const fringe = [
    '43,11 42,17 43,24',
    '49,10 54,12 56,18',
    '48,10 52,13 53,18',
    '47,10 49,14 50,17',
    '46,10 46,14 47,18',
    '45,10 44,15 45,21',
  ]
  fringe.forEach((l, i) =>
    p.lock(RAMPS.brownHair, l, 2, {
      light: 0.5 + (i % 2) * 0.08,
      shine: 0.3,
      at: 0.5,
      shadow: 0.2,
    })
  )
  p.form(
    RAMPS.green,
    '55,12 52,7 46,3 39,3 33,7 29,13 23,18 30,19 31,25 35,29 43,29 43,22 42,16 46,12 51,11',
    {
      light: 0.5,
      round: 5,
      amt: 0.3,
      folds: [
        [0.2, 2, '47,6 38,8 33,15'],
        [-0.22, 1.5, '42,11 37,17 36,26'],
        [-0.16, 1.3, '36,11 31,16 26,18'],
        [0.16, 1.3, '39,17 39,26'],
      ],
    }
  )
  p.tone(0.22, 1.1, '54,11 50,9 45,11 40,15 40,22 41,27')

  return p.sprite(42)
}
