import { TonePainting, RAMPS } from './tones'

// The shaman: a storm-caller with long dark hair under a leather band, a fur mantle over a
// sea-blue coat, wrapped legs, and a carved staff crowned with a crackling crystal
export const shamanSprite = (step) => {
  const p = new TonePainting(98, 84, 6, step)
  // long hair down the back
  ;[
    ['38,14 33,24 31,34 30,42', 3.2, 0.42],
    ['41,15 37,25 35,35 35,41', 2.6, 0.5],
  ].forEach(([line, width, light]) =>
    p.lock(RAMPS.grey, line, width, {
      light,
      shine: 0.16,
      at: 0.3,
      shadow: 0.18,
    })
  )
  p.limb(RAMPS.brass, '31,40 31,42', [1.5, 1.5], { light: 0.6 })
  // boots and leg wraps
  const leg = (hip, knee, x, strap, light) => {
    p.form(
      RAMPS.leather,
      `${x},66 ${x + 6},66 ${x + 8},68 ${x + 11},71 ${x - 1},71`,
      { smooth: false, light, round: 2 }
    )
    // the thigh only shows when the coat swings
    if (step !== undefined) {
      p.limb(RAMPS.cream, `${hip} ${knee}`, [2.6, 2.6], { light })
    }
    p.limb(RAMPS.cream, `${knee} ${x + 3},66`, [2.6, 2.6], {
      light: light + 0.04,
    })
    ;[60, 63].forEach((y) =>
      p.line(RAMPS.leather, light + 0.04, `${strap},${y} ${strap + 5},${y + 1}`)
    )
  }
  p.leg('far', '46,45 50,55 52,66', () => leg('46,47', '51,58', 49, 49, 0.36), {
    foot: 65.5,
  })
  p.leg(
    'near',
    '40,45 33,55 30,66',
    () => leg('39,47', '31,58', 27, 28, 0.46),
    {
      foot: 65.5,
    }
  )
  // the coat, to the knees, split at the front
  p.sway('43,40', '2,1', () => {
    p.form(
      RAMPS.azure,
      '37,39 49,39 52,47 55,55 57,60 50,62 44,59 41,61 34,62 25,61 22,58 28,50 33,43',
      {
        smooth: false,
        light: 0.54,
        round: 3,
        amt: 0.22,
        folds: [
          [-0.2, 1.5, '40,44 36,52 31,60'],
          [0.18, 1.4, '45,44 44,52 43,58'],
          [-0.22, 1.4, '48,46 51,53 54,59'],
        ],
      }
    )
    p.line(RAMPS.cream, 0.7, '22,58 25,61 34,62 41,61')
    p.line(RAMPS.cream, 0.7, '44,59 50,62 57,60')
  })
  // far arm, holding the staff
  p.limb(RAMPS.azure, '48,32 54,37 59,38', [2.9, 2.8, 2.6], { light: 0.38 })
  // chest, with a belt and a brass buckle
  p.form(RAMPS.azure, '37,30 44,29 50,31 50,36 49,41 38,41 37,36', {
    light: 0.52,
    round: 4,
    amt: 0.22,
  })
  p.line(RAMPS.cream, 0.66, '44,30 45,35 46,40')
  p.form(RAMPS.leather, '36,38 51,38 51,42 36,42', {
    smooth: false,
    light: 0.5,
    round: 2,
  })
  p.form(RAMPS.brass, '43,38 47,38 47,42 43,42', {
    smooth: false,
    light: 0.6,
    round: 1,
  })
  p.dot(RAMPS.leather, 0.4, '45,40')
  // the staff: carved wood, wrapped below its head, and a crystal held in prongs
  p.limb(RAMPS.wood, '62,70 62,40 62,13', [1.3, 1.4, 1.5], { light: 0.48 })
  p.limb(RAMPS.leather, '62,18 62,23', [1.9, 1.9], { light: 0.5 })
  p.limb(RAMPS.wood, '62,13 58,9 58,5', [1.3, 1.1, 0.9], { light: 0.5 })
  p.limb(RAMPS.wood, '62,13 66,9 66,5', [1.3, 1.1, 0.9], { light: 0.45 })
  p.form(RAMPS.crystal, '62,0 65,5 62,11 59,5', {
    smooth: false,
    light: 0.7,
    round: 1,
    amt: 0.3,
  })
  p.color('#f4ffff', '61,3 61,4 62,2')
  ;['56,1 54,-1', '68,1 70,-1', '68,9 70,11', '56,9 54,11'].forEach((spark) =>
    p.line(RAMPS.ice, 0.85, spark)
  )
  p.limb(RAMPS.skin, '60,38 62,38', [2.5, 2.4], { light: 0.6 })
  p.dot(RAMPS.skin, 0.4, '63,37 63,38 63,39')
  // near arm, a sleeve to the elbow and a leather bracer
  p.form(RAMPS.azure, '34,33 40,33 46,37 52,41 54,45 51,47 45,44 36,39', {
    light: 0.56,
    round: 4,
    amt: 0.26,
    folds: [[-0.2, 1.3, '39,37 47,42']],
  })
  p.limb(RAMPS.leather, '53,45 56,46', [2.3, 2.2], { light: 0.5 })
  p.limb(RAMPS.skin, '57,46 60,46', [2.4, 2.3], { light: 0.6 })
  p.dot(RAMPS.skin, 0.4, '62,45 62,46 62,47')
  // the fur mantle, ragged at its edge
  p.limb(RAMPS.skin, '46,24 45,29', [2.6, 2.6], { light: 0.3 })
  p.form(
    RAMPS.cream,
    '35,27 43,26 50,26 54,30 52,34 49,33 47,36 44,34 41,37 38,34 35,36 32,34 31,30',
    {
      light: 0.6,
      round: 4,
      amt: 0.3,
      folds: [
        [-0.2, 1.2, '37,30 44,31 51,29'],
        [0.16, 1.2, '34,29 33,33'],
      ],
    }
  )
  ;['38,28 37,31', '42,28 42,32', '47,28 48,31', '51,28 52,31'].forEach(
    (tuft) => p.tone(-0.18, 0.9, tuft)
  )
  p.form(RAMPS.brass, '44,29 47,29 47,32 44,32', { light: 0.6, round: 2 })
  p.dot(RAMPS.crystal, 0.8, '45,30')
  // face, with a blue stripe of paint under the eye
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.68,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.24, 1.6, '43,22 46,26 49,27')
  p.tone(-0.28, 2.2, '42,16 54,15')
  p.color('#2a161c', '47,18 48,18 49,18 50,18 46,18')
  p.color('#f4f8fc', '47,19 47,20')
  p.color('#1a2440', '48,19 49,19 49,20 48,20')
  p.color('#3aa0b8', '49,21 48,21')
  p.color('#2e62bc', '47,23 48,23 49,23 50,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.9, '51,21 51,22 52,21')
  p.color('#b86058', '47,25 48,25')
  // hair, pushed back under a leather band
  p.form(
    RAMPS.grey,
    '55,14 53,9 47,6 40,6 35,9 33,14 35,20 39,22 42,17 46,13 51,12',
    {
      light: 0.4,
      round: 4,
      amt: 0.3,
      folds: [
        [0.22, 1.6, '49,8 41,9 36,14'],
        [-0.2, 1.4, '43,12 38,18'],
      ],
    }
  )
  ;['50,12 54,15 54,19', '45,12 44,16 43,21', '42,13 40,19 40,24'].forEach(
    (l, i) =>
      p.lock(RAMPS.grey, l, 1.9, {
        light: 0.42 + (i % 2) * 0.08,
        shine: 0.26,
        at: 0.45,
        shadow: 0.2,
      })
  )
  p.limb(RAMPS.leather, '35,12 41,9 47,8 54,10', [1.3, 1.3, 1.3, 1.3], {
    light: 0.5,
  })
  p.dot(RAMPS.crystal, 0.8, '41,9')
  p.line(RAMPS.brass, 0.6, '35,13 34,17')

  return p.sprite(42)
}

// A totem the shaman plants: a carved post with a painted face, wings of wood and a glowing gem.
// gem is the ramp of its glow, one for each kind of totem
export const totemSprite = (gem) => {
  const p = new TonePainting(26, 34, 0)
  p.form(RAMPS.brown, '7,30 19,30 21,33 5,33', {
    smooth: false,
    light: 0.4,
    round: 2,
  })
  p.form(RAMPS.wood, '9,9 17,9 18,31 8,31', {
    smooth: false,
    light: 0.5,
    round: 2,
    amt: 0.26,
    folds: [[-0.18, 1, '13,12 13,29']],
  })
  // carved wings at the top
  p.form(RAMPS.wood, '9,10 2,6 3,11 8,14', {
    smooth: false,
    light: 0.56,
    round: 1,
  })
  p.form(RAMPS.wood, '17,10 24,6 23,11 18,14', {
    smooth: false,
    light: 0.44,
    round: 1,
  })
  // bands of paint and the face
  p.line(gem, 0.55, '8,17 18,17')
  p.line(gem, 0.55, '8,26 18,26')
  p.color('#2a1810', '10,20 11,20 15,20 16,20 12,23 13,23 14,23')
  p.form(gem, '13,1 16,5 13,9 10,5', {
    smooth: false,
    light: 0.72,
    round: 1,
    amt: 0.3,
  })
  p.color(gem[6], '12,3 12,4')
  return p.sprite(13)
}
