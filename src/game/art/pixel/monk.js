import { TonePainting, RAMPS } from './tones'

// The monk: a saffron gi over loose cream trousers, wrapped forearms and shins, a red headband and a
// black topknot, one fist thrown forward
export const monkSprite = (step) => {
  const p = new TonePainting(98, 76, 2, step)
  // the headband's tails, streaming back
  p.sway('38,14', '1,3', () => {
    p.form(RAMPS.red, '38,12 32,11 25,13 19,12 24,15 20,18 27,17 33,16 38,15', {
      light: 0.46,
      round: 2,
      amt: 0.2,
      smooth: false,
      folds: [[0.2, 1.2, '35,13 26,14']],
    })
  })
  // far leg, in a sandal
  p.leg(
    'far',
    '43,45 51,52 54,67',
    () => {
      p.form(RAMPS.leather, '50,68 57,68 60,70 61,71 49,71', {
        smooth: false,
        light: 0.38,
        round: 2,
      })
      p.limb(RAMPS.cream, '43,45 51,52', [5.2, 4.4], { light: 0.42 })
      p.limb(RAMPS.cream, '51,52 53,58', [4.2, 3.4], { light: 0.44 })
      p.limb(RAMPS.white, '53,58 54,63 54,67', [2.6, 2.4, 2.2], {
        light: 0.5,
        bands: [
          [0.3, 0.06, -0.2],
          [0.65, 0.06, -0.2],
        ],
      })
      p.limb(RAMPS.skin, '54,67 56,69', [2, 2], { light: 0.5 })
    },
    { foot: 66.9 }
  )
  // near leg
  p.leg(
    'near',
    '37,45 29,53 24,67',
    () => {
      p.form(RAMPS.leather, '20,68 27,68 30,70 31,71 19,71', {
        smooth: false,
        light: 0.48,
        round: 2,
      })
      p.limb(RAMPS.cream, '37,45 29,53', [5.4, 4.6], { light: 0.54 })
      p.limb(RAMPS.cream, '29,53 26,59', [4.4, 3.6], { light: 0.56 })
      p.limb(RAMPS.white, '26,59 25,63 24,67', [2.6, 2.4, 2.2], {
        light: 0.6,
        bands: [
          [0.3, 0.06, -0.2],
          [0.65, 0.06, -0.2],
        ],
      })
      p.limb(RAMPS.skin, '24,67 26,69', [2, 2], { light: 0.6 })
    },
    { foot: 66.9 }
  )
  // far arm, the other fist drawn back to the chest
  p.limb(RAMPS.scarlet, '48,32 53,37', [2.9, 2.6], { light: 0.4 })
  p.limb(RAMPS.skin, '53,37 51,40', [2.3, 2.2], { light: 0.44 })
  p.limb(RAMPS.skin, '50,41 50.1,41', [2.5, 2.5], { light: 0.5 })
  // the gi, wrapped across the chest
  p.form(RAMPS.scarlet, '36,30 43,29 50,30 51,36 50,42 49,46 36,46 35,38', {
    light: 0.62,
    round: 5,
    amt: 0.24,
    folds: [
      [0.24, 2.4, '47,31 48,36 47,40'],
      [-0.22, 1.2, '38,38 41,44'],
    ],
  })
  p.form(RAMPS.skin, '44,29 50,29 47,35', {
    smooth: false,
    light: 0.5,
    round: 2,
  })
  p.line(RAMPS.scarlet, 0.36, '41,29 47,36 50,41')
  // the jacket's hem below the sash
  p.form(RAMPS.scarlet, '35,44 50,44 52,51 46,50 41,52 33,51', {
    light: 0.52,
    round: 2,
    amt: 0.2,
    smooth: false,
    folds: [
      [-0.2, 1.3, '40,45 39,51'],
      [0.18, 1.2, '46,45 48,50'],
    ],
  })
  // the sash, with its ends hanging
  p.form(RAMPS.grey, '35,41 50,41 50,45 35,45', {
    smooth: false,
    light: 0.3,
    round: 2,
  })
  p.form(RAMPS.grey, '36,44 40,44 38,54 34,53', {
    smooth: false,
    light: 0.36,
    round: 2,
  })
  // near arm, thrown forward in a punch
  p.limb(RAMPS.scarlet, '37,34 43,37 48,37', [3.4, 3.2, 3], { light: 0.56 })
  p.limb(RAMPS.white, '48,37 55,36 60,35', [2.5, 2.3, 2.2], {
    light: 0.62,
    bands: [
      [0.35, 0.06, -0.2],
      [0.7, 0.06, -0.2],
    ],
  })
  p.limb(RAMPS.skin, '62,35 62.1,35', [2.9, 2.9], { light: 0.66, amt: 0.4 })
  p.dot(RAMPS.skin, 0.42, '63,34 63,36 64,35')
  // shoulder of the gi
  p.form(RAMPS.scarlet, '31,34 33,30 38,29 42,31 42,35 37,37 32,37', {
    light: 0.62,
    round: 5,
    amt: 0.26,
    folds: [[0.26, 1.6, '34,32 37,30']],
  })
  // neck and face
  p.limb(RAMPS.skin, '46,24 45,29', [3, 3], { light: 0.3 })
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
  p.color('#2a1810', '48,19 49,19 49,20 48,20')
  p.color('#9a5a2a', '49,21 48,21')
  p.color('#e0a868', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.9, '51,21 51,22 52,21')
  p.color('#e88c78', '46,23 47,23')
  // short black hair, drawn up into a topknot
  p.form(
    RAMPS.grey,
    '55,13 53,8 47,6 40,6 35,9 33,14 34,19 37,22 40,20 43,15 47,13 52,12',
    {
      light: 0.34,
      round: 4,
      amt: 0.3,
      folds: [
        [0.22, 1.6, '50,8 41,8 36,13'],
        [-0.2, 1.4, '38,15 37,20'],
      ],
    }
  )
  ;['50,11 54,13 55,17', '47,12 50,15 51,18', '44,12 43,16 44,19'].forEach(
    (l, i) =>
      p.lock(RAMPS.grey, l, 1.8, {
        light: 0.36 + (i % 2) * 0.06,
        shine: 0.3,
        at: 0.4,
        shadow: 0.18,
      })
  )
  p.limb(RAMPS.grey, '41,4 41.1,4', [3.4, 3.4], { light: 0.38, amt: 0.4 })
  p.line(RAMPS.red, 0.6, '39,6 43,6')
  // the headband across the brow
  p.line(RAMPS.red, 0.55, '35,13 41,12 47,12 54,13')
  p.line(RAMPS.red, 0.4, '35,14 41,13')

  return p.sprite(42)
}
