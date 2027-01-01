import { TonePainting, RAMPS } from './tones'

// The priest: a long chestnut braid, a white robe with a blue stole and gold trim, and a staff
// crowned with a golden sun
export const priestSprite = (step) => {
  const p = new TonePainting(98, 84, 6, step)
  // the braid, swinging back
  p.sway('40,19', '3,1', () => {
    p.lock(RAMPS.brownHair, '40,19 35,27 32,36 30,45', 2.8, {
      light: 0.46,
      shine: 0.2,
      at: 0.3,
      shadow: 0.16,
    })
    ;[0.3, 0.48, 0.66].forEach((at) =>
      p.tone(
        -0.2,
        0.9,
        `${40 - at * 10},${19 + at * 26} ${42 - at * 10},${20 + at * 26}`
      )
    )
    p.limb(RAMPS.azure, '31,44 30,46', [1.6, 1.6], { light: 0.55 })
  })
  // shoes, on legs hidden by the robe
  p.leg(
    'far',
    '45,44 49,56 52,67',
    () => {
      p.form(RAMPS.brown, '49,67 55,67 57,69 59,71 48,71', {
        smooth: false,
        light: 0.36,
        round: 2,
      })
    },
    { foot: 60, long: 1 }
  )
  p.leg(
    'near',
    '40,44 35,56 30,67',
    () => {
      p.form(RAMPS.brown, '27,67 33,67 35,69 37,71 26,71', {
        smooth: false,
        light: 0.46,
        round: 2,
      })
    },
    { foot: 60, long: 1 }
  )
  // the robe, to the ankles, its hem lifting behind
  p.sway('43,40', '4,1', () => {
    p.form(
      RAMPS.white,
      '37,39 49,39 52,49 55,58 59,66 57,69 47,69 38,68 29,69 19,68 15,65 22,60 28,52 33,44',
      {
        smooth: false,
        light: 0.58,
        round: 3,
        amt: 0.22,
        folds: [
          [-0.2, 1.6, '40,44 35,56 28,66'],
          [0.2, 1.5, '44,44 42,56 38,66'],
          [-0.22, 1.5, '47,46 49,57 52,66'],
          [0.16, 1.3, '33,52 22,64'],
        ],
      }
    )
    p.line(RAMPS.brass, 0.62, '16,65 22,67 29,68 38,67 47,68 57,68')
    // the stole down the front
    p.form(RAMPS.azure, '44,30 48,30 48,41 50,52 51,63 46,64 45,52 44,41', {
      smooth: false,
      light: 0.5,
      round: 2,
      amt: 0.2,
    })
    p.line(RAMPS.brass, 0.7, '46,63 50,63')
    p.dot(RAMPS.brass, 0.75, '47,47 48,48 47,49 46,48')
  })
  // far arm, holding the staff
  p.limb(RAMPS.white, '48,32 54,37 59,38', [2.9, 2.8, 2.6], { light: 0.4 })
  // bodice
  p.form(RAMPS.white, '37,30 44,29 50,31 50,36 49,41 38,41 37,36', {
    light: 0.56,
    round: 4,
    amt: 0.22,
  })
  p.form(RAMPS.azure, '44,30 48,30 48,41 44,41', {
    smooth: false,
    light: 0.5,
    round: 2,
  })
  p.form(RAMPS.brass, '37,39 50,39 50,42 37,42', {
    smooth: false,
    light: 0.55,
    round: 2,
  })
  // the staff and its sun
  p.limb(RAMPS.wood, '62,70 62,40 62,14', [1.2, 1.3, 1.2], { light: 0.5 })
  p.limb(RAMPS.brass, '62,37 62,41', [1.8, 1.8], { light: 0.55 })
  p.limb(RAMPS.brass, '62,4 62,4.1', [5.2, 5.2], { light: 0.62, amt: 0.4 })
  p.limb(RAMPS.brass, '62,4 62,4.1', [3, 3], { light: 0.82, amt: 0.3 })
  ;[
    '62,-3 62,-6',
    '67,-1 69,-3',
    '69,4 72,4',
    '67,9 69,11',
    '57,9 55,11',
    '55,4 52,4',
    '57,-1 55,-3',
  ].forEach((ray) => p.line(RAMPS.brass, 0.72, ray))
  p.color('#fffbe0', '61,3 62,3 61,4')
  p.limb(RAMPS.skin, '60,38 62,38', [2.5, 2.4], { light: 0.62 })
  p.dot(RAMPS.skin, 0.4, '63,37 63,38 63,39')
  // near arm, a wide sleeve, the hand on the staff lower down
  p.form(RAMPS.white, '34,33 40,33 46,37 54,42 57,46 55,50 49,49 42,44 35,39', {
    light: 0.6,
    round: 4,
    amt: 0.28,
    folds: [
      [-0.2, 1.3, '40,38 49,45'],
      [0.18, 1.3, '37,35 46,40'],
    ],
  })
  p.line(RAMPS.brass, 0.62, '57,46 55,50 49,49')
  p.limb(RAMPS.skin, '59,46 61,46', [2.4, 2.3], { light: 0.6 })
  p.dot(RAMPS.skin, 0.4, '63,45 63,46 63,47')
  // shoulders: a short white mantle with a gold edge
  p.limb(RAMPS.skin, '46,24 45,29', [2.6, 2.6], { light: 0.3 })
  p.form(RAMPS.white, '36,27 43,27 50,27 53,31 50,34 43,35 37,36 31,35 32,30', {
    light: 0.62,
    round: 4,
    amt: 0.26,
    folds: [
      [-0.2, 1.3, '38,31 45,33 52,30'],
      [0.18, 1.4, '35,29 33,34'],
    ],
  })
  p.line(RAMPS.brass, 0.64, '31,35 37,36 43,35 50,34 53,31')
  p.form(RAMPS.brass, '44,30 47,30 47,33 44,33', { light: 0.6, round: 2 })
  p.dot(RAMPS.azure, 0.8, '45,31')
  // face
  p.form(RAMPS.skin, '41,14 52,13 54,18 54,22 52,25 49,27 45,26 42,23', {
    light: 0.74,
    round: 3,
    amt: 0.16,
  })
  p.tone(-0.24, 1.6, '43,22 46,26 49,27')
  p.tone(-0.28, 2.2, '42,16 54,15')
  p.color('#2a161c', '47,18 48,18 49,18 50,18 46,19 46,18')
  p.color('#f4f8fc', '47,19 47,20 47,21')
  p.color('#1a2440', '48,19 49,19 49,20 48,20')
  p.color('#3e72c0', '49,21 48,21')
  p.color('#9ccaf4', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.95, '51,21 51,22 52,21')
  p.color('#f09484', '46,23 47,23')
  // hair, parted and drawn back to the braid, with a circlet
  p.form(
    RAMPS.brownHair,
    '55,14 53,9 47,6 40,6 35,9 33,14 35,20 39,22 42,17 46,13 51,12',
    {
      light: 0.52,
      round: 4,
      amt: 0.3,
      folds: [
        [0.22, 1.6, '49,8 41,9 36,14'],
        [-0.2, 1.4, '43,12 38,18'],
      ],
    }
  )
  const front = [
    '50,12 54,14 55,19',
    '48,12 51,15 52,18',
    '45,12 44,16 44,20',
    '43,13 41,19 41,25',
  ]
  front.forEach((l, i) =>
    p.lock(RAMPS.brownHair, l, 1.9, {
      light: 0.5 + (i % 2) * 0.08,
      shine: 0.34,
      at: 0.45,
      shadow: 0.2,
    })
  )
  p.line(RAMPS.brass, 0.66, '36,13 41,10 47,9 53,11')
  p.dot(RAMPS.azure, 0.85, '47,9')

  return p.sprite(42)
}
