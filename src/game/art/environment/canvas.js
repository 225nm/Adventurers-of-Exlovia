// The drawing kit for the pixel art environments: a small canvas of whole pixels, color ramps and
// noise. Everything is deterministic, so a picture comes out the same every time

// '#rrggbb' as the number an ImageData pixel holds (little endian: alpha, blue, green, red)
export const hex = (css) => {
  const n = parseInt(css.slice(1), 16)
  return (
    (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0
  )
}
// a ramp of colors from dark to light, written as one string: ramp('#102030 #405060')
export const ramp = (colors) => colors.split(' ').map(hex)

// The color a share t of the way from a to b
export const mix = (a, b, t) => {
  const ch = (s) => {
    const va = (a >>> s) & 255
    return Math.round(va + (((b >>> s) & 255) - va) * t) << s
  }
  return (0xff000000 | ch(16) | ch(8) | ch(0)) >>> 0
}

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))

// A color of a ramp by index, kept inside the ramp
export const tone = (colors, i) =>
  colors[clamp(Math.floor(i), 0, colors.length - 1)]

// Small deterministic random generator
export const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// A fixed random number from 0 to 1 for every whole x, y
export const hash = (x, y, seed = 0) => {
  let h = (x * 374761393 + y * 668265263 + seed * 144665) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// Smooth noise from 0 to 1, with a feature size of 1
export const noise = (x, y, seed = 0) => {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const s = (t) => t * t * (3 - 2 * t)
  const fx = s(x - x0)
  const fy = s(y - y0)
  const top = hash(x0, y0, seed) * (1 - fx) + hash(x0 + 1, y0, seed) * fx
  const low =
    hash(x0, y0 + 1, seed) * (1 - fx) + hash(x0 + 1, y0 + 1, seed) * fx
  return top * (1 - fy) + low * fy
}

// Noise with finer noise on top of it
export const fractal = (x, y, seed = 0, octaves = 3) => {
  let sum = 0
  let total = 0
  let weight = 1
  for (let i = 0; i < octaves; i++) {
    const f = 1 << i
    sum += noise(x * f, y * f, seed + i * 31) * weight
    total += weight
    weight *= 0.5
  }
  return sum / total
}

// Ordered dithering threshold from 0 to 1 (a 4x4 pattern), for blending two tones of a sky
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16

export class PixelCanvas {
  constructor(w, h) {
    this.w = Math.round(w)
    this.h = Math.round(h)
    // one number per pixel (see hex), 0 is see-through
    this.data = new Uint32Array(this.w * this.h)
  }

  set(x, y, color) {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    this.data[y * this.w + x] = color
  }

  get(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0
    return this.data[y * this.w + x]
  }

  rect(x, y, w, h, color) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) this.set(x + i, y + j, color)
  }

  // Runs pixel(x, y, color) over the canvas, what it returns is the new color (undefined keeps it)
  each(pixel) {
    for (let y = 0, i = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++, i++) {
        const c = pixel(x, y, this.data[i])
        if (c !== undefined) this.data[i] = c
      }
    }
    return this
  }

  // Stamps a motif, rows of digits: each digit picks a tone of the ramp around base ('5' is base
  // itself, '6' one lighter), other characters are see-through
  stamp(x, y, rows, colors, base = 0, flip = false) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j]
      for (let i = 0; i < row.length; i++) {
        const digit = row.charCodeAt(flip ? row.length - 1 - i : i) - 53
        if (digit < -5 || digit > 4) continue
        this.set(x + i, y + j, tone(colors, base + digit))
      }
    }
  }

  // Draws another canvas on this one, faded toward a color of the air if it is far away
  blit(other, x, y, flip = false, air = 0, haze = 0) {
    x = Math.round(x)
    y = Math.round(y)
    for (let j = 0; j < other.h; j++) {
      for (let i = 0; i < other.w; i++) {
        const c = other.data[j * other.w + (flip ? other.w - 1 - i : i)]
        if (c) this.set(x + i, y + j, haze ? mix(c, air, haze) : c)
      }
    }
  }

  // Darkens the pixels on the silhouette's edge, most on the side away from the light
  outline(color, top = 0.25, low = 0.8) {
    const src = this.data.slice()
    const at = (x, y) =>
      x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : src[y * this.w + x]
    this.each((x, y, c) => {
      if (!c) return undefined
      if (!at(x, y + 1) || !at(x + 1, y)) return mix(c, color, low)
      if (!at(x, y - 1) || !at(x - 1, y)) return mix(c, color, top)
      return undefined
    })
    return this
  }
}
