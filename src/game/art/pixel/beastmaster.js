import { TonePainting, RAMPS } from './tones'

// The beastmaster: a hunter in brown leather under a cream fur mantle, dark hair under a wolf-pelt hood and a short
// beard, a spear held low and ready
export const beastmasterSprite = (step) => {
  const p = new TonePainting(98, 76, 2, step)
  const boot = (x, light) => {
    p.form(
      RAMPS.leather,
      `${x},62 ${x + 6},62 ${x + 7},67 ${x + 11},69 ${x + 12},71 ${x - 1},71 ${x - 1},66`,
      { smooth: false, light, round: 2, amt: 0.22 }
    )
    p.form(RAMPS.cream, `${x - 1},61 ${x + 7},61 ${x + 7},64 ${x - 1},64`, {
      smooth: false,
      light: light + 0.06,
      round: 2,
    })
  }
  // the spear's butt behind the body
  p.limb(RAMPS.wood, '28,52 22,57', [1.3, 1.3], { light: 0.4 })
  // far leg
  p.leg(
    'far',
    '43,46 51,53 53,66',
    () => {
      p.limb(RAMPS.leather, '43,46 51,53', [4.6, 3.6], { light: 0.28 })
      p.limb(RAMPS.leather, '51,53 53,59 53,63', [3.4, 3.2, 2.8], {
        light: 0.3,
      })
      boot(50, 0.4)
    },
    { foot: 60.5 }
  )
  // near leg
  p.leg(
    'near',
    '38,46 30,54 25,66',
    () => {
      p.limb(RAMPS.leather, '38,46 30,54', [4.8, 3.8], { light: 0.38 })
      p.limb(RAMPS.leather, '30,54 27,59 25,63', [3.6, 3.4, 2.8], {
        light: 0.42,
      })
      boot(22, 0.52)
    },
    { foot: 60.5 }
  )
  // the jerkin's skirt, cut in tabs
  p.form(RAMPS.brown, '35,42 49,42 52,48 48,51 45,48 41,52 37,49 30,51', {
    light: 0.48,
    round: 2,
    amt: 0.2,
    smooth: false,
    folds: [
      [0.2, 1.4, '38,44 35,50'],
      [-0.2, 1.4, '46,44 48,49'],
    ],
  })
  // far arm
  p.limb(RAMPS.leather, '48,32 52,38 51,42', [2.8, 2.6, 2.2], { light: 0.36 })
  p.limb(RAMPS.skin, '51,42 50,44', [2.2, 2.2], { light: 0.4 })
  // the jerkin, laced at the front
  p.form(RAMPS.brown, '36,30 43,29 50,30 51,35 49,40 48,43 37,43 36,37', {
    light: 0.56,
    round: 5,
    amt: 0.22,
    folds: [
      [0.24, 2.6, '47,31 48,35 47,38'],
      [-0.22, 1.1, '39,40 44,41 49,39'],
    ],
  })
  p.line(RAMPS.cream, 0.5, '44,32 45,34 44,36 45,38')
  p.form(RAMPS.red, '36,41 49,41 49,44 36,44', {
    smooth: false,
    light: 0.4,
    round: 2,
  })
  p.form(RAMPS.brass, '41,40 44,40 44,45 41,45', {
    smooth: false,
    light: 0.58,
    round: 2,
  })
  // a fang on a cord
  p.dot(RAMPS.cream, 0.82, '47,33 47,34')
  // the spear, its leaf-shaped head forward
  p.limb(RAMPS.wood, '30,51 48,43 66,34', [1.3, 1.3, 1.25], { light: 0.5 })
  p.form(RAMPS.steel, '66,32 72,28 81,25 74,32 68,36', {
    smooth: false,
    light: 0.6,
    round: 1,
    amt: 0.12,
  })
  p.tone(0.36, 1, '68,32 79,26')
  p.limb(RAMPS.leather, '64,34 67,33', [1.8, 1.8], { light: 0.5 })
  p.line(RAMPS.red, 0.5, '64,35 63,38')
  // near arm, gripping the haft
  p.limb(RAMPS.leather, '36,35 35,42', [3.2, 2.8], { light: 0.5 })
  p.limb(RAMPS.skin, '35,42 40,46 44,45', [2.8, 2.6, 2.3], {
    light: 0.56,
    amt: 0.3,
  })
  p.limb(RAMPS.leather, '38,45 41,46', [3, 3], { light: 0.5 })
  p.limb(RAMPS.skin, '45,44 45.1,44', [2.5, 2.5], { light: 0.6 })
  // the fur mantle over the shoulders, ragged at its edge
  p.form(
    RAMPS.white,
    '28,36 30,31 34,27 40,26 46,27 51,29 52,32 50,34 47,33 45,35 42,34 39,37 36,36 33,38 30,37',
    {
      light: 0.5,
      round: 5,
      amt: 0.3,
      folds: [
        [0.26, 1.6, '33,31 38,28 45,28'],
        [-0.22, 1.3, '33,36 39,35 47,33'],
      ],
    }
  )
  p.tone(-0.2, 1, '36,30 35,33')
  p.tone(-0.2, 1, '42,29 41,32')
  // neck and face
  p.limb(RAMPS.skin, '46,24 45,28', [3, 3], { light: 0.3 })
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.68,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.26, 1.8, '43,22 46,26 49,27')
  p.tone(-0.2, 2, '42,16 54,16')
  p.color('#24141c', '47,18 48,18 49,18 50,18 46,19')
  p.color('#f4f8fc', '47,19 47,20')
  p.color('#1c2410', '48,19 49,19 48,20')
  p.color('#7a8a2a', '49,20')
  p.color('#c8d47a', '48,21 49,21')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.88, '51,21 51,22 52,21')
  // a short beard along the jaw
  p.form(
    RAMPS.brownHair,
    '43,22 45,25 48,27 51,26 53,24 52,27 49,29 45,28 42,25',
    {
      light: 0.3,
      round: 2,
      amt: 0.2,
      smooth: false,
    }
  )
  p.line(RAMPS.brownHair, 0.36, '48,24 51,24')
  // shaggy dark hair, falling to the nape
  p.form(
    RAMPS.brownHair,
    '55,14 53,8 47,5 40,5 35,8 32,13 33,20 35,25 39,27 41,21 43,16 47,14 52,13',
    {
      light: 0.3,
      round: 4,
      amt: 0.3,
      folds: [
        [0.22, 1.6, '50,7 41,7 35,12'],
        [-0.22, 1.4, '38,14 36,22'],
      ],
    }
  )
  ;[
    '46,6 39,6 33,10 29,17',
    '44,8 37,11 33,17 32,24',
    '42,12 37,17 35,23 36,28',
    '51,8 55,11 56,15',
    '48,11 52,13 53,17',
    '45,12 44,16 45,19',
  ].forEach((l, i) =>
    p.lock(RAMPS.brownHair, l, i < 3 ? 2.6 : 1.9, {
      light: 0.3 + (i % 2) * 0.06,
      shine: 0.3,
      at: 0.4,
      shadow: 0.16,
    })
  )

  // the wolf's pelt worn as a hood: its fur hangs down the back, its muzzle over the brow, ears up
  ;[
    '36,8 31,15 28,24 27,33',
    '38,9 33,17 31,26 31,35',
    '40,10 36,18 35,27 36,34',
  ].forEach((l, i) =>
    p.lock(RAMPS.grey, l, 3, {
      light: 0.48 + (i % 2) * 0.08,
      shine: 0.24,
      at: 0.3,
      shadow: 0.16,
    })
  )
  p.form(
    RAMPS.grey,
    '33,16 33,10 37,5 43,2 50,2 55,4 57,8 52,10 45,10 40,12 37,17',
    {
      light: 0.56,
      round: 4,
      amt: 0.3,
      folds: [[0.28, 1.8, '38,6 45,3 52,5']],
    }
  )
  ;['38,4 36,9 35,14', '44,3 41,7 40,11', '50,3 48,6 47,9'].forEach((l) =>
    p.lock(RAMPS.grey, l, 1.6, {
      light: 0.6,
      shine: 0.3,
      at: 0.4,
      shadow: 0.14,
    })
  )
  p.form(RAMPS.grey, '39,5 40,-2 44,3', {
    smooth: false,
    light: 0.52,
    round: 2,
  })
  p.form(RAMPS.grey, '44,3 47,-3 49,3', { smooth: false, light: 0.6, round: 2 })
  p.tone(-0.34, 0.8, '46,0 47,2')
  // the muzzle, a paler underside, the nose
  p.form(RAMPS.grey, '49,6 55,5 60,8 62,10 60,12 54,12 49,11', {
    light: 0.62,
    round: 3,
    amt: 0.26,
  })
  p.line(RAMPS.white, 0.62, '45,11 50,12 55,12 60,12')
  p.color('#2a2228', '62,9 62,10')
  p.color('#1e1a22', '53,7')
  p.tone(0.3, 0.8, '52,6 57,6')

  return p.sprite(42)
}
