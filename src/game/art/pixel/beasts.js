import { TonePainting, RAMPS, clamp, curve } from './tones'
import { hash, noise } from './landscape'

// The beasts of the wilds, painted like the monsters in monsters.js: they face right, toward the party.
// colors replaces ramps, for recolored kin and bosses (see also guardians.js)

// points as the text the parts of a painting take
export const line = (pts) => pts.map((point) => point.join()).join(' ')
// changes the tone of everything painted in a ramp: the grain of bark, stone or scales
export const grain = (p, ramp, much) => {
  p.px.forEach((q, i) => {
    if (q && q.ramp === ramp) q.t += much(i % p.w, Math.floor(i / p.w))
  })
}

// Locks of fur laid like roof tiles along a line: root and tip run from one curve to another
export const pelt = (p, ramp, roots, tips, count, width, options = {}) => {
  const { light = 0.5, vary = 0.12, shine = 0.24, at = 0.4, curl = 2 } = options
  const from = curve(roots, 12)
  const to = curve(tips, 12)
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count
    const [ax, ay] = from[Math.floor(u * (from.length - 1))]
    const [bx, by] = to[Math.floor(u * (to.length - 1))]
    const mid = [(ax + bx) / 2, (ay + by) / 2 - curl]
    p.lock(ramp, line([[ax, ay], mid, [bx, by]]), width, {
      light: light + (hash(i, count) - 0.5) * vary * 2,
      shine,
      at,
      shadow: 0.15,
    })
  }
}

// A wolf on the prowl: high shoulders under a thick mane, the head low, its eyes burning
export const wolfSprite = (colors) => {
  const p = new TonePainting(124, 72, 4)
  const { fur, pale, eye } = {
    fur: RAMPS.grey,
    pale: RAMPS.white,
    eye: ['#ffb02e', '#fff2a8'],
    ...colors,
  }
  // a paw: the heel, and three toes with their claws
  const paw = (x, light) => {
    p.form(fur, `${x - 3},59 ${x + 2},58 ${x + 6},60 ${x + 7},65 ${x - 3},65`, {
      light,
      round: 2.4,
      amt: 0.34,
    })
    ;[0, 3.4, 6.8].forEach((dx) =>
      p.limb(fur, `${x + dx},62.6 ${x + dx + 1},63.4`, [2.1, 1.9], {
        light: light + 0.06,
        amt: 0.4,
      })
    )
    p.dot(pale, 0.72, `${x + 9},65 ${x + 6},65 ${x + 2},65`)
  }
  // the legs on the far side
  p.limb(fur, '33,36 39,45 33,53 36,60', [7, 4.8, 3, 2.6], { light: 0.28 })
  paw(36, 0.28)
  p.limb(fur, '76,38 85,46 84,54 88,60', [6, 4.2, 3, 2.6], { light: 0.28 })
  paw(88, 0.28)
  // the tail, carried level and bushy
  ;[
    ['24,30 15,33 8,40 3,48', 4.6, 0.34],
    ['24,28 13,28 6,34 0,41', 5.4, 0.42],
    ['24,27 14,24 7,27 1,33', 5, 0.5],
    ['24,30 16,30 10,36 7,43', 4, 0.56],
  ].forEach(([lock, width, light]) =>
    p.lock(fur, lock, width, { light, shine: 0.22, at: 0.45, shadow: 0.16 })
  )
  // the body: high shoulders, a tucked waist
  p.form(
    fur,
    '20,30 27,22 40,21 54,19 66,13 78,15 86,25 84,37 74,45 62,45 50,39 36,41 24,38',
    { light: 0.46, round: 10, amt: 0.34 }
  )
  pelt(
    p,
    pale,
    [
      [50, 37],
      [62, 41],
      [76, 42],
    ],
    [
      [44, 42],
      [56, 47],
      [68, 50],
    ],
    7,
    3,
    { light: 0.4, curl: 0 }
  )
  // the coat along its back and flank
  pelt(
    p,
    fur,
    [
      [34, 23],
      [50, 22],
      [64, 18],
    ],
    [
      [22, 31],
      [36, 34],
      [48, 35],
    ],
    7,
    4.2,
    { light: 0.5 }
  )
  // the near hind leg: a strong thigh, the hock bent back
  p.limb(fur, '33,42 24,51 27,60', [5, 3, 2.5], { light: 0.46 })
  p.form(fur, '20,31 27,25 37,27 42,35 39,43 33,48 28,47 22,40', {
    light: 0.52,
    round: 7,
    amt: 0.36,
    folds: [
      [-0.16, 1.6, '36,30 39,37 34,45'],
      [0.14, 2, '27,29 25,36 29,44'],
    ],
  })
  ;[
    '24,27 20,36 23,43',
    '29,26 25,36 28,45',
    '35,28 31,37 33,46',
    '40,32 37,39 38,46',
    '31,38 28,45 28,52',
  ].forEach((lock, i) =>
    p.lock(fur, lock, 4, {
      light: 0.6 - i * 0.04,
      shine: 0.22,
      at: 0.3,
      shadow: 0.13,
    })
  )
  paw(26, 0.5)
  // the near foreleg, set down ahead
  p.limb(fur, '74,36 73,46 70,54 72,60', [7.4, 4.6, 3, 2.5], {
    light: 0.52,
  })
  paw(72, 0.54)
  // the mane, in three layers from the shoulders up to the ears
  pelt(
    p,
    fur,
    [
      [58, 16],
      [70, 22],
      [78, 34],
    ],
    [
      [42, 22],
      [54, 34],
      [68, 47],
    ],
    8,
    5,
    { light: 0.42, shine: 0.3 }
  )
  pelt(
    p,
    fur,
    [
      [66, 11],
      [78, 18],
      [86, 32],
    ],
    [
      [50, 13],
      [60, 28],
      [76, 46],
    ],
    8,
    4.8,
    { light: 0.5, shine: 0.3 }
  )
  pelt(
    p,
    pale,
    [
      [88, 28],
      [93, 32],
      [96, 34],
    ],
    [
      [76, 42],
      [83, 48],
      [91, 47],
    ],
    5,
    3.6,
    { light: 0.44, shine: 0.3, curl: 0 }
  )
  pelt(
    p,
    fur,
    [
      [78, 8],
      [86, 14],
      [91, 26],
    ],
    [
      [60, 8],
      [70, 21],
      [81, 38],
    ],
    7,
    4.4,
    { light: 0.58, shine: 0.3 }
  )
  // the head, low and level, the ears laid back
  p.form(fur, '87,14 78,3 77,0 90,6 93,12', {
    smooth: false,
    light: 0.36,
    round: 2,
  })
  p.form(
    fur,
    '84,20 88,12 95,9 102,11 106,16 113,19 118,22 118,26 112,29 104,31 98,35 90,34 85,28',
    {
      light: 0.58,
      round: 6,
      amt: 0.34,
      folds: [
        [-0.2, 1.4, '106,19 111,23 117,24'],
        [0.16, 2, '90,13 97,11 103,14'],
      ],
    }
  )
  // the pale cheek and jaw
  p.form(pale, '90,27 97,25 104,26 112,27 116,27 111,31 102,33 96,37 90,35', {
    light: 0.5,
    round: 3,
    amt: 0.28,
  })
  p.lock(pale, '95,28 89,33 86,40', 3, { light: 0.52, shine: 0.3, at: 0.4 })
  p.line(fur, 0.02, '103,28 109,28 114,27 117,27')
  p.dot(RAMPS.cream, 0.98, '112,28 112,29 107,29')
  p.form(fur, '90,13 84,1 85,-3 96,5 98,10', {
    smooth: false,
    light: 0.56,
    round: 2.4,
  })
  p.form(RAMPS.plum, '91,10 87,2 94,7', {
    smooth: false,
    light: 0.26,
    round: 2,
    shadow: 0.06,
  })
  // nose, brow and eye
  p.color('#0e0c14', '117,21 118,21 119,22 118,22 119,23 118,23')
  p.color('#5a5f70', '117,20')
  p.line(fur, 0.02, '98,15 101,16 104,18')
  p.line(fur, 0.84, '97,13 101,14 105,16')
  p.color(eye[0], '100,17 101,17 102,18 103,18')
  p.color(eye[1], '101,18 102,17')
  p.color('#0e0c14', '100,18 103,19 102,19')
  return p.sprite(56)
}

// A viper: thick coils in a diamond pattern, the body rearing up under a spread hood
export const viperSprite = (colors) => {
  const p = new TonePainting(116, 96, 6)
  const { scale, belly, hood, mark, eye } = {
    scale: RAMPS.goblin,
    belly: RAMPS.cream,
    hood: RAMPS.green,
    mark: RAMPS.green,
    eye: ['#ffd23e', '#fffbd0'],
    ...colors,
  }
  // dark diamonds along its back, each with a light heart
  const diamonds = (path, size, from = 0.06, to = 0.96, count = 6) => {
    const pts = curve(path, 14)
    for (let i = 0; i < count; i++) {
      const u = from + ((to - from) * i) / (count - 1)
      const [x, y] = pts[Math.round(u * (pts.length - 1))]
      const [w, h] = [size * 1.25, size]
      p.form(
        mark,
        line([
          [x - w, y],
          [x, y - h],
          [x + w, y],
          [x, y + h],
        ]),
        { smooth: false, light: 0.4, round: 2, amt: 0.2, shadow: 0.06 }
      )
      p.dot(scale, 0.88, `${Math.round(x)},${Math.round(y)}`)
    }
  }
  // the tail, raised behind
  p.limb(scale, '22,72 10,66 8,54 15,46 13,38', [6.4, 5, 3.6, 2.4, 0.8], {
    light: 0.46,
    bands: [
      [0.5, 0.03, -0.2],
      [0.62, 0.03, -0.2],
      [0.74, 0.03, -0.2],
      [0.86, 0.03, -0.2],
    ],
  })
  // the coils, back to front
  p.limb(scale, '20,72 40,62 68,62 90,72', [8, 9, 9, 8], { light: 0.36 })
  diamonds(
    [
      [26, 64],
      [44, 57],
      [66, 57],
      [84, 64],
    ],
    3
  )
  p.limb(scale, '28,72 46,68 66,68 80,73', [8, 8.4, 8.4, 7], { light: 0.44 })
  // the body rising from the middle
  p.limb(scale, '64,76 48,68 42,54 48,42 58,34', [10, 10, 9, 8, 7], {
    light: 0.5,
  })
  p.limb(belly, '66,76 56,67 51,54 55,43 63,35', [5, 5.4, 5.2, 5, 4.6], {
    light: 0.54,
    amt: 0.26,
    bands: [0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84].map((at) => [
      at,
      0.014,
      -0.24,
    ]),
  })
  p.limb(scale, '92,72 78,82 48,84 18,76', [8.6, 9.6, 10, 8], { light: 0.54 })
  diamonds(
    [
      [90, 72],
      [76, 78],
      [50, 80],
      [24, 73],
    ],
    3.6
  )
  p.limb(belly, '84,86 66,91 44,92 26,86', [1.4, 2.4, 2.4, 1.4], {
    light: 0.42,
  })
  // the hood, spread like a shield
  p.form(
    hood,
    '52,48 40,42 33,30 35,17 46,7 60,4 74,8 82,19 82,32 74,43 63,49',
    {
      light: 0.46,
      round: 7,
      amt: 0.36,
      folds: [
        [0.2, 2, '44,12 38,26 46,42'],
        [-0.18, 1.8, '48,12 44,27 51,44'],
      ],
    }
  )
  // its pale front with the plates of the throat
  p.form(belly, '57,47 51,38 50,24 56,14 68,12 75,20 75,32 69,42 63,47', {
    light: 0.56,
    round: 5,
    amt: 0.28,
    shadow: 0.12,
  })
  ;[22, 27, 32, 37, 42].forEach((y, i) => {
    const w = 11 - Math.max(0, i - 2) * 2.4
    p.line(belly, 0.22, `${63 - w},${y} 63,${y + 2} ${63 + w},${y}`)
  })
  // an eye of scales on each side
  ;[
    [42, 27],
    [79, 27],
  ].forEach(([x, y], i) => {
    p.form(
      RAMPS.brass,
      `${x - (i ? 1.6 : 3)},${y} ${x},${y - 5} ${x + (i ? 1.6 : 3)},${y} ${x},${y + 5}`,
      { smooth: false, light: 0.62 - i * 0.16, round: 2, shadow: 0.2 }
    )
    p.dot(hood, 0.02, `${x},${y} ${x},${y - 1} ${x},${y + 1}`)
  })
  // the head: a sharp wedge with ridges over the eyes
  p.form(
    scale,
    '48,12 54,3 66,-3 78,-2 90,4 99,9 101,13 96,17 84,19 70,20 56,19',
    {
      light: 0.58,
      round: 6,
      amt: 0.34,
      folds: [
        [0.2, 2.2, '60,2 74,0 88,6'],
        [-0.16, 1.6, '56,15 70,15 82,14'],
      ],
    }
  )
  p.form(belly, '72,16 84,16 96,14 100,14 95,18 84,20.6 70,21', {
    light: 0.52,
    round: 2,
    amt: 0.2,
    shadow: 0.2,
  })
  p.form(mark, '53,5 60,-2 69,-3 79,-1 86,5 77,4 64,6', {
    smooth: false,
    light: 0.46,
    round: 2,
  })
  p.color(eye[0], '77,7 78,7 79,8 80,8 81,8 82,9')
  p.color(eye[1], '78,8 79,7')
  p.color('#0c1a10', '80,9 80,7 76,6 77,6 78,6 79,6 81,7 82,8 83,9')
  p.dot(scale, 0.02, '96,10 97,10')
  p.dot(RAMPS.cream, 0.98, '92,17 92,18 92,19')
  p.line(RAMPS.red, 0.6, '101,14 107,15 110,13')
  p.line(RAMPS.red, 0.5, '107,15 110,17')
  // the net of scales
  ;[scale, hood].forEach((ramp) =>
    grain(p, ramp, (x, y) => ((x + y) % 4 && (x - y + 400) % 4 ? 0.02 : -0.07))
  )
  return p.sprite(54)
}

// A storm hawk: a great eagle on beating wings, lightning running along its feathers
export const hawkSprite = (colors) => {
  const p = new TonePainting(132, 106, 6)
  const { feather, chest, beak, spark, eye } = {
    feather: RAMPS.azure,
    chest: RAMPS.white,
    beak: RAMPS.brass,
    spark: RAMPS.ice,
    eye: ['#ffc23a', '#fff6c0'],
    ...colors,
  }
  // a fan of feathers from a line of roots to a line of tips, the last on top
  const fan = (roots, tips, count, width, light, options = {}) => {
    const from = curve(roots, 12)
    const to = curve(tips, 12)
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1)
      const [ax, ay] = from[Math.round(u * (from.length - 1))]
      const [bx, by] = to[Math.round(u * (to.length - 1))]
      const bend = options.bend ?? 3
      const mid = [(ax + bx) / 2 + bend * 0.4, (ay + by) / 2 - bend]
      const path = line([[ax, ay], mid, [bx, by]])
      p.lock(options.ramp || feather, path, width, {
        light: light + (i % 2) * 0.05,
        shine: options.shine ?? 0.24,
        at: options.at ?? 0.5,
        shadow: 0.2,
      })
      // the quill
      if (width > 3.4) {
        p.tone(-0.14, 0.7, path)
      }
    }
  }
  // the far wing
  fan(
    [
      [74, 40],
      [84, 28],
      [88, 18],
    ],
    [
      [108, 47],
      [121, 32],
      [122, 14],
      [108, 0],
      [94, -4],
    ],
    9,
    4.6,
    0.28
  )
  fan(
    [
      [74, 42],
      [82, 30],
      [86, 20],
    ],
    [
      [94, 44],
      [103, 32],
      [104, 18],
      [96, 8],
    ],
    6,
    4,
    0.36
  )
  p.limb(feather, '70,46 80,34 87,18', [5, 4, 2.4], { light: 0.4 })
  // the tail
  fan(
    [
      [46, 60],
      [48, 64],
      [52, 68],
    ],
    [
      [14, 68],
      [13, 78],
      [19, 88],
      [30, 94],
    ],
    6,
    4.4,
    0.4,
    { bend: -2 }
  )
  fan(
    [
      [48, 60],
      [50, 64],
    ],
    [
      [29, 69],
      [30, 79],
      [38, 83],
    ],
    4,
    3.4,
    0.52,
    { ramp: chest, bend: -1 }
  )
  // the legs, talons reaching forward
  const talon = (x, y, light) => {
    p.limb(
      beak,
      line([
        [x, y],
        [x + 5, y + 7],
      ]),
      [2.4, 2],
      { light }
    )
    ;[
      [
        [x + 5, y + 7],
        [x + 11, y + 7],
        [x + 15, y + 11],
      ],
      [
        [x + 5, y + 7],
        [x + 9, y + 11],
        [x + 10, y + 16],
      ],
      [
        [x + 4, y + 7],
        [x + 3, y + 12],
        [x + 5, y + 16],
      ],
    ].forEach((toe) => {
      p.lock(beak, line(toe), 2, { light: light + 0.04, shine: 0.2 })
      const [tx, ty] = toe[2]
      p.dot(RAMPS.grey, 0.16, `${tx},${ty} ${tx},${ty - 1}`)
    })
  }
  talon(76, 68, 0.42)
  p.limb(chest, '66,58 73,66 77,70', [7, 5, 3], { light: 0.38 })
  // the body
  p.form(
    feather,
    '44,62 46,50 56,42 70,37 82,38 88,46 84,58 74,67 60,71 50,69',
    {
      light: 0.44,
      round: 9,
      amt: 0.34,
    }
  )
  p.form(chest, '74,44 84,42 89,48 86,58 76,67 62,71 58,66 66,58', {
    light: 0.48,
    round: 7,
    amt: 0.34,
  })
  // rows of small feathers over the breast
  for (let row = 0; row < 4; row++) {
    for (let k = 0; k < 4; k++) {
      const x = 82 - row * 6 + k * 2.2 - k * k * 0.4
      const y = 46 + row * 5.4 + k * 3.4
      p.lock(
        chest,
        line([
          [x + 3, y - 2],
          [x, y + 1],
          [x - 4, y + 3.4],
        ]),
        2.4,
        { light: 0.58 - k * 0.07, shine: 0.3, shadow: 0.13 }
      )
    }
  }
  p.limb(chest, '62,62 66,70 67,74', [7.4, 5.4, 3], { light: 0.5 })
  ;['58,60 57,66 61,71', '62,61 62,68 65,74', '67,61 67,67 69,72'].forEach(
    (lock, i) =>
      p.lock(chest, lock, 3.2, {
        light: 0.62 - i * 0.07,
        shine: 0.26,
        shadow: 0.14,
      })
  )
  talon(66, 74, 0.56)
  // the near wing, swept up: long feathers, then two rows of short ones, then the arm
  fan(
    [
      [58, 52],
      [46, 40],
      [42, 20],
    ],
    [
      [24, 62],
      [8, 50],
      [1, 32],
      [6, 13],
      [20, 0],
      [36, -4],
    ],
    12,
    5.2,
    0.42
  )
  fan(
    [
      [60, 50],
      [48, 38],
      [43, 20],
    ],
    [
      [36, 56],
      [23, 46],
      [17, 31],
      [23, 15],
      [35, 6],
    ],
    9,
    4.6,
    0.52
  )
  fan(
    [
      [62, 48],
      [50, 35],
      [44, 20],
    ],
    [
      [46, 52],
      [35, 42],
      [30, 29],
      [35, 15],
    ],
    7,
    4,
    0.6
  )
  p.limb(feather, '64,48 54,38 47,28 43,15', [6.4, 4.8, 3.8, 2.2], {
    light: 0.62,
  })
  // the small feathers along its edge
  pelt(
    p,
    feather,
    [
      [44, 14],
      [49, 29],
      [60, 44],
    ],
    [
      [38, 24],
      [41, 38],
      [50, 50],
    ],
    9,
    3.4,
    { light: 0.64, shine: 0.3, vary: 0.05, curl: 0 }
  )
  // neck and head: white, with a dark crest swept back
  p.limb(chest, '78,46 84,37 90,31', [8, 7, 6.4], { light: 0.5 })
  ;[
    '80,42 74,46 72,53',
    '84,40 79,46 78,53',
    '88,39 85,45 85,52',
    '91,37 90,43 91,49',
  ].forEach((lock, i) =>
    p.lock(chest, lock, 3, { light: 0.6 - i * 0.05, shine: 0.3, shadow: 0.14 })
  )
  ;[
    '88,24 78,18 68,20',
    '86,26 76,24 66,28',
    '85,29 76,31 68,37',
    '91,22 83,13 73,11',
  ].forEach((lock, i) =>
    p.lock(feather, lock, 3.6, {
      light: 0.5 + (i % 2) * 0.08,
      shine: 0.3,
      shadow: 0.18,
    })
  )
  p.form(chest, '82,32 84,24 91,20 99,21 104,26 103,32 96,37 88,38', {
    light: 0.6,
    round: 5,
    amt: 0.3,
  })
  p.form(feather, '83,28 86,21 93,18 101,20 104,24 97,25 91,27 87,31', {
    light: 0.54,
    round: 3,
    amt: 0.3,
    shadow: 0.14,
  })
  // the hooked beak
  p.form(beak, '102,24 109,24 115,28 117,33 115,38 112,34 107,33 101,33', {
    light: 0.62,
    round: 3.4,
    amt: 0.36,
    smooth: false,
  })
  p.line(beak, 0.12, '102,31 108,31 112,33')
  p.dot(beak, 0.02, '107,27')
  p.line(feather, 0.02, '94,25 98,26 102,28')
  p.color(eye[0], '97,28 98,28 99,28 99,29 98,29')
  p.color(eye[1], '97,27 98,27')
  p.color('#0c1020', '99,27 100,28 97,29 100,29')
  // lightning along the wings
  ;[
    '30,6 24,12 27,14 18,22',
    '12,36 19,38 17,42 27,46',
    '106,6 111,12 107,15 114,22',
  ].forEach((bolt) => {
    p.line(spark, 0.62, bolt)
    p.dot(spark, 0.99, bolt)
  })
  return p.sprite(62)
}

// Leaves grown together around puffs [x, y, r], in the light of the whole crown
const foliage = (p, leaf, puffs, light = 0.5) => {
  const reach = Math.max(...puffs.map(([, , r]) => r)) + 3
  const centers = puffs.map(([x, y]) => [x, y])
  const top = Math.min(...puffs.map(([, y, r]) => y - r))
  const foot = Math.max(...puffs.map(([, y, r]) => y + r))
  p.lay(leaf, 0.24, centers, reach, (x, y) => {
    const n =
      noise(x / 3.2 + 50, y / 3.2 + 50) * 0.6 +
      noise(x / 1.6 + 90, y / 1.6 + 90) * 0.4 -
      0.5
    let near = -1
    let lit = 0
    puffs.forEach(([px, py, r], i) => {
      const size = r * (1 + n * 0.55)
      const d = (x - px) ** 2 + (y - py) ** 2
      if (d >= size * size) return
      const z = Math.sqrt(size * size - d) + (i % 4) * 0.4
      if (z <= near) return
      near = z
      lit = ((x - px) * -0.5 + (y - py) * -0.76 + z * 0.3) / size
    })
    if (near < 0) return null
    const down = (y - top) / (foot - top) - 0.45
    return clamp(light + lit * 0.42 + n * 0.5 - down * 0.22, 0.02, 0.97)
  })
}

// A treant: an old tree that walks, a crown of leaves over a brow of bark, its branches long arms
export const treantSprite = (colors) => {
  const p = new TonePainting(136, 130, 8)
  const { bark, leaf, eye, bloom } = {
    bark: RAMPS.wood,
    leaf: RAMPS.green,
    eye: ['#d8ff6a', '#fbffd8'],
    bloom: null,
    ...colors,
  }
  // a hand of crooked twigs
  const claws = (twigs, light) =>
    twigs.forEach((twig, i) =>
      p.limb(bark, twig, [2.8, 2.1, 0.7], { light: light + (i % 2) * 0.05 })
    )
  const root = (toes, light) =>
    toes.forEach((toe) => p.limb(bark, toe, [5, 3.4, 1], { light }))

  // leaves and boughs behind
  foliage(
    p,
    leaf,
    [
      [34, 30, 12],
      [90, 26, 13],
      [98, 36, 9],
      [62, 8, 14],
    ],
    0.3
  )
  // the far arm, raised toward the party
  p.limb(bark, '80,46 96,56 108,48 113,38', [8.4, 7, 5.4, 4], { light: 0.34 })
  claws(
    [
      '112,40 120,33 121,24',
      '113,38 113,28 108,21',
      '112,42 122,42 129,36',
      '110,44 118,50 127,49',
    ],
    0.38
  )
  foliage(
    p,
    leaf,
    [
      [92, 50, 7],
      [99, 46, 5],
    ],
    0.36
  )
  // the far leg, its roots gripping the ground
  root(['78,102 88,109 97,111', '76,104 80,111 84,114'], 0.3)
  p.limb(bark, '66,80 74,92 78,106', [11, 9, 7.4], { light: 0.34 })
  root(['78,106 72,112 68,114'], 0.36)
  // the trunk, wider at the shoulders
  p.form(
    bark,
    '36,40 46,30 62,26 78,30 86,42 82,58 76,72 76,88 60,94 44,90 42,74 36,58',
    {
      light: 0.48,
      round: 14,
      amt: 0.38,
      folds: [
        [-0.24, 1.8, '44,60 48,74 46,88'],
        [0.16, 1.8, '40,48 46,66 51,84'],
        [-0.2, 1.6, '78,58 70,76 70,90'],
        [-0.2, 1.4, '60,76 61,84 58,92'],
      ],
    }
  )
  // the near leg
  p.limb(bark, '50,82 43,94 40,106', [12, 10, 8.6], {
    light: 0.5,
  })
  root(
    ['38,106 26,110 16,113', '42,108 52,111 60,114', '39,108 36,113 33,115'],
    0.54
  )
  // the face: deep sockets under a heavy brow, a crooked nose and a stern mouth
  p.form(bark, '50,46 60,46 66,50 74,46 83,46 82,53 74,55 66,53 58,56 51,53', {
    smooth: false,
    light: 0.08,
    round: 2,
    amt: 0.1,
    shadow: 0.05,
  })
  p.color(eye[0], '54,50 55,51 56,51 57,52 58,52 59,52 60,52')
  p.color(eye[1], '55,50 56,50 57,51 58,51')
  p.color(eye[0], '73,52 74,52 75,51 76,51 77,50 78,50')
  p.color(eye[1], '74,51 75,50 76,50')
  p.form(
    bark,
    '44,45 48,37 58,38 66,45 75,38 84,38 88,43 84,47 76,46 68,52 64,52 57,48 48,48',
    { smooth: false, light: 0.64, round: 3, amt: 0.34, shadow: 0.3 }
  )
  p.form(bark, '64,50 69,50 72,60 68,64 63,62', {
    smooth: false,
    light: 0.6,
    round: 3,
    amt: 0.36,
  })
  p.line(bark, 0.02, '54,70 58,68 62,70 67,68 72,70 76,67')
  p.line(bark, 0.02, '55,71 62,71 72,71')
  p.tone(0.18, 1.2, '55,73 62,73 72,73')
  // moss hanging from its chin
  ;[
    '57,75 56,82 53,90',
    '62,75 63,84 61,94',
    '67,75 69,82 68,90',
    '72,74 74,80 74,86',
  ].forEach((lock, i) =>
    p.lock(leaf, lock, 3.2, {
      light: 0.48 + (i % 2) * 0.08,
      shine: 0.24,
      shadow: 0.2,
    })
  )
  // the near arm, hanging heavy, its claws half closed
  p.limb(bark, '40,46 26,58 20,74 30,88', [10, 9, 7.6, 6], { light: 0.52 })
  claws(
    [
      '28,86 24,96 28,104',
      '30,88 32,98 38,104',
      '32,88 40,94 47,97',
      '33,86 42,88 48,86',
    ],
    0.56
  )
  // knots in the bark
  ;[
    [24, 66],
    [45, 96],
    [50, 64],
  ].forEach(([x, y]) => {
    p.form(bark, `${x - 3},${y} ${x},${y - 3} ${x + 3},${y} ${x},${y + 4}`, {
      light: 0.66,
      round: 2,
      shadow: 0.1,
    })
    p.dot(bark, 0.06, `${x},${y} ${x},${y + 1}`)
  })
  // the grain of the bark
  grain(
    p,
    bark,
    (x, y) =>
      (noise(x / 1.5 + Math.sin(y / 9) * 0.8, y / 9) - 0.5) * 0.34 +
      (hash(x, y) - 0.5) * 0.06
  )
  // bare boughs, and the crown over its brow and shoulders
  p.limb(bark, '46,26 36,12 34,0 27,-5', [4, 3, 2, 0.7], { light: 0.5 })
  p.limb(bark, '35,6 28,7 22,3', [1.8, 1.4, 0.6], { light: 0.5 })
  p.limb(bark, '80,26 90,12 90,1 96,-5', [4, 3, 2, 0.7], { light: 0.42 })
  p.limb(bark, '90,8 98,6 103,0', [1.8, 1.4, 0.6], { light: 0.42 })
  foliage(p, leaf, [
    [28, 42, 9],
    [37, 36, 11],
    [22, 48, 6],
    [44, 24, 12],
    [56, 16, 13],
    [70, 15, 13],
    [82, 23, 11],
    [89, 34, 8],
    [50, 33, 8],
    [64, 29, 9],
    [77, 32, 7],
  ])
  if (bloom) {
    for (let i = 0; i < 17; i++) {
      const a = hash(i, 4) * Math.PI
      const r = 0.45 + hash(i, 7) * 0.5
      const x = Math.round(60 + Math.cos(a) * r * 38)
      const y = Math.round(33 - Math.sin(a) * r * 30)
      p.dot(bloom, 0.92, `${x},${y} ${x - 1},${y}`)
      p.dot(bloom, 0.6, `${x},${y + 1} ${x - 1},${y + 1}`)
    }
  }
  return p.sprite(58)
}

// its coat catches enough light to be seen in the dark
const NIGHT = [
  '#140e26',
  '#281c44',
  '#432f6c',
  '#634796',
  '#8a68c0',
  '#b494e0',
  '#dcc8f6',
]
export const shadowWolfSprite = () =>
  wolfSprite({
    fur: NIGHT,
    pale: RAMPS.hood,
    eye: ['#5adcff', '#e8fdff'],
  })
// bosses: the same monsters in grander colors, shown larger
export const bossRocSprite = () =>
  hawkSprite({
    feather: RAMPS.purple,
    spark: RAMPS.brass,
    eye: ['#ff8a3a', '#fff0b0'],
  })
export const bossWardenSprite = () =>
  treantSprite({
    bark: RAMPS.brown,
    leaf: RAMPS.scarlet,
    bloom: RAMPS.brass,
    eye: ['#ffc23a', '#fffbe0'],
  })
