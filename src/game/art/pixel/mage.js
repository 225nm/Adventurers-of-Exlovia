import { TonePainting, RAMPS } from './tones'

// The mage: a tall purple hat, long blond hair, a blue robe in the wind and a crystal staff
export const mageSprite = (step) => {
  const p = new TonePainting(98, 84, 10, step)
  // long hair, blown back
  p.sway('41,19', '1,3', () => {
    const tail = [
      '40,20 33,32 24,40 12,46',
      '41,21 34,35 26,44 17,51',
      '41,22 36,36 30,46 24,53',
      '40,18 31,28 22,34 8,37',
      '40,18 32,30 23,37 9,42',
      '40,17 32,25 24,30 13,31',
      '41,19 34,31 26,39 17,45',
      '41,18 34,27 27,33 18,36',
    ]
    tail.forEach((l, i) =>
      p.lock(RAMPS.blondHair, l, 3.2, {
        light: i < 3 ? 0.34 : 0.48 + (i % 2) * 0.06,
        shine: i < 3 ? 0.12 : 0.3,
        at: 0.45,
        shadow: 0.16,
      })
    )
  })
  // far leg
  p.leg('far', '44,46 51,55 53,67', () => {
    p.limb(RAMPS.white, '44,48 51,55', [3.4, 3], { light: 0.36 })
    p.limb(RAMPS.brown, '51,55 53,61 53,67', [3.2, 2.9, 2.4], { light: 0.38 })
    p.form(RAMPS.brown, '51,65 56,65 57,68 61,69 62,71 50,71', {
      smooth: false,
      light: 0.42,
      round: 2,
      amt: 0.2,
    })
    p.form(RAMPS.brown, '48,54 55,53 55,56 48,57', {
      smooth: false,
      light: 0.56,
      round: 1,
    })
  })
  // near leg
  p.leg('near', '40,46 32,56 27,67', () => {
    p.limb(RAMPS.white, '38,48 32,56', [3.6, 3], { light: 0.5 })
    p.limb(RAMPS.brown, '32,56 29,62 27,67', [3.3, 3, 2.4], { light: 0.48 })
    p.form(RAMPS.brown, '24,65 29,65 31,68 35,69 36,71 23,71', {
      smooth: false,
      light: 0.5,
      round: 2,
      amt: 0.22,
    })
    p.form(RAMPS.brown, '28,54 36,56 35,59 27,57', {
      smooth: false,
      light: 0.64,
      round: 1,
    })
  })
  // underskirt
  p.sway('43,41', '1,2', () => {
    p.form(RAMPS.white, '39,42 48,42 55,53 50,55 45,53 40,56 34,53', {
      smooth: false,
      light: 0.6,
      round: 2,
      amt: 0.2,
      folds: [
        [-0.25, 1.5, '42,45 39,55'],
        [-0.2, 1.4, '47,45 51,54'],
      ],
    })
    // robe blowing back
    p.form(RAMPS.blue, '46,41 50,41 57,47 63,51 60,54 55,54 50,49', {
      smooth: false,
      light: 0.44,
      round: 2,
      amt: 0.2,
      folds: [[0.2, 1.4, '49,43 59,51']],
    })
    p.line(RAMPS.brass, 0.55, '50,49 55,53 60,53 62,51')
    p.form(
      RAMPS.blue,
      '37,41 45,42 43,49 38,56 32,60 27,57 21,60 18,56 12,56 21,51 29,46',
      {
        smooth: false,
        light: 0.48,
        round: 2,
        amt: 0.2,
        folds: [
          [0.24, 1.6, '37,44 28,50 17,55'],
          [-0.22, 1.7, '39,44 32,52 26,57'],
          [0.2, 1.5, '41,45 36,53 32,58'],
          [-0.2, 1.4, '30,50 20,57'],
        ],
      }
    )
    p.line(RAMPS.brass, 0.6, '13,55 18,55 21,59 27,56 32,59 38,55 42,49 44,43')
  })
  // far arm
  p.limb(RAMPS.blue, '48,32 53,37 58,37', [2.8, 2.8, 2.6], { light: 0.34 })
  // bodice
  p.form(RAMPS.blue, '37,30 44,29 50,31 50,36 48,42 38,42 37,36', {
    light: 0.44,
    round: 4,
    amt: 0.22,
  })
  p.form(RAMPS.brown, '37,40 49,40 49,43 37,43', {
    smooth: false,
    light: 0.5,
    round: 2,
  })
  p.form(RAMPS.brass, '43,39 47,39 47,43 43,43', {
    smooth: false,
    light: 0.62,
    round: 2,
  })
  // staff
  p.limb(RAMPS.brown, '58,39 64,32 73,22', [1.2, 1.2, 1.2], { light: 0.5 })
  p.limb(RAMPS.brass, '71,24 69,17 73,11', [1.9, 1.6, 0.7], { light: 0.55 })
  p.limb(RAMPS.brass, '71,24 79,25 84,20', [1.9, 1.6, 0.7], { light: 0.5 })
  p.form(RAMPS.crystal, '84,8 82,17 75,22 73,20 76,12', {
    smooth: false,
    light: 0.55,
    round: 3,
    amt: 0.3,
  })
  p.tone(0.4, 1.4, '78,13 76,18')
  p.tone(-0.2, 1.2, '83,11 77,20')
  // capelet
  p.limb(RAMPS.skin, '46,24 45,29', [2.6, 2.6], { light: 0.3 })
  p.form(
    RAMPS.purple,
    '38,28 44,29 50,28 54,33 54,36 47,37 38,38 30,36 33,31',
    {
      light: 0.48,
      round: 4,
      amt: 0.24,
      folds: [
        [-0.2, 1.3, '40,30 38,37'],
        [0.2, 1.3, '36,30 33,35'],
        [-0.18, 1.2, '49,30 50,36'],
      ],
    }
  )
  p.line(RAMPS.brass, 0.6, '31,36 38,37 47,36 53,35')
  p.dot(RAMPS.crystal, 0.7, '47,31')
  p.dot(RAMPS.crystal, 0.5, '48,31 47,32')
  p.dot(RAMPS.brass, 0.6, '46,31 49,31 47,30 48,30 48,32 46,32')
  // near arm, wide sleeve
  p.form(
    RAMPS.blue,
    '34,37 40,36 48,39 56,36 60,39 58,45 53,51 49,46 41,44 35,41',
    {
      light: 0.5,
      round: 4,
      amt: 0.28,
      folds: [
        [-0.22, 1.3, '42,41 50,44 54,48'],
        [0.2, 1.4, '38,38 48,41 57,38'],
      ],
    }
  )
  p.line(RAMPS.brass, 0.62, '59,38 59,41 57,45 54,49')
  p.limb(RAMPS.skin, '60,37 61,36', [2.5, 2.4], { light: 0.62 })
  p.dot(RAMPS.skin, 0.36, '61,36 62,37 60,38 61,38')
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
  p.color('#123434', '48,19 49,19 49,20 48,20')
  p.color('#2c9c84', '49,21 48,21')
  p.color('#8ce4c4', '49,22 48,22')
  p.color('#4a2024', '53,18')
  p.dot(RAMPS.skin, 0.95, '51,21 51,22 52,21')
  p.color('#f09484', '46,23 47,23')
  // hair round the face
  const front = [
    '41,13 36,20 35,28 31,35',
    '42,13 38,21 38,29 35,36',
    '42,13 41,20 40,28 41,34',
    '43,13 43,19 43,25 42,30',
    '49,12 54,14 55,19',
    '48,12 52,14 53,17',
    '47,12 49,14 50,17',
    '46,12 46,15 47,18',
    '45,12 44,16 45,21',
  ]
  front.forEach((l, i) =>
    p.lock(RAMPS.blondHair, l, i < 4 ? 2.5 : 1.8, {
      light: 0.48 + (i % 2) * 0.07,
      shine: 0.36,
      at: 0.45,
      shadow: 0.2,
    })
  )
  // hat
  p.dy -= 1
  p.form(
    RAMPS.purple,
    '33,12 34,5 29,-1 21,-3 13,1 18,-5 27,-7 36,-5 44,1 51,10',
    {
      light: 0.46,
      round: 6,
      amt: 0.34,
      folds: [
        [-0.22, 1.5, '31,0 38,2 43,4'],
        [0.2, 1.5, '35,-3 43,3 47,9'],
        [-0.18, 1.3, '34,6 40,7'],
      ],
    }
  )
  p.form(RAMPS.brass, '33,9 49,7 51,10 33,13', {
    smooth: false,
    light: 0.55,
    round: 2,
  })
  p.form(RAMPS.brass, '10,0 13,-1 15,2 13,4 10,3', {
    light: 0.6,
    round: 2,
    amt: 0.35,
  })
  p.form(
    RAMPS.purple,
    '23,16 29,12 39,11 49,10 57,7 64,7 61,12 54,16 44,17 34,18 27,19',
    { light: 0.5, round: 3, amt: 0.3, folds: [[0.16, 1.4, '32,13 44,12 56,9']] }
  )
  p.line(RAMPS.brass, 0.58, '26,17 34,16 44,15 54,14 60,10')

  return p.sprite(43)
}
