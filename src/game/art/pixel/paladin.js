import { TonePainting, RAMPS } from './tones'

// The paladin: white plate with gold trim, a blue cape, swept back golden hair and a warhammer held
// ready, its head bound in gold
export const paladinSprite = (step) => {
  const p = new TonePainting(98, 76, 2, step)
  const boot = (x, light) => {
    p.form(
      RAMPS.white,
      `${x},64 ${x + 6},64 ${x + 7},67 ${x + 11},69 ${x + 12},71 ${x - 1},71 ${x - 1},67`,
      { smooth: false, light, round: 2, amt: 0.22 }
    )
    p.line(RAMPS.brass, 0.6, `${x},66 ${x + 6},66`)
  }
  // the cape, lifting behind
  p.sway('40,31', '1,3', () => {
    p.form(
      RAMPS.azure,
      '40,29 32,30 24,35 16,41 9,47 16,49 13,54 22,52 30,50 37,44 41,36',
      {
        light: 0.4,
        round: 2,
        amt: 0.2,
        smooth: false,
        folds: [
          [0.22, 1.5, '36,33 26,40 15,47'],
          [-0.2, 1.4, '39,38 29,46 19,51'],
        ],
      }
    )
    p.line(RAMPS.brass, 0.6, '9,47 16,49 13,54 22,52 30,50')
  })
  // far leg
  p.leg('far', '43,46 52,53 54,66', () => {
    p.limb(RAMPS.white, '43,46 52,53', [4.6, 3.6], { light: 0.34 })
    p.limb(RAMPS.white, '52,53 54,59 54,66', [3.4, 3.2, 2.5], { light: 0.38 })
    boot(51, 0.42)
    p.form(RAMPS.white, '50,54 53,52 56,54 55,57 52,58 50,56', {
      light: 0.46,
      round: 3,
    })
    p.line(RAMPS.brass, 0.56, '50,56 52,58 55,57')
  })
  // near leg
  p.leg('near', '38,46 29,55 24,66', () => {
    p.limb(RAMPS.white, '38,46 29,55', [4.8, 3.8], { light: 0.46 })
    p.limb(RAMPS.white, '29,55 26,61 24,66', [3.6, 3.4, 2.5], { light: 0.52 })
    boot(21, 0.56)
    p.form(RAMPS.white, '26,56 29,54 32,56 31,59 28,60 26,58', {
      light: 0.62,
      round: 3,
    })
    p.line(RAMPS.brass, 0.62, '26,58 28,60 31,59')
  })
  // a short mail skirt under the plate
  p.form(RAMPS.steel, '35,42 49,42 52,48 47,51 42,49 37,52 30,51', {
    light: 0.44,
    round: 2,
    amt: 0.2,
    smooth: false,
    folds: [[-0.2, 1.4, '40,44 38,50']],
  })
  p.form(RAMPS.white, '36,42 47,42 46,48 41,46 35,49', {
    light: 0.56,
    round: 2,
    smooth: false,
  })
  p.line(RAMPS.brass, 0.62, '35,49 41,46 46,48')
  // far arm, on the haft
  p.limb(RAMPS.white, '48,32 52,38 52,42', [2.8, 2.6, 2.2], { light: 0.34 })
  // cuirass, white with a golden sun
  p.form(RAMPS.white, '36,30 43,29 50,30 51,35 49,40 48,43 37,43 36,37', {
    light: 0.58,
    round: 5,
    amt: 0.22,
    folds: [
      [0.24, 2.6, '47,31 48,35 47,38'],
      [-0.22, 1.1, '39,40 44,41 49,39'],
    ],
  })
  p.dot(RAMPS.brass, 0.75, '44,34 43,35 44,35 45,35 44,36')
  p.dot(RAMPS.brass, 0.6, '44,33 42,35 46,35 44,37')
  p.form(RAMPS.brown, '36,41 49,41 49,44 36,44', {
    smooth: false,
    light: 0.42,
    round: 2,
  })
  p.form(RAMPS.brass, '42,40 46,40 46,45 42,45', {
    smooth: false,
    light: 0.62,
    round: 2,
  })
  // the warhammer: a long haft and a head bound in gold
  p.limb(RAMPS.wood, '44,50 60,37 72,27', [1.3, 1.3, 1.2], { light: 0.5 })
  p.form(RAMPS.steel, '74,14 84,27 76,33 66,20', {
    smooth: false,
    light: 0.6,
    round: 3,
    amt: 0.34,
    folds: [[0.26, 1.6, '70,18 76,16']],
  })
  p.line(RAMPS.brass, 0.62, '68,22 76,17')
  p.line(RAMPS.brass, 0.56, '74,30 82,25')
  p.dot(RAMPS.brass, 0.85, '75,24 74,23 76,23 75,22 74,25 76,25')
  p.dot(RAMPS.brass, 0.95, '75,24')
  p.limb(RAMPS.brass, '45,49 47,47', [1.6, 1.6], { light: 0.55 })
  // near arm
  p.limb(RAMPS.white, '36,35 35,42', [3.2, 2.8], { light: 0.5 })
  p.limb(RAMPS.white, '35,42 41,45 48,44', [3, 2.9, 2.3], {
    light: 0.56,
    amt: 0.32,
    bands: [[0.72, 0.05, -0.22]],
  })
  p.limb(RAMPS.brass, '49,44 51,43', [2.6, 2.5], { light: 0.55, amt: 0.3 })
  // pauldron
  p.form(RAMPS.white, '30,34 32,30 36,29 41,31 42,35 36,37 31,37', {
    light: 0.6,
    round: 5,
    amt: 0.26,
    folds: [[0.3, 1.8, '33,33 36,31']],
  })
  p.line(RAMPS.brass, 0.66, '31,36 36,36 41,35')
  p.line(RAMPS.brass, 0.6, '31,33 34,30')
  // neck and face
  p.limb(RAMPS.skin, '46,24 45,29', [3, 3], { light: 0.3 })
  p.form(RAMPS.white, '38,28 44,27 50,28 51,31 44,32 38,31', {
    light: 0.58,
    round: 3,
  })
  p.line(RAMPS.brass, 0.62, '38,31 44,32 51,31')
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.72,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.26, 1.8, '43,22 46,26 49,27')
  p.tone(-0.2, 2, '42,16 54,16')
  p.dot(RAMPS.skin, 0.5, '47,24 48,24')
  p.color('#24141c', '47,18 48,18 49,18 50,18 46,19')
  p.color('#f4f8fc', '47,19 47,20 47,21')
  p.color('#1a2a1c', '48,19 49,19 49,20 48,20')
  p.color('#3c8a5c', '49,21 48,21')
  p.color('#9cdcb0', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.9, '51,21 51,22 52,21')
  p.color('#e88c78', '46,23 47,23')
  // golden hair swept back to the nape
  p.form(
    RAMPS.blondHair,
    '55,13 53,8 47,5 40,5 35,8 32,13 33,20 36,25 40,27 41,21 43,16 47,13 52,12',
    {
      light: 0.56,
      round: 4,
      amt: 0.3,
      folds: [
        [0.24, 1.6, '50,7 41,7 35,12'],
        [-0.2, 1.4, '38,14 36,22'],
      ],
    }
  )
  ;[
    '48,6 40,6 33,10 29,16',
    '46,8 38,10 33,16 31,22',
    '44,11 38,16 35,22 35,28',
    '50,8 54,10 56,14',
    '47,11 50,13 52,17',
    '44,12 43,16 44,20',
  ].forEach((l, i) =>
    p.lock(RAMPS.blondHair, l, i < 3 ? 2.6 : 1.9, {
      light: 0.56 + (i % 2) * 0.06,
      shine: 0.34,
      at: 0.4,
      shadow: 0.14,
    })
  )
  p.line(RAMPS.brass, 0.66, '36,12 41,9 47,8 53,10')
  p.dot(RAMPS.crystal, 0.85, '47,8')

  return p.sprite(42)
}
