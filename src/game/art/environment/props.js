import { PixelCanvas, clamp, hash, hex, ramp, seeded, tone } from './canvas'

// Small things standing on the map. Most are hand placed: rows of characters, one per pixel, with a
// legend of colors

const drawn = (rows, legend) => {
  const canvas = new PixelCanvas(
    Math.max(...rows.map((r) => r.length)),
    rows.length
  )
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (legend[ch]) canvas.set(x, y, hex(legend[ch]))
    })
  )
  return canvas
}

export const chest = () =>
  drawn(
    [
      '...kkkkkkkkkkkkkk...',
      '.kkYgooooooooooggkk.',
      'kYgoOOOOOOOOOOOogGgk',
      'kYgoOoooooooooobgGgk',
      'kYgoooooooooooobgGgk',
      'kgGbbbbbbbbbbbbbgGGk',
      'kYYYYYYYYwwYYYggggGk',
      'kkkkkkkkkwYkkkkkkkkk',
      'kYgoOOOOkYgkOOOogGGk',
      'kYgoooookGGkooobgGGk',
      'kYgobbbbbkkbbbbbgGGk',
      'kYgoOOOOOOOOOOobgGGk',
      'kYgooooooooooobbgGGk',
      'kgGbbbbbbbbbbbbbgGGk',
      'kYYggggggggggggGGGGk',
      '.kkkkkkkkkkkkkkkkkk.',
    ],
    {
      k: '#2a1620',
      o: '#a05a30',
      O: '#c87c40',
      b: '#6e3628',
      Y: '#ffe890',
      g: '#e0a838',
      G: '#9a6428',
      w: '#fffbe0',
    }
  )

export const mushrooms = () =>
  drawn(
    [
      '...kkkk......',
      '..krrWRk.....',
      '.krWrrrRk....',
      '.krrrrWRk....',
      '.kkdddddk.kk.',
      '...kceek.krRk',
      '...kcek.krWrk',
      '...kcek.kkdkk',
      '...kceek.kck.',
      '....kkk..kk..',
    ],
    {
      k: '#3a1a28',
      r: '#e05040',
      R: '#a82c38',
      W: '#fff4e0',
      d: '#7a2030',
      c: '#fff0d8',
      e: '#c8a890',
    }
  )

export const stump = () =>
  drawn(
    [
      '....kkkkkkkk....',
      '..kkRRRRRRRRkk..',
      '.kRRrrrrrrrrRRk.',
      '.kRrrRRRRRRrrRk.',
      '.kRrrRrrrrRrrRk.',
      '.kbRRrrRRrrRRbk.',
      '.kBbbRRRRRRbbdk.',
      '.kBbbbbbbbbbddk.',
      '.kBbdbbbdbbbddk.',
      '.kBbdbbbdbbdddk.',
      'kBbbbbdbbbbbdddk',
      'kbbdkkbbddkkbddk',
      '.kkk..kkkk..kkk.',
    ],
    {
      k: '#2a1a22',
      R: '#d8ac74',
      r: '#b4844e',
      B: '#94643e',
      b: '#6e4636',
      d: '#4a2e2c',
    }
  )

// A lantern on an iron post. lit: the glass glows
export const lamp = () =>
  drawn(
    [
      '....kk....',
      '...kmmk...',
      '..kmMMmk..',
      '.kmMMmmmk.',
      'kkkkkkkkkk',
      '.kyWWYyok.',
      '.kyWWWYok.',
      '.kyWWWYok.',
      '.koYWYyok.',
      '.kkkkkkkk.',
      '..kMmmdk..',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '..kkMdkk..',
      '..kMMmdk..',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '...kMdk...',
      '..kkMdkk..',
      '.kMMMmddk.',
      'kMmmmmdddk',
      'kkkkkkkkkk',
    ],
    {
      k: '#1c1828',
      M: '#7c7c94',
      m: '#56566c',
      d: '#36344a',
      W: '#fffbe0',
      Y: '#ffe890',
      y: '#ffc050',
      o: '#d08030',
    }
  )

// The stairs to the next floor: a stone rim around steps that sink into the dark
export const stairs = (colors) => {
  const w = 34
  const h = 30
  const canvas = new PixelCanvas(w, h)
  const { stone } = colors
  canvas.each((x, y) => {
    const side = Math.min(x, w - 1 - x)
    const inside = side >= 5 && y >= 5
    if (!inside) {
      // the rim's blocks, lit on top
      if (side + y < 2) return undefined
      const joint = y < 5 ? (x + 2) % 8 === 0 : y % 8 === 4
      if (joint) return stone[1]
      const edge = side === 0 || y === 0
      const inner = side === 4 || y === 4
      let s = x < w / 2 ? 4 : 3
      if (edge) s += 1
      if (inner) s -= 1.6
      if (hash(x, y, 4) < 0.07) s -= 1
      if (y > h - 3) s -= 1.5
      return tone(stone, s)
    }
    // five steps, the nearest one at the bottom
    const step = Math.floor((h - 1 - y) / 5)
    const part = (h - 1 - y) % 5
    const reach = step * 1.6
    if (side < 5 + reach) return tone(stone, 0.9 - step * 0.25)
    const light = 4.2 - step * 1.05
    if (light < 0.4) return hex('#0c0a18')
    return tone(
      stone,
      part === 4 ? light + 0.9 : part < 2 ? light - 1.6 : light
    )
  })
  return canvas.outline(stone[0], 0, 0.6)
}

// Blades of long grass, with flowers on some of them if petals are given
export const tallGrass = (seed, colors, petals, { w = 16, h = 13 } = {}) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  const heads = []
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 6; i++) {
      const x0 = w * 0.25 + r() * w * 0.5
      const tall = h * (0.85 - layer * 0.17) * (0.65 + r() * 0.35)
      const lean = (x0 - w / 2) * 0.55 + (r() - 0.5) * 2
      for (let k = 0; k < tall; k++) {
        const t = k / tall
        const shade = layer * 0.9 + t * 3
        canvas.set(x0 + lean * t * t, h - 1 - k, tone(colors, shade))
      }
      if (layer < 2 && petals) heads.push([x0 + lean, h - tall])
    }
  }
  heads.slice(0, 5).forEach(([x, y], i) => {
    const c = petals[(seed + (i >> 1)) % petals.length]
    const cx = clamp(Math.round(x), 1, w - 2)
    const cy = clamp(Math.round(y), 1, h - 4)
    for (const [dx, dy] of [
      [0, -1],
      [-1, 0],
      [1, 0],
      [0, 1],
    ])
      canvas.set(cx + dx, cy + dy, c)
    canvas.set(cx, cy, hex('#f8b838'))
  })
  return canvas
}

// Crystals growing out of the ground
export const crystal = (seed, colors, { w = 20, h = 26 } = {}) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  const shards = [
    [0.5, 1, 4, 0],
    [0.24, 0.6, 3, -0.28],
    [0.78, 0.52, 3, 0.3],
    [0.62, 0.36, 2.5, 0.1],
  ]
  shards.forEach(([at, size, half, lean]) => {
    const tall = h * size * (0.85 + r() * 0.12)
    for (let k = 0; k < tall; k++) {
      const t = k / tall
      const wide = t > 0.72 ? half * (1 - t) * 3.6 : half * (0.8 + t * 0.28)
      for (let i = Math.round(-wide); i <= wide; i++) {
        const u = i / Math.max(1, wide)
        let s = u < -0.45 ? 2.4 : u < 0.2 ? 3.4 : 1.2
        if (Math.abs(u + 0.4) < 0.2) s = 4
        s -= (1 - t) * 1.1
        canvas.set(w * at + i + lean * k, h - 1 - k, tone(colors, s))
      }
    }
  })
  return canvas.outline(colors[0], 0.1, 0.8)
}

export const lilyPads = (seed, flower) => {
  const canvas = drawn(
    [
      '..kGGGk......',
      '.kGggggGk....',
      'kGgggkgggk...',
      'kggggggggkkk.',
      '.kkggggkkkGGk',
      '...kkkk.kgggk',
      '.........kkk.',
    ],
    { k: '#1c4a44', G: '#8cc068', g: '#4c9050' }
  )
  if (flower)
    canvas.stamp(
      4,
      0,
      ['.7.', '767', '575'],
      ramp('#b04870 #f090b0 #ffd0dc #ffffff #ffffff'),
      1
    )
  return canvas
}
