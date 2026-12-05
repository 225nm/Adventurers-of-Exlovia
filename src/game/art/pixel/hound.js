import { TonePainting, RAMPS } from './tones'

// Ash, the beastmaster's hound: a lean grey wolfhound with a pale chest and a red collar, standing
// ready with its ears up and its tail level
export const houndSprite = () => {
  const p = new TonePainting(56, 36, 4)
  const paw = (x, light) =>
    p.form(RAMPS.grey, `${x - 1},28 ${x + 2},28 ${x + 3},30 ${x - 1},30`, {
      smooth: false,
      light,
      round: 2,
    })
  // the tail, held out behind
  p.lock(RAMPS.grey, '12,13 7,14 3,12 0,8', 3.4, {
    light: 0.58,
    shine: 0.3,
    at: 0.3,
    shadow: 0.16,
  })
  // far legs
  p.limb(RAMPS.grey, '16,16 18,21 15,25 15,28', [3.6, 2.6, 2, 1.8], {
    light: 0.4,
  })
  paw(15, 0.36)
  p.limb(RAMPS.grey, '32,17 33,23 33,28', [3, 2.2, 1.8], { light: 0.42 })
  paw(33, 0.38)
  // the body: a deep chest and a tucked waist
  p.form(
    RAMPS.grey,
    '9,13 13,9 20,9 27,8 33,9 38,12 39,18 36,22 31,22 25,18 18,18 12,19 9,17',
    {
      light: 0.64,
      round: 4,
      amt: 0.28,
      folds: [
        [0.26, 1.8, '14,11 22,11 30,10'],
        [-0.22, 1.4, '24,16 30,19'],
        [-0.16, 1.2, '29,12 30,17'],
      ],
    }
  )
  p.form(RAMPS.white, '33,14 38,14 39,18 36,22 31,21 33,18', {
    light: 0.5,
    round: 3,
    amt: 0.2,
  })
  // near legs: the hind one bent at the hock
  p.limb(RAMPS.grey, '13,13 14,19 10,24 11,28', [4.8, 3, 2.2, 1.9], {
    light: 0.6,
  })
  paw(11, 0.54)
  p.limb(RAMPS.grey, '36,18 37,23 37,28', [3.2, 2.4, 2], { light: 0.64 })
  paw(37, 0.66)
  // the neck, raised
  p.limb(RAMPS.grey, '33,13 37,8 39,6', [5, 4.4, 3.8], { light: 0.66 })
  // the red collar
  p.line(RAMPS.red, 0.55, '35,7 35,8 36,9 37,10 38,11 39,11')
  p.dot(RAMPS.brass, 0.85, '39,12')
  // the head and its long muzzle
  p.form(
    RAMPS.grey,
    '36,3 39,1 43,1 46,3 51,5 53,7 52,9 47,9 43,10 39,9 36,7',
    {
      light: 0.68,
      round: 3,
      amt: 0.24,
      folds: [[-0.22, 1.2, '44,7 50,8']],
    }
  )
  p.line(RAMPS.white, 0.6, '45,9 50,9')
  p.color('#1e1a22', '53,6 53,7')
  // a narrow amber eye
  p.color('#1e1a22', '43,3 44,3')
  p.color('#f2b444', '44,4')
  p.color('#1e1a22', '43,4')
  // ears, pricked up
  p.form(RAMPS.grey, '37,3 37,-3 41,1', {
    smooth: false,
    light: 0.48,
    round: 2,
  })
  p.form(RAMPS.grey, '39,2 41,-4 43,1', { smooth: false, light: 0.6, round: 2 })
  p.tone(-0.3, 0.7, '40,-2 41,0')

  return p.sprite(24)
}
