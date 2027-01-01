import { TonePainting, RAMPS } from './tones'

// The druid: a deep green hooded cloak trimmed with leaves, a leather tunic over a cream shirt,
// fair hair escaping the hood, and a crooked staff where a white bloom has opened
export const druidSprite = (step) => {
  const p = new TonePainting(98, 84, 6, step)
  // the cloak behind, its hem lifting
  p.sway('40,28', '2,0', () => {
    p.form(
      RAMPS.green,
      '36,24 44,26 46,40 45,52 43,62 38,68 28,69 18,67 14,63 20,58 25,48 30,36',
      {
        smooth: false,
        light: 0.4,
        round: 3,
        amt: 0.22,
        folds: [
          [-0.22, 1.6, '34,34 28,50 22,64'],
          [0.18, 1.4, '38,36 36,52 32,66'],
        ],
      }
    )
    ;['15,63 13,66', '20,67 19,70', '27,69 27,72', '35,68 36,71'].forEach(
      (leaf) => p.limb(RAMPS.goblin, leaf, [1.4, 0.6], { light: 0.55 })
    )
  })
  // boots, and trousers under the tunic
  const leg = (hip, knee, ankle, x, light) => {
    p.form(
      RAMPS.brown,
      `${x},66 ${x + 6},66 ${x + 8},68 ${x + 10},71 ${x - 1},71`,
      { smooth: false, light, round: 2 }
    )
    // the thigh only shows when the tunic swings
    if (step !== undefined) {
      p.limb(RAMPS.cream, `${hip} ${knee}`, [2.7, 2.7], { light })
    }
    p.limb(RAMPS.cream, `${knee} ${ankle},66`, [2.7, 2.6], {
      light: light + 0.02,
    })
  }
  p.leg('far', '46,45 50,55 52,66', () => leg('46,47', '50,56', 52, 49, 0.36), {
    foot: 65.5,
  })
  p.leg(
    'near',
    '40,45 36,55 34,66',
    () => leg('40,47', '36,56', 34, 30, 0.46),
    {
      foot: 65.5,
    }
  )
  // the tunic, to the knees
  p.sway('43,40', '1,0', () => {
    p.form(
      RAMPS.leather,
      '38,39 49,39 52,46 54,53 55,58 48,60 42,58 35,60 30,58 32,51 35,44',
      {
        smooth: false,
        light: 0.52,
        round: 3,
        amt: 0.22,
        folds: [
          [-0.2, 1.4, '41,43 38,51 35,57'],
          [0.18, 1.3, '46,43 47,51 48,57'],
        ],
      }
    )
    p.line(RAMPS.goblin, 0.6, '30,58 35,60 42,58 48,60 55,58')
  })
  // far arm, holding the staff
  p.limb(RAMPS.green, '48,32 54,37 59,38', [2.9, 2.8, 2.6], { light: 0.36 })
  // chest: a cream shirt laced at the neck, under the tunic
  p.form(RAMPS.leather, '37,30 44,29 50,31 50,36 49,41 38,41 37,36', {
    light: 0.52,
    round: 4,
    amt: 0.22,
  })
  p.form(RAMPS.cream, '43,29 47,29 46,35 44,35', {
    smooth: false,
    light: 0.6,
    round: 1,
  })
  p.line(RAMPS.brown, 0.5, '44,31 46,32 44,33')
  p.form(RAMPS.brown, '37,38 50,38 50,41 37,41', {
    smooth: false,
    light: 0.48,
    round: 2,
  })
  p.limb(RAMPS.goblin, '44,39 46,39', [1.4, 1.4], { light: 0.6 })
  // the staff: a crooked branch with leaves and a bloom at its crook
  p.limb(
    RAMPS.wood,
    '62,70 63,48 62,26 63,14 65,8 69,6 72,8',
    [1.2, 1.3, 1.3, 1.3, 1.2, 1, 0.8],
    { light: 0.48 }
  )
  ;[
    ['63,30 67,27', 0.5],
    ['62,44 58,42', 0.6],
    ['66,7 64,3', 0.55],
  ].forEach(([leaf, light]) =>
    p.limb(RAMPS.goblin, leaf, [1.6, 0.6], { light })
  )
  ;['72,9 69,7', '72,9 70,13', '72,9 75,12', '72,9 76,7', '72,9 72,5'].forEach(
    (petal) => p.limb(RAMPS.white, petal, [1.9, 1.4], { light: 0.8, amt: 0.3 })
  )
  p.limb(RAMPS.plum, '72,9 72,9.1', [1.6, 1.6], { light: 0.7 })
  p.color('#fff4c8', '71,8 72,8')
  p.limb(RAMPS.skin, '60,38 62,38', [2.5, 2.4], { light: 0.6 })
  p.dot(RAMPS.skin, 0.4, '64,37 64,38 64,39')
  // near arm, a cloak sleeve falling wide
  p.form(RAMPS.green, '34,33 40,33 46,37 54,42 57,46 55,50 49,49 42,44 35,39', {
    light: 0.52,
    round: 4,
    amt: 0.28,
    folds: [
      [-0.2, 1.3, '40,38 49,45'],
      [0.18, 1.3, '37,35 46,40'],
    ],
  })
  p.line(RAMPS.goblin, 0.62, '57,46 55,50 49,49')
  p.limb(RAMPS.skin, '59,46 61,46', [2.4, 2.3], { light: 0.6 })
  p.dot(RAMPS.skin, 0.4, '63,45 63,46 63,47')
  // shoulders, and the clasp of the cloak: a wooden leaf
  p.limb(RAMPS.skin, '46,24 45,29', [2.6, 2.6], { light: 0.3 })
  p.form(RAMPS.green, '35,27 43,27 50,27 53,31 50,34 43,35 37,35 31,34 32,30', {
    light: 0.56,
    round: 4,
    amt: 0.26,
    folds: [[-0.2, 1.3, '38,31 45,33 52,30']],
  })
  p.form(RAMPS.goblin, '45,29 48,30 47,33 44,32', { light: 0.6, round: 1 })
  // face
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.74,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.24, 1.6, '43,22 46,26 49,27')
  p.tone(-0.3, 2.4, '42,16 54,15')
  p.color('#2a161c', '47,18 48,18 49,18 50,18 46,18')
  p.color('#f4f8fc', '47,19 47,20')
  p.color('#1a2440', '48,19 49,19 49,20 48,20')
  p.color('#3e8a46', '49,21 48,21')
  p.color('#a4dc90', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.95, '51,21 51,22 52,21')
  p.color('#f09484', '46,24 47,24')
  // fair hair escaping the hood
  ;['50,12 54,15 55,20', '46,12 45,17 45,21', '43,13 41,20 41,26'].forEach(
    (l, i) =>
      p.lock(RAMPS.blondHair, l, 1.9, {
        light: 0.5 + (i % 2) * 0.08,
        shine: 0.34,
        at: 0.45,
        shadow: 0.2,
      })
  )
  // the hood, with a sprig of leaves
  p.form(
    RAMPS.green,
    '56,15 55,9 50,4 42,3 36,6 32,12 32,20 35,27 39,28 40,20 43,13 48,11 53,12',
    {
      light: 0.5,
      round: 4,
      amt: 0.3,
      folds: [
        [0.2, 1.5, '51,7 43,6 37,11'],
        [-0.22, 1.5, '38,14 36,24'],
      ],
    }
  )
  p.line(RAMPS.goblin, 0.6, '56,15 53,12 48,11 43,13 40,20 39,28')
  ;['44,4 46,0', '47,4 50,1', '41,5 41,1'].forEach((leaf, i) =>
    p.limb(RAMPS.goblin, leaf, [1.5, 0.6], { light: 0.5 + i * 0.06 })
  )

  return p.sprite(42)
}
