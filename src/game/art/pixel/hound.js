import { TonePainting, RAMPS } from './tones'
import { pelt } from './beasts'

// Ash, the beastmaster's hound: a shaggy grey wolfhound with a pale chest and a red collar, standing
// ready with its ears up and its tail high
export const houndSprite = () => {
  const p = new TonePainting(78, 58, 4)
  const fur = RAMPS.grey
  const pale = RAMPS.white
  const paw = (x, light) => {
    p.form(fur, `${x - 2},46 ${x + 2},45 ${x + 5},47 ${x + 6},50 ${x - 2},50`, {
      light,
      round: 2,
      amt: 0.34,
    })
    p.dot(fur, 0.14, `${x + 3},49 ${x + 1},49`)
  }
  // the far legs
  p.limb(fur, '22,28 26,35 22,41 23,47', [5.4, 3.6, 2.4, 2], { light: 0.34 })
  paw(24, 0.34)
  p.limb(fur, '49,29 51,38 51,47', [4.6, 3, 2.2], { light: 0.34 })
  paw(52, 0.36)
  // the tail, a feathered plume held high
  ;[
    ['16,22 8,19 4,12 6,5', 3.4, 0.42],
    ['16,21 9,16 7,10 10,3', 3.8, 0.54],
    ['15,23 7,22 2,17 1,11', 3, 0.48],
  ].forEach(([lock, width, light]) =>
    p.lock(fur, lock, width, { light, shine: 0.26, at: 0.45, shadow: 0.16 })
  )
  // the body: a deep chest and a tucked waist
  p.form(
    fur,
    '13,23 18,17 29,17 41,15 51,15 58,20 58,30 51,36 43,35 34,29 25,30 16,30',
    { light: 0.58, round: 7, amt: 0.34 }
  )
  pelt(
    p,
    pale,
    [
      [38, 29],
      [46, 32],
      [55, 32],
    ],
    [
      [32, 32],
      [40, 37],
      [50, 40],
    ],
    6,
    2.5,
    { light: 0.44, curl: 0 }
  )
  pelt(
    p,
    fur,
    [
      [26, 18],
      [37, 18],
      [47, 17],
    ],
    [
      [17, 25],
      [27, 28],
      [37, 30],
    ],
    6,
    3.2,
    { light: 0.6 }
  )
  // the near hind leg, bent at the hock
  p.limb(fur, '24,31 17,39 19,47', [3.8, 2.5, 2.1], { light: 0.56 })
  ;[
    '18,19 14,27 17,33',
    '22,19 18,28 21,35',
    '27,20 23,28 25,35',
    '23,28 20,34 20,39',
  ].forEach((lock, i) =>
    p.lock(fur, lock, 3.5, {
      light: 0.66 - i * 0.04,
      shine: 0.24,
      at: 0.3,
      shadow: 0.13,
    })
  )
  paw(19, 0.58)
  // the near foreleg
  p.limb(fur, '47,27 46,37 46,47', [5.4, 3.2, 2.3], { light: 0.62 })
  paw(46, 0.64)
  // the shaggy neck, raised
  p.limb(fur, '50,24 55,15 58,10', [7.4, 6, 5], { light: 0.58 })
  pelt(
    p,
    fur,
    [
      [49, 11],
      [54, 15],
      [58, 21],
    ],
    [
      [39, 20],
      [45, 28],
      [52, 34],
    ],
    6,
    3.8,
    { light: 0.62, shine: 0.3 }
  )
  pelt(
    p,
    pale,
    [
      [58, 17],
      [61, 19],
    ],
    [
      [54, 33],
      [61, 29],
    ],
    4,
    2.8,
    { light: 0.54, curl: 0 }
  )
  // the red collar
  p.limb(RAMPS.red, '50,13 54,18 61,19', [1.7, 1.9, 1.6], { light: 0.58 })
  p.form(RAMPS.brass, '59,19 62,19 62,23 59,23', { light: 0.74, round: 1.6 })
  // the head, its long muzzle shaggy below
  p.form(fur, '54,4 54,-4 60,1', { smooth: false, light: 0.44, round: 2 })
  p.form(
    fur,
    '52,8 55,2 60,0 65,2 68,6 74,8 77,11 75,15 69,16 64,18 57,17 52,13',
    {
      light: 0.64,
      round: 4,
      amt: 0.32,
      folds: [[-0.16, 1.2, '67,7 71,10 75,10']],
    }
  )
  p.form(pale, '61,12 67,11 75,13 74,16 68,17 63,20 58,17', {
    light: 0.52,
    round: 2.4,
    amt: 0.3,
  })
  ;['63,16 62,20 60,23', '66,16 65,19 63,22'].forEach((lock) =>
    p.lock(pale, lock, 1.8, { light: 0.56, shine: 0.2, shadow: 0.1 })
  )
  p.line(fur, 0.06, '67,14 71,14 75,13')
  p.color('#14121c', '76,9 77,9 77,10 76,10 77,11')
  p.color('#6a7084', '76,9')
  // a warm amber eye under a pale brow
  p.line(pale, 0.62, '62,4 64,4 66,5')
  p.color('#14121c', '62,6 63,5 64,5 65,6 63,8 64,8')
  p.color('#e8a236', '63,6 64,6 63,7')
  p.color('#14121c', '64,7')
  p.color('#fff4d0', '63,6')
  // the near ear, pricked up
  p.form(fur, '55,6 57,-6 63,2 61,6', {
    smooth: false,
    light: 0.6,
    round: 2,
    amt: 0.34,
  })
  p.form(RAMPS.plum, '58,3 58,-2 61,2', {
    smooth: false,
    light: 0.4,
    round: 1,
    shadow: 0.05,
  })
  return p.sprite(35)
}
