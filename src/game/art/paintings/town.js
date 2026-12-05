import { Painting, blob, oval, linearAt, radialAt, glint } from '../paint/svg'
import { seeded } from './scene'

// The town's buildings, the plot an unbuilt one stands on, its signpost and its cobbled square. Drawn
// like the map's scenery (see paint/svg.js), in tenths of a layout unit, lit from the upper left

// materials: light, middle and dark tone, and the outline
const STONE = ['#f4ecdc', '#bcae98', '#6e6052', '#2c2219']
const PLASTER = ['#fffaf0', '#f0e2c4', '#bea27a', '#3a2a1a']
const TIMBER = ['#c08850', '#80502a', '#4a2a12', '#24140a']
const SLATE = ['#b0c8ee', '#5c7cb4', '#2c3e70', '#121a36']
const TILE = ['#ffa878', '#d85c36', '#8c2c1a', '#3a100a']
const BRASS = ['#fff2b4', '#e4b444', '#8c5c12', '#3a2406']
const CRIMSON = ['#ff8080', '#c82a3c', '#6c1022', '#2a0610']
const STEEL = ['#ffffff', '#b8c4d4', '#5a6474', '#161a22']
const STRAW = ['#fff4b0', '#e4bc54', '#9c7424', '#4a3410']
const LEAF = ['#bcea78', '#5ea83c', '#2a6224', '#0c2410']

// a closed shape with straight sides
const poly = (points) => blob(points, 0)
const rect = (x1, y1, x2, y2) =>
  poly([
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2],
  ])
// a rectangle with a round top
const arch = (x1, y1, x2, y2) => {
  const r = (x2 - x1) / 2
  return `M${x1},${y2} L${x1},${y1 + r} A${r},${r} 0 0 1 ${x2},${y1 + r} L${x2},${y2} Z`
}

// A painted part in a material, its light falling across the box from the upper left
const mat = (p, d, m, [x1, y1, x2, y2], offset = 10) =>
  p.part(d, {
    fill: p.paint(
      linearAt(
        [
          [0, m[0]],
          [0.45, m[1]],
          [1, m[2]],
        ],
        x1,
        y1,
        x2,
        y2
      )
    ),
    line: m[3],
    width: 4,
    shade: m[3],
    depth: 0.4,
    light: '#ffffff',
    glow: 0.35,
    offset,
  })
const box = (p, m, x1, y1, x2, y2, offset) =>
  mat(p, rect(x1, y1, x2, y2), m, [x1, y1, x2, y2], offset)

// markup clipped to a shape
const inside = (p, d, markup) =>
  p.add(`<g clip-path="${p.clip(d)}">${markup.join('')}</g>`)
const line = (d, color, width, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`

// Rows of tiles or slates on a roof: a shadow under each row and the joints between tiles
const shingles = (p, d, m, [x1, y1, x2, y2], row = 42, tile = 56) => {
  const marks = []
  for (let y = y1 + row, r = 0; y < y2; y += row, r++) {
    marks.push(line(`M${x1},${y} H${x2}`, m[3], 7, 0.35))
    marks.push(line(`M${x1},${y - 5} H${x2}`, m[0], 3, 0.25))
    for (let x = x1 + (r % 2) * (tile / 2); x < x2; x += tile) {
      marks.push(line(`M${x},${y - row + 6} V${y - 4}`, m[3], 4, 0.3))
    }
  }
  inside(p, d, marks)
}

// Courses of stones on a wall, each a little lighter or darker than the next
const masonry = (p, d, [x1, y1, x2, y2], seed, h = 46) => {
  const random = seeded(seed)
  const marks = []
  for (let y = y1, r = 0; y < y2; y += h, r++) {
    let x = x1 - (r % 2) * 40
    while (x < x2) {
      const w = 70 + random() * 50
      const tone = random() < 0.5 ? '#ffffff' : '#3a2c20'
      marks.push(
        `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="10" fill="${tone}" opacity="${0.08 + random() * 0.1}"/>`,
        `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="10" fill="none" stroke="${STONE[3]}" stroke-width="3" opacity="0.32"/>`
      )
      x += w
    }
  }
  inside(p, d, marks)
}

// Planks on wood, with a grain line here and there
const planks = (p, d, [x1, y1, x2, y2], width = 34, across = false) => {
  const marks = []
  if (across) {
    for (let y = y1 + width; y < y2; y += width) {
      marks.push(line(`M${x1},${y} H${x2}`, TIMBER[3], 4, 0.45))
    }
  } else {
    for (let x = x1 + width; x < x2; x += width) {
      marks.push(line(`M${x},${y1} V${y2}`, TIMBER[3], 4, 0.45))
    }
  }
  inside(p, d, marks)
}

// A window lit warmly from inside, in a wooden frame with a stone sill
const pane = (p, cx, y1, w, h, { round = false, shutters = false } = {}) => {
  const x1 = cx - w / 2
  const x2 = cx + w / 2
  const shape = round ? arch : rect
  if (shutters) {
    box(p, CRIMSON, x1 - w * 0.5 - 6, y1 - 4, x1 - 6, y1 + h + 4, 6)
    box(p, CRIMSON, x2 + 6, y1 - 4, x2 + w * 0.5 + 6, y1 + h + 4, 6)
  }
  mat(p, shape(x1 - 12, y1 - 12, x2 + 12, y1 + h + 6), TIMBER, [
    x1,
    y1,
    x2,
    y1 + h,
  ])
  const glass = shape(x1, y1, x2, y1 + h)
  p.shape(glass, {
    fill: p.paint(
      radialAt(
        [
          [0, '#fff8d0'],
          [0.5, '#ffc458'],
          [1, '#c0641c'],
        ],
        cx,
        y1 + h * 0.55,
        Math.max(w, h) * 0.75
      )
    ),
  })
  inside(p, glass, [
    line(`M${cx},${y1 - 40} V${y1 + h}`, TIMBER[2], 7),
    line(`M${x1},${y1 + h * 0.52} H${x2}`, TIMBER[2], 7),
  ])
  box(p, STONE, x1 - 18, y1 + h + 4, x2 + 18, y1 + h + 20, 4)
}

// a little round bush at the foot of a wall
const shrub = (p, cx, cy, r) => {
  const d = blob([
    [cx - r, cy + r * 0.3],
    [cx - r * 0.8, cy - r * 0.5],
    [cx - r * 0.1, cy - r * 0.9],
    [cx + r * 0.7, cy - r * 0.6],
    [cx + r, cy + r * 0.3],
    [cx, cy + r * 0.5],
  ])
  mat(p, d, LEAF, [cx - r, cy - r, cx + r, cy + r], 12)
  p.shape(oval(cx - r * 0.3, cy - r * 0.4, r * 0.25, r * 0.15), {
    fill: LEAF[0],
    opacity: 0.6,
  })
}

// a hanging banner with a swallowtail, a gold band and a star
const banner = (p, cx, y1, y2, w) => {
  const x1 = cx - w / 2
  const x2 = cx + w / 2
  mat(
    p,
    poly([
      [x1, y1],
      [x2, y1],
      [x2, y2],
      [cx, y2 - w * 0.4],
      [x1, y2],
    ]),
    CRIMSON,
    [x1, y1, x2, y2]
  )
  box(p, BRASS, x1 - 6, y1 - 6, x2 + 6, y1 + 12, 4)
  star(p, cx, y1 + (y2 - y1) * 0.42, w * 0.3)
}
const star = (p, cx, cy, r) => {
  const points = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const s = i % 2 ? r * 0.45 : r
    points.push([cx + Math.cos(a) * s, cy + Math.sin(a) * s])
  }
  mat(p, poly(points), BRASS, [cx - r, cy - r, cx + r, cy + r], 4)
}
// a sword standing point up: blade, guard and grip
const sword = (p, x, top, bottom, angle = 0) => {
  p.add(`<g transform="rotate(${angle} ${x} ${bottom})">`)
  mat(
    p,
    poly([
      [x - 9, bottom - 70],
      [x - 9, top + 26],
      [x, top],
      [x + 9, top + 26],
      [x + 9, bottom - 70],
    ]),
    STEEL,
    [x - 10, top, x + 10, bottom],
    5
  )
  box(p, BRASS, x - 30, bottom - 74, x + 30, bottom - 60, 3)
  box(p, TIMBER, x - 7, bottom - 60, x + 7, bottom - 14, 3)
  p.shape(oval(x, bottom - 8, 11, 11), {
    fill: BRASS[1],
    line: BRASS[3],
    width: 3,
  })
  p.add('</g>')
}

// The guild hall: a stone hall with a timbered upper floor, a slate roof with a bell tower, banners
// by its great door and warm light in every window
export const guildHall = () => {
  const p = new Painting(110, 100)
  // the hall's long roof, and the bell tower on its ridge
  const roof = poly([
    [110, 430],
    [300, 170],
    [800, 170],
    [990, 430],
  ])
  mat(p, roof, SLATE, [110, 170, 990, 430])
  shingles(p, roof, SLATE, [110, 170, 990, 430], 40, 60)
  const tower = rect(505, 86, 595, 250)
  mat(p, tower, STONE, [505, 86, 595, 250])
  masonry(p, tower, [505, 86, 595, 250], 3, 40)
  p.shape(arch(522, 110, 578, 180), {
    fill: '#2a1e30',
    line: STONE[3],
    width: 4,
  })
  glint(p, 550, 162, 14, 0.5)
  p.shape(oval(550, 162, 14, 14), { fill: BRASS[1], line: BRASS[3], width: 3 })
  // the spire and its pennant
  mat(
    p,
    poly([
      [482, 96],
      [550, 8],
      [618, 96],
    ]),
    SLATE,
    [482, 8, 618, 96]
  )
  mat(
    p,
    poly([
      [552, 12],
      [640, 26],
      [600, 34],
      [640, 44],
      [552, 50],
    ]),
    CRIMSON,
    [552, 12, 640, 50],
    5
  )
  // the upper floor, timber framed
  const upper = rect(200, 410, 900, 610)
  mat(p, upper, PLASTER, [200, 410, 900, 610])
  ;[200, 340, 480, 620, 760, 900].forEach((x) =>
    box(p, TIMBER, x - 12, 410, x + 12, 610, 5)
  )
  ;[
    [340, 480],
    [620, 760],
  ].forEach(([a, b]) =>
    p.shape(
      poly([
        [a + 10, 600],
        [a + 26, 600],
        [b - 10, 424],
        [b - 26, 424],
      ]),
      { fill: TIMBER[1], line: TIMBER[3], width: 3 }
    )
  )
  ;[270, 830].forEach((x) => pane(p, x, 450, 64, 96, { shutters: true }))
  pane(p, 550, 448, 76, 116, { round: true })
  box(p, TIMBER, 180, 596, 920, 626, 6)
  box(p, TIMBER, 194, 396, 906, 418, 5)
  // the front gable, with a round window and the guild's star
  mat(
    p,
    poly([
      [334, 452],
      [550, 128],
      [766, 452],
    ]),
    SLATE,
    [334, 128, 766, 452]
  )
  const gable = poly([
    [400, 440],
    [550, 214],
    [700, 440],
  ])
  mat(p, gable, PLASTER, [400, 214, 700, 440])
  p.shape(oval(550, 352, 54, 54), { fill: BRASS[1], line: BRASS[3], width: 4 })
  p.shape(oval(550, 352, 42, 42), {
    fill: p.paint(
      radialAt(
        [
          [0, '#fff8d0'],
          [0.6, '#ffc458'],
          [1, '#c0641c'],
        ],
        550,
        352,
        44
      )
    ),
  })
  star(p, 550, 352, 30)
  // the stone ground floor
  const ground = rect(180, 620, 920, 960)
  mat(p, ground, STONE, [180, 620, 920, 960])
  masonry(p, ground, [180, 620, 920, 960], 11)
  box(p, STONE, 170, 948, 930, 986, 6)
  ;[250, 345, 755, 850].forEach((x) =>
    pane(p, x, 716, 62, 118, { round: true })
  )
  // the great door under a stone arch, steps before it
  mat(p, arch(446, 738, 654, 950), STONE, [446, 738, 654, 950])
  masonry(p, arch(446, 738, 654, 950), [446, 738, 654, 950], 17, 34)
  const door = arch(478, 772, 622, 950)
  mat(p, door, TIMBER, [478, 772, 622, 950])
  planks(p, door, [478, 772, 622, 950], 36)
  p.shape(`M550,772 V950`, { line: TIMBER[3], width: 7 })
  ;[528, 572].forEach((x) =>
    p.shape(oval(x, 872, 13, 13), {
      fill: 'none',
      line: BRASS[1],
      width: 6,
    })
  )
  box(p, STONE, 440, 944, 660, 968, 5)
  box(p, STONE, 420, 964, 680, 992, 5)
  banner(p, 428, 632, 790, 62)
  banner(p, 672, 632, 790, 62)
  shrub(p, 196, 962, 46)
  shrub(p, 904, 962, 46)
  return p.toString()
}

// The training yard: an open shed with a tiled roof and shields on its back wall, a straw dummy and a
// rack of weapons before it
export const trainingYard = () => {
  const p = new Painting(92, 74)
  // the back of the shed, in shadow under the roof
  const back = rect(150, 290, 770, 640)
  p.shape(back, {
    fill: p.paint(
      linearAt(
        [
          [0, '#6a4428'],
          [1, '#2e1a0e'],
        ],
        150,
        290,
        770,
        640
      )
    ),
    line: TIMBER[3],
    width: 4,
  })
  planks(p, back, [150, 290, 770, 640], 40, true)
  // round shields hung on the wall
  ;[
    [300, 430, '#5c7cb4'],
    [620, 430, '#c82a3c'],
  ].forEach(([x, y, field]) => {
    p.shape(oval(x, y, 58, 58), { fill: BRASS[1], line: BRASS[3], width: 4 })
    p.shape(oval(x, y, 46, 46), { fill: field, line: BRASS[3], width: 3 })
    p.shape(`M${x - 46},${y} H${x + 46} M${x},${y - 46} V${y + 46}`, {
      line: BRASS[1],
      width: 8,
    })
    glint(p, x - 18, y - 20, 22, 0.55)
    p.shape(oval(x, y, 13, 13), { fill: BRASS[0], line: BRASS[3], width: 3 })
  })
  ;[150, 460, 770].forEach((x) => box(p, TIMBER, x - 16, 300, x + 16, 660, 6))
  // the tiled roof
  const roof = poly([
    [80, 310],
    [230, 100],
    [690, 100],
    [840, 310],
  ])
  mat(p, roof, TILE, [80, 100, 840, 310])
  shingles(p, roof, TILE, [80, 100, 840, 310], 38, 48)
  box(p, TIMBER, 100, 296, 820, 326, 6)
  box(p, TIMBER, 140, 636, 780, 664, 5)
  // a straw bale
  const bale = blob([
    [380, 728],
    [380, 640],
    [400, 626],
    [520, 626],
    [540, 640],
    [540, 728],
  ])
  mat(p, bale, STRAW, [380, 626, 540, 728])
  inside(p, bale, [
    line('M380,668 H540', STRAW[2], 6, 0.6),
    line('M380,698 H540', STRAW[2], 6, 0.6),
  ])
  // the training dummy: a post, a crossbar, a straw body with a red sash and a round head
  box(p, TIMBER, 236, 430, 264, 730, 6)
  box(p, TIMBER, 136, 470, 364, 494, 5)
  const body = blob([
    [190, 640],
    [176, 540],
    [196, 470],
    [250, 456],
    [304, 470],
    [324, 540],
    [310, 640],
    [250, 656],
  ])
  mat(p, body, STRAW, [176, 456, 324, 656], 12)
  inside(p, body, [
    line('M176,500 Q250,520 324,500', STRAW[3], 7, 0.5),
    line('M176,600 Q250,620 324,600', STRAW[3], 7, 0.5),
  ])
  p.shape(
    poly([
      [190, 530],
      [310, 576],
      [312, 604],
      [188, 556],
    ]),
    { fill: CRIMSON[1], line: CRIMSON[3], width: 3 }
  )
  mat(p, oval(250, 404, 48, 50), STRAW, [202, 354, 298, 454], 10)
  inside(p, oval(250, 404, 48, 50), [
    line('M206,414 Q250,430 294,414', STRAW[3], 6, 0.5),
  ])
  // the weapon rack, with two swords and a spear
  ;[580, 760].forEach((x) => box(p, TIMBER, x - 12, 490, x + 12, 730, 5))
  sword(p, 630, 430, 700, -6)
  sword(p, 690, 450, 704, 5)
  box(p, TIMBER, 560, 520, 780, 544, 5)
  box(p, TIMBER, 560, 680, 780, 704, 5)
  box(p, TIMBER, 724, 340, 738, 712, 3)
  mat(
    p,
    poly([
      [731, 278],
      [748, 344],
      [714, 344],
    ]),
    STEEL,
    [714, 278, 748, 344],
    5
  )
  shrub(p, 86, 690, 54)
  return p.toString()
}

// The armory: a stone smithy with a slate roof and a smoking chimney, its forge glowing, an anvil and a
// barrel of swords outside and a sign with crossed blades
export const armory = () => {
  const p = new Painting(92, 80)
  const chimney = rect(680, 60, 770, 300)
  mat(p, chimney, STONE, [680, 60, 770, 300])
  masonry(p, chimney, [680, 60, 770, 300], 5, 40)
  box(p, STONE, 664, 40, 786, 74, 5)
  const roof = poly([
    [70, 370],
    [200, 130],
    [740, 130],
    [870, 370],
  ])
  mat(p, roof, SLATE, [70, 130, 870, 370])
  shingles(p, roof, SLATE, [70, 130, 870, 370], 40, 56)
  const wall = rect(110, 360, 820, 780)
  mat(p, wall, STONE, [110, 360, 820, 780])
  masonry(p, wall, [110, 360, 820, 780], 29)
  box(p, TIMBER, 96, 352, 834, 380, 6)
  // the forge, open to the yard and burning bright
  mat(p, arch(520, 470, 780, 784), STONE, [520, 470, 780, 784])
  const forge = arch(552, 504, 748, 784)
  p.shape(forge, {
    fill: p.paint(
      radialAt(
        [
          [0, '#fff6c0'],
          [0.3, '#ffb040'],
          [0.7, '#d0481c'],
          [1, '#3a0e06'],
        ],
        650,
        740,
        230
      )
    ),
    line: STONE[3],
    width: 4,
  })
  ;[
    [600, 784, 620, 690],
    [650, 784, 652, 650],
    [700, 784, 688, 700],
  ].forEach(([x, y, tx, ty]) =>
    p.shape(
      blob([
        [x - 26, y],
        [tx, ty, 0],
        [x + 26, y],
      ]),
      { fill: '#fff2a0', opacity: 0.85 }
    )
  )
  // the door and a lit window
  const door = rect(170, 560, 300, 782)
  mat(p, door, TIMBER, [170, 560, 300, 782])
  planks(p, door, [170, 560, 300, 782], 32)
  ;[600, 740].forEach((y) => box(p, STEEL, 170, y - 10, 300, y + 10, 3))
  p.shape(oval(276, 680, 10, 10), { fill: BRASS[1], line: BRASS[3], width: 3 })
  pane(p, 410, 470, 74, 92)
  // a shield over the door
  p.shape(oval(236, 462, 54, 54), { fill: STEEL[1], line: STEEL[3], width: 4 })
  p.shape(oval(236, 462, 42, 42), { fill: SLATE[1], line: STEEL[3], width: 3 })
  star(p, 236, 462, 22)
  glint(p, 216, 440, 22, 0.55)
  // the sign on its bracket, with crossed swords
  box(p, STEEL, 16, 394, 130, 406, 3)
  p.shape('M40,406 V430 M106,406 V430', { line: STEEL[3], width: 5 })
  const sign = rect(14, 428, 132, 524)
  mat(p, sign, TIMBER, [14, 428, 132, 524])
  // two blades crossed, each with a gold guard and pommel
  ;[
    [34, 512, 112, 440],
    [112, 512, 34, 440],
  ].forEach(([x1, y1, x2, y2]) => {
    p.shape(`M${x1},${y1} L${x2},${y2}`, { line: STEEL[3], width: 16 })
    p.shape(`M${x1},${y1} L${x2},${y2}`, { line: STEEL[1], width: 9 })
    const gx = x1 + (x2 - x1) * 0.22
    const gy = y1 + (y2 - y1) * 0.22
    p.shape(`M${gx - 12},${gy - 12} L${gx + 12},${gy + 12}`, {
      line: BRASS[3],
      width: 13,
    })
    p.shape(`M${gx - 12},${gy - 12} L${gx + 12},${gy + 12}`, {
      line: BRASS[1],
      width: 7,
    })
    p.shape(oval(x1, y1, 8, 8), { fill: BRASS[1], line: BRASS[3], width: 3 })
  })
  // the anvil on a stump
  box(p, TIMBER, 380, 724, 480, 790, 6)
  mat(
    p,
    poly([
      [310, 668],
      [520, 668],
      [520, 694],
      [478, 706],
      [470, 728],
      [390, 728],
      [382, 706],
      [350, 694],
    ]),
    STEEL,
    [310, 668, 520, 728],
    8
  )
  glint(p, 420, 674, 30, 0.6)
  // a barrel of swords
  sword(p, 790, 600, 720, -14)
  sword(p, 830, 590, 716, 10)
  const barrel = blob([
    [744, 790],
    [736, 740],
    [744, 690],
    [880, 690],
    [888, 740],
    [880, 790],
  ])
  mat(p, barrel, TIMBER, [736, 690, 888, 790])
  planks(p, barrel, [736, 690, 888, 790], 30)
  inside(p, barrel, [
    line('M730,712 H894', STEEL[2], 10),
    line('M730,768 H894', STEEL[2], 10),
  ])
  return p.toString()
}

// The market: a plaster house with a stall before it under a striped awning, its counter full of fruit,
// bread and potions, with sacks and a barrel beside it
export const market = () => {
  const p = new Painting(88, 72)
  const roof = poly([
    [80, 210],
    [200, 40],
    [680, 40],
    [800, 210],
  ])
  mat(p, roof, TILE, [80, 40, 800, 210])
  shingles(p, roof, TILE, [80, 40, 800, 210], 36, 48)
  const house = rect(130, 200, 750, 560)
  mat(p, house, PLASTER, [130, 200, 750, 560])
  ;[130, 750].forEach((x) => box(p, TIMBER, x - 12, 200, x + 12, 560, 5))
  box(p, TIMBER, 118, 196, 762, 220, 5)
  // the stall's back: shelves of potions in the shade of the awning
  const back = rect(150, 380, 730, 520)
  p.shape(back, { fill: '#4a2e1c', line: TIMBER[3], width: 3 })
  box(p, TIMBER, 150, 446, 730, 462, 3)
  const random = seeded(41)
  for (let x = 180; x < 710; x += 44) {
    const glass = ['#5ab4ff', '#ff5a6a', '#7ae07a', '#c890ff'][
      Math.floor(random() * 4)
    ]
    const y = 446
    p.shape(
      blob([
        [x - 13, y],
        [x - 15, y - 22],
        [x - 6, y - 32],
        [x - 6, y - 44, 0],
        [x + 6, y - 44, 0],
        [x + 6, y - 32],
        [x + 15, y - 22],
        [x + 13, y],
      ]),
      { fill: glass, line: '#1a1426', width: 3 }
    )
    p.shape(rect(x - 6, y - 52, x + 6, y - 44), { fill: TIMBER[0] })
    p.shape(oval(x - 6, y - 18, 4, 6), { fill: '#ffffff', opacity: 0.7 })
  }
  // the posts and the striped awning with a scalloped edge
  ;[110, 770].forEach((x) => box(p, TIMBER, x - 14, 300, x + 14, 700, 6))
  const awning = poly([
    [70, 250],
    [810, 250],
    [850, 360],
    [30, 360],
  ])
  mat(
    p,
    awning,
    ['#ffffff', '#fff0d4', '#d4b48c', '#3a1a10'],
    [30, 250, 850, 360]
  )
  const stripes = []
  for (let i = 0; i < 8; i += 2) {
    const a = i / 8
    const b = (i + 1) / 8
    const top = (t) => 70 + t * 740
    const low = (t) => 30 + t * 820
    stripes.push(
      `<path d="M${top(a)},250 L${top(b)},250 L${low(b)},360 L${low(a)},360 Z" fill="${CRIMSON[1]}"/>`
    )
  }
  inside(p, awning, stripes)
  for (let i = 0; i < 8; i++) {
    const x = 30 + (i + 0.5) * (820 / 8)
    p.shape(`M${x - 51},358 A51,30 0 0 0 ${x + 51},358 Z`, {
      fill: i % 2 ? '#fff0d4' : CRIMSON[1],
      line: CRIMSON[3],
      width: 3,
    })
  }
  p.shape(`M70,250 L30,360 M810,250 L850,360`, { line: CRIMSON[3], width: 4 })
  // the counter and its goods
  const counter = rect(100, 540, 780, 700)
  mat(p, counter, TIMBER, [100, 540, 780, 700])
  planks(p, counter, [100, 540, 780, 700], 40, true)
  box(p, TIMBER, 80, 520, 800, 548, 5)
  const fruit = (x, y, r, m) => {
    mat(p, oval(x, y, r, r * 0.9), m, [x - r, y - r, x + r, y + r], 5)
    glint(p, x - r * 0.35, y - r * 0.35, r * 0.4, 0.6)
  }
  for (let i = 0; i < 6; i++) {
    fruit(170 + i * 30, 506 - (i % 2) * 14, 20, CRIMSON)
  }
  for (let i = 0; i < 5; i++) {
    fruit(440 + i * 30, 506 - (i % 2) * 14, 19, [
      '#fff0a0',
      '#f0a030',
      '#a45a10',
      '#3a1c06',
    ])
  }
  ;[
    [360, 498],
    [640, 500],
    [700, 506],
  ].forEach(([x, y]) =>
    mat(
      p,
      oval(x, y, 42, 20),
      ['#fff0c8', '#dca460', '#8c5424', '#3a1c08'],
      [x - 42, y - 20, x + 42, y + 20]
    )
  )
  // sacks of grain and a barrel
  ;[
    [80, 712, 66],
    [170, 716, 56],
  ].forEach(([x, y, r]) => {
    const sack = blob([
      [x - r, y],
      [x - r * 0.9, y - r * 1.1],
      [x - r * 0.3, y - r * 1.5],
      [x + r * 0.3, y - r * 1.5],
      [x + r * 0.9, y - r * 1.1],
      [x + r, y],
    ])
    mat(
      p,
      sack,
      ['#fff6dc', '#dcc49a', '#8c7450', '#3a2c18'],
      [x - r, y - r * 1.5, x + r, y]
    )
    p.shape(`M${x - r * 0.35},${y - r * 1.25} H${x + r * 0.35}`, {
      line: TIMBER[2],
      width: 6,
    })
  })
  const barrel = blob([
    [740, 710],
    [730, 650],
    [740, 590],
    [860, 590],
    [870, 650],
    [860, 710],
  ])
  mat(p, barrel, TIMBER, [730, 590, 870, 710])
  planks(p, barrel, [730, 590, 870, 710], 28)
  inside(p, barrel, [
    line('M720,612 H880', STEEL[2], 10),
    line('M720,688 H880', STEEL[2], 10),
  ])
  for (let i = 0; i < 3; i++) fruit(760 + i * 40, 592, 22, LEAF)
  return p.toString()
}

// Where a building will stand: a stone footing on bare earth, stakes and rope around it, and timber and
// stones waiting
export const buildingPlot = () => {
  const p = new Painting(80, 36)
  p.shape(oval(400, 260, 380, 90), {
    fill: p.paint(
      radialAt(
        [
          [0, '#8a6a44', 0.95],
          [0.7, '#6a5034', 0.8],
          [1, '#6a5034', 0],
        ],
        400,
        260,
        380
      )
    ),
  })
  mat(
    p,
    poly([
      [140, 180],
      [660, 180],
      [740, 300],
      [60, 300],
    ]),
    STONE,
    [60, 180, 740, 300],
    6
  )
  p.shape(
    poly([
      [176, 200],
      [624, 200],
      [680, 280],
      [120, 280],
    ]),
    { fill: '#5a4430', line: STONE[3], width: 3 }
  )
  // stakes at the corners with a rope between them
  const stakes = [
    [120, 170],
    [680, 170],
    [770, 320],
    [30, 320],
  ]
  p.shape(
    `M120,${170 - 70} Q400,${170 - 40} 680,${170 - 70} M30,${320 - 70} Q400,${320 - 40} 770,${320 - 70}`,
    { line: STRAW[2], width: 5 }
  )
  stakes.forEach(([x, y]) => box(p, TIMBER, x - 9, y - 90, x + 9, y, 3))
  // a stack of planks and a heap of stones
  ;[
    [470, 290, 690],
    [490, 270, 700],
    [480, 250, 680],
  ].forEach(([x1, y, x2]) => box(p, TIMBER, x1, y - 20, x2, y, 4))
  ;[
    [190, 282, 30],
    [240, 286, 26],
    [214, 256, 24],
    [160, 262, 20],
  ].forEach(([x, y, r]) =>
    mat(p, oval(x, y, r, r * 0.8), STONE, [x - r, y - r, x + r, y + r], 6)
  )
  // the sign: a hammer, for what is to come
  box(p, TIMBER, 392, 120, 408, 250, 3)
  const sign = rect(330, 60, 470, 140)
  mat(p, sign, TIMBER, [330, 60, 470, 140])
  p.add('<g transform="rotate(-30 400 100)">')
  box(p, TIMBER, 394, 74, 406, 132, 2)
  box(p, STEEL, 370, 70, 430, 90, 3)
  p.add('</g>')
  return p.toString()
}

// The signpost on the road out of town, where the party sets out
export const signpost = () => {
  const p = new Painting(34, 48)
  box(p, TIMBER, 150, 60, 190, 470, 6)
  mat(
    p,
    poly([
      [146, 60],
      [170, 36],
      [194, 60],
    ]),
    TIMBER,
    [146, 36, 194, 60],
    4
  )
  ;[
    [40, 110, 270, 186],
    [60, 220, 300, 290],
  ].forEach(([x1, y1, x2, y2]) => {
    const tip = x2 + (y2 - y1) * 0.55
    const board = poly([
      [x1, y1],
      [x2, y1],
      [tip, (y1 + y2) / 2],
      [x2, y2],
      [x1, y2],
    ])
    mat(p, board, TIMBER, [x1, y1, tip, y2])
    p.shape(`M${x1 + 30},${(y1 + y2) / 2} H${x2 - 20}`, {
      line: TIMBER[3],
      width: 7,
      opacity: 0.6,
    })
  })
  shrub(p, 220, 440, 50)
  shrub(p, 110, 452, 40)
  return p.toString()
}

// The notice board of bounties: a plank board under a little roof, papers pinned to it with a wax seal
export const noticeBoard = () => {
  const p = new Painting(36, 46)
  // the posts, and the board between them
  box(p, TIMBER, 40, 70, 74, 452, 6)
  box(p, TIMBER, 286, 70, 320, 452, 6)
  const board = rect(30, 110, 330, 330)
  mat(p, board, TIMBER, [30, 110, 330, 330])
  planks(p, board, [30, 110, 330, 330], 44, true)
  // a little roof of tiles over it
  const roof = poly([
    [8, 112],
    [60, 30],
    [300, 30],
    [352, 112],
  ])
  mat(p, roof, TILE, [8, 30, 352, 112], 6)
  shingles(p, roof, TILE, [8, 30, 352, 112], 28, 44)
  // the papers, a little askew, with lines of writing
  const PAPER = ['#fffaf0', '#efe2c2', '#c2a87c', '#4a3820']
  ;[
    [50, 134, 140, 240, -4],
    [150, 128, 230, 214, 3],
    [238, 140, 314, 250, -2],
    [120, 228, 210, 316, 2],
    [222, 258, 300, 318, -3],
  ].forEach(([x1, y1, x2, y2, angle], i) => {
    const cx = (x1 + x2) / 2
    p.add(`<g transform="rotate(${angle} ${cx} ${y1})">`)
    const sheet = rect(x1, y1, x2, y2)
    mat(p, sheet, PAPER, [x1, y1, x2, y2], 4)
    const marks = []
    for (let y = y1 + 26; y < y2 - 10; y += 16) {
      const end = x2 - 12 - ((y * 7 + i * 13) % 24)
      marks.push(line(`M${x1 + 12},${y} H${end}`, PAPER[3], 4, 0.4))
    }
    inside(p, sheet, marks)
    // a brass pin at the top
    p.add(
      `<circle cx="${cx}" cy="${y1 + 9}" r="6" fill="${BRASS[1]}" stroke="${BRASS[3]}" stroke-width="3"/>`
    )
    p.add('</g>')
  })
  // the wax seal of the guild on the biggest bounty
  p.add(
    `<circle cx="96" cy="214" r="15" fill="${CRIMSON[1]}" stroke="${CRIMSON[3]}" stroke-width="4"/>` +
      `<circle cx="92" cy="210" r="5" fill="${CRIMSON[0]}" opacity="0.7"/>`
  )
  shrub(p, 60, 446, 34)
  shrub(p, 300, 450, 28)
  return p.toString()
}

// The town square: cobbles laid in rows that fade into the grass at the edges
export const townSquare = () => {
  const p = new Painting(260, 90)
  const area = oval(1300, 450, 1240, 400)
  p.shape(area, {
    fill: p.paint(
      radialAt(
        [
          [0, '#c8bca4'],
          [0.75, '#a89c84', 0.9],
          [1, '#8a7e68', 0],
        ],
        1300,
        450,
        1300
      )
    ),
    extra: ` filter="${p.blur(30)}"`,
  })
  const random = seeded(77)
  const stones = []
  for (let y = 120; y < 800; y += 40) {
    const half = 1150 * Math.sqrt(Math.max(0, 1 - ((y - 450) / 380) ** 2))
    for (let x = 1300 - half + (y % 80 ? 30 : 0); x < 1300 + half; x += 64) {
      const tone = ['#e4dccc', '#cfc4ae', '#b8ac94', '#d8cebc'][
        Math.floor(random() * 4)
      ]
      const edge = 1 - Math.abs(x - 1300) / Math.max(half, 1)
      stones.push(
        `<ellipse cx="${x + random() * 10}" cy="${y + random() * 6}" rx="${26 + random() * 6}" ry="${14 + random() * 3}" fill="${tone}" stroke="#5a4e40" stroke-width="3" opacity="${Math.min(0.95, 0.25 + edge * 1.4)}"/>`
      )
    }
  }
  p.add(...stones)
  return p.toString()
}
