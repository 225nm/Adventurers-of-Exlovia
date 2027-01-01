import { TonePainting, RAMPS } from './tones'

// The knight: full plate under a blue tabard, an open helm with a white plume, a tall kite shield held
// before them and a sword raised behind it
export const knightSprite = (step) => {
  const p = new TonePainting(98, 80, 6, step)
  const boot = (x, light) => {
    p.form(
      RAMPS.steel,
      `${x},64 ${x + 7},64 ${x + 8},67 ${x + 12},69 ${x + 13},71 ${x - 1},71 ${x - 1},67`,
      { smooth: false, light, round: 2, amt: 0.22 }
    )
    p.tone(-0.22, 0.9, `${x + 6},66 ${x + 7},70`)
  }
  // the cape behind
  p.sway('38,31', '2,1', () => {
    p.form(
      RAMPS.blue,
      '39,29 31,31 25,39 20,50 15,61 23,63 30,59 35,50 39,41',
      {
        light: 0.34,
        round: 2,
        amt: 0.2,
        smooth: false,
        folds: [
          [0.2, 1.5, '34,33 26,46 19,59'],
          [-0.2, 1.4, '37,36 31,49 26,60'],
        ],
      }
    )
  })
  // far leg
  p.leg('far', '44,46 51,53 53,66', () => {
    p.limb(RAMPS.steel, '44,46 51,53', [4.8, 3.8], { light: 0.34 })
    p.limb(RAMPS.steel, '51,53 53,59 53,66', [3.6, 3.4, 2.7], { light: 0.38 })
    boot(50, 0.42)
    p.form(RAMPS.steel, '48,52 52,50 56,53 55,58 51,59 48,56', {
      light: 0.5,
      round: 3,
    })
  })
  // near leg
  p.leg('near', '38,46 30,55 25,66', () => {
    p.limb(RAMPS.steel, '38,46 30,55', [5, 4], { light: 0.48 })
    p.limb(RAMPS.steel, '30,55 27,61 25,66', [3.8, 3.6, 2.7], { light: 0.54 })
    boot(22, 0.56)
    p.form(RAMPS.steel, '26,54 30,52 34,55 33,60 29,61 26,58', {
      light: 0.62,
      round: 3,
    })
    p.dot(RAMPS.brass, 0.7, '29,59 30,59')
  })
  // the tabard's skirt between the legs
  p.sway('43,41', '2,0', () => {
    p.form(
      RAMPS.azure,
      '36,41 50,41 52,48 54,55 47,56 43,52 39,56 31,55 34,48',
      {
        light: 0.46,
        round: 2,
        amt: 0.2,
        smooth: false,
        folds: [
          [0.2, 1.5, '38,44 35,53'],
          [-0.2, 1.5, '46,44 48,53'],
          [0.14, 1.2, '42,44 42,51'],
        ],
      }
    )
    p.line(RAMPS.brass, 0.62, '31,55 39,56 43,52 47,56 54,55')
  })
  // far arm, raising the sword
  p.limb(RAMPS.steel, '48,32 54,30 58,25', [3, 2.8, 2.5], { light: 0.36 })
  p.form(RAMPS.steel, '66,-1 70,-2 71,1 64,23 59,21', {
    smooth: false,
    light: 0.62,
    round: 1,
    amt: 0.1,
  })
  p.tone(0.4, 1.2, '67,0 61,20')
  p.tone(-0.24, 1.2, '70,1 63,21')
  p.form(RAMPS.brass, '55,21 64,24 63,26 54,23', {
    smooth: false,
    light: 0.6,
    round: 2,
    amt: 0.35,
  })
  p.limb(RAMPS.brown, '57,24 56,28', [1.3, 1.3], { light: 0.4 })
  p.form(RAMPS.brass, '54,28 57,28 57,31 54,31', { light: 0.6, round: 2 })
  p.limb(RAMPS.steel, '58,23 59,24', [2.6, 2.6], { light: 0.5 })
  // cuirass
  p.form(RAMPS.steel, '35,29 43,28 51,30 52,35 50,41 49,44 36,44 35,37', {
    light: 0.52,
    round: 5,
    amt: 0.2,
    folds: [
      [0.28, 2.6, '47,31 48,35 47,38'],
      [-0.22, 1.1, '38,40 44,41 49,39'],
    ],
  })
  // the tabard over it, with the order's star
  p.form(RAMPS.azure, '38,33 48,33 49,42 37,42', {
    smooth: false,
    light: 0.5,
    round: 2,
    amt: 0.2,
  })
  p.line(RAMPS.brass, 0.62, '38,33 48,33')
  p.dot(RAMPS.brass, 0.8, '43,36 42,37 43,37 44,37 43,38')
  p.form(RAMPS.brown, '36,41 50,41 50,44 36,44', {
    smooth: false,
    light: 0.42,
    round: 2,
  })
  p.form(RAMPS.brass, '41,40 45,40 45,45 41,45', {
    smooth: false,
    light: 0.62,
    round: 2,
  })
  // neck and face
  p.limb(RAMPS.skin, '46,24 45,29', [3, 3], { light: 0.3 })
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.7,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.26, 1.8, '43,22 46,26 49,27')
  p.dot(RAMPS.skin, 0.5, '47,24 48,24')
  p.color('#24141c', '47,18 48,18 49,18 50,18 46,19')
  p.color('#f4f8fc', '47,19 47,20 47,21')
  p.color('#14203e', '48,19 49,19 49,20 48,20')
  p.color('#3c84c8', '49,21 48,21')
  p.color('#8cccf0', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.9, '51,21 51,22 52,21')
  p.color('#e88c78', '46,23 47,23')
  // a lock of brown hair under the helm
  p.lock(RAMPS.brownHair, '45,13 43,17 43,21', 1.8, {
    light: 0.5,
    shine: 0.3,
    at: 0.4,
    shadow: 0.2,
  })
  // the helm: a rounded crown, a guard over the neck and a brass brow
  p.form(
    RAMPS.steel,
    '37,26 35,19 36,11 41,5 48,3 54,5 58,10 57,14 52,13 45,13 42,16 42,22 41,27',
    {
      light: 0.54,
      round: 5,
      amt: 0.3,
      folds: [
        [0.3, 2.2, '41,8 47,5 53,7'],
        [-0.2, 1.4, '38,21 39,26'],
      ],
    }
  )
  p.line(RAMPS.brass, 0.66, '41,13 46,12 52,12 57,13')
  p.line(RAMPS.brass, 0.5, '41,16 40,23')
  // the plume, sweeping back
  ;[
    '47,3 42,0 35,0 28,3',
    '46,4 40,2 33,3 26,8',
    '45,4 39,4 33,7 28,13',
    '46,3 43,-1 38,-3 32,-3',
  ].forEach((l, i) =>
    p.lock(RAMPS.white, l, 2.6, {
      light: 0.6 + (i % 2) * 0.08,
      shine: 0.3,
      at: 0.35,
      shadow: 0.12,
    })
  )
  p.form(RAMPS.brass, '46,2 49,2 49,5 46,5', { light: 0.6, round: 2 })
  // near pauldron
  p.form(RAMPS.steel, '30,35 32,30 37,28 42,30 43,35 37,38 31,38', {
    light: 0.54,
    round: 5,
    amt: 0.26,
    folds: [[0.3, 1.8, '33,33 37,30']],
  })
  p.line(RAMPS.brass, 0.6, '31,37 37,37 42,35')
  // near arm, reaching out to the shield
  p.limb(RAMPS.steel, '37,37 42,42 50,42', [3, 2.9, 2.4], {
    light: 0.5,
    amt: 0.32,
  })
  // the kite shield, rimmed in brass, with the order's star
  const shield = '51,31 59,29 67,31 69,37 68,46 64,55 58,62 54,55 51,46 50,38'
  p.form(RAMPS.azure, shield, {
    light: 0.52,
    round: 4,
    amt: 0.32,
    smooth: false,
    folds: [
      [0.3, 2.2, '54,33 53,42 55,52'],
      [-0.24, 2, '66,35 66,45 62,54'],
    ],
  })
  p.line(RAMPS.brass, 0.62, '51,31 59,29 67,31 69,37 68,46 64,55 58,62')
  p.line(RAMPS.brass, 0.5, '58,62 54,55 51,46 50,38 51,31')
  p.line(RAMPS.brass, 0.7, '59,34 59,54')
  p.line(RAMPS.brass, 0.7, '54,41 65,41')
  p.dot(RAMPS.brass, 0.95, '59,41 58,40')
  p.dot(RAMPS.crystal, 0.8, '59,38')

  return p.sprite(42)
}
