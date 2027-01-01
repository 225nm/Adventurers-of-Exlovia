import { clamp } from './tones'

// Landscapes in pixel art: wide pictures painted pixel by pixel in the color ramps and light of the
// heroes and buildings (see tones.js). Written straight into an image, since they are large

// A fixed random number from 0 to 1 for a place, in whole numbers only: a landscape asks for millions,
// far more than a building (see hash in building.js)
export const hash = (a, b = 0, c = 0) => {
  let n =
    Math.imul(a | 0, 374761393) ^
    Math.imul(b | 0, 668265263) ^
    Math.imul(c | 0, 1274126177)
  n = Math.imul(n ^ (n >>> 13), 1103515245)
  n = Math.imul(n ^ (n >>> 15), 1597334677)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
// soft noise between them
export const noise = (x, y) => {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const dx = x - i
  const dy = y - j
  const u = dx * dx * (3 - 2 * dx)
  const v = dy * dy * (3 - 2 * dy)
  const a = hash(i, j)
  const c = hash(i, j + 1)
  const top = a + (hash(i + 1, j) - a) * u
  return top + (c + (hash(i + 1, j + 1) - c) * u - top) * v
}

const channels = (color) =>
  [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
const pack = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
// colors as the numbers an image holds, mixed with the color of the air for things far away
export const airy = (colors, air = '#ffffff', much = 0) => {
  const haze = channels(air)
  return colors.map((color) =>
    pack(channels(color).map((c, i) => Math.round(c + (haze[i] - c) * much)))
  )
}
// the order pixels of a dithered edge turn in
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export class Landscape {
  constructor(w, h) {
    this.w = w
    this.h = h
    this.image = new Uint32Array(w * h)
  }

  // One pixel of a ramp (see airy). dither softens the step between two of its colors
  put(x, y, colors, t, dither = 0) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    const grain = BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47
    const at = Math.floor(t * colors.length + grain * dither)
    this.image[y * this.w + x] = colors[clamp(at, 0, colors.length - 1)]
  }

  // Fills rows y1 to y2: paint(x, y) gives [colors, tone, dither] or null to leave what is there
  rows(y1, y2, paint) {
    for (let y = Math.max(0, y1); y < Math.min(this.h, y2); y++) {
      for (let x = 0; x < this.w; x++) {
        const p = paint(x, y)
        if (p) this.put(x, y, ...p)
      }
    }
  }

  // Darkens what is there by mixing it with a color: much(x, y) from 0 to 1
  shade([x1, y1, x2, y2], color, much) {
    const [r, g, b] = channels(color)
    for (let y = Math.max(0, y1); y < Math.min(this.h, y2); y++) {
      for (let x = Math.max(0, x1); x < Math.min(this.w, x2); x++) {
        // in steps, so shadows have pixel edges too
        const grain = BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47
        const k = Math.round(much(x, y) * 6 + grain * 0.7) / 6
        if (k <= 0) continue
        const i = y * this.w + x
        const c = this.image[i]
        this.image[i] = pack([
          Math.round((c & 255) * (1 - k) + r * k),
          Math.round(((c >> 8) & 255) * (1 - k) + g * k),
          Math.round(((c >> 16) & 255) * (1 - k) + b * k),
        ])
      }
    }
  }

  // Round puffs [x, y, r] grown together into one shape, for clouds and the crowns of trees. leafy
  // breaks up its light and its edge into leaves of that size
  puffs(puffs, colors, options = {}) {
    const { light = 0.52, amt = 0.42, leafy = 0, floor = Infinity } = options
    // whole: how much the light follows the shape as a whole. soft: rows its foot fades over
    const { rough = 0.3, dither = 0.5, whole = 0, soft = 0 } = options
    const x1 = Math.floor(Math.min(...puffs.map(([x, , r]) => x - r))) - 2
    const x2 = Math.ceil(Math.max(...puffs.map(([x, , r]) => x + r))) + 2
    const y1 = Math.floor(Math.min(...puffs.map(([, y, r]) => y - r))) - 2
    const y2 = Math.min(
      floor,
      Math.ceil(Math.max(...puffs.map(([, y, r]) => y + r))) + 2
    )
    const tall = y2 - y1
    const grain = leafy || 5
    for (let y = y1; y < y2; y++) {
      for (let x = x1; x < x2; x++) {
        const leaf =
          noise(x / grain, y / grain) * 0.6 +
          noise(x / grain / 2.1 + 9, y / grain / 2.1) * 0.4 -
          0.5
        let near = -1
        let lit = 0
        for (let i = 0; i < puffs.length; i++) {
          const [px, py, r] = puffs[i]
          const reach = r * (1 + leaf * rough)
          const dx = x - px
          const dy = y - py
          const d = dx * dx + dy * dy
          if (d >= reach * reach) continue
          const z = Math.sqrt(reach * reach - d) + (i % 5) * 0.2
          if (z > near) {
            near = z
            lit = (dx * -0.5 + dy * -0.76 + z * 0.3) / reach
          }
        }
        if (near < 0) continue
        let t = light + lit * amt + leaf * (leafy ? 0.5 : 0.16)
        // the whole crown is darker below
        t -= ((y - y1) / tall - 0.45) * 0.24
        if (whole) {
          const across = (x - x1) / (x2 - x1) - 0.5
          t += whole * (0.28 - (y - y1) / tall) * 0.7 - across * whole * 0.2
        }
        if (
          soft &&
          y2 - y < soft * (0.3 + noise(x / 9, 4)) * (0.5 + hash(x, y))
        ) {
          continue
        }
        this.put(x, y, colors, clamp(t, 0, 0.99), dither)
      }
    }
  }

  // Darkens the edge of what stands on an empty picture toward a color, less where the light falls
  outline(color) {
    const { w, h, image } = this
    const was = image.slice()
    const deep = channels(color)
    const gone = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !was[y * w + x]
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = was[y * w + x]
        if (!c) continue
        const shaded = gone(x + 1, y) || gone(x, y + 1)
        if (!shaded && !gone(x - 1, y) && !gone(x, y - 1)) continue
        const k = shaded ? 0.7 : 0.45
        image[y * w + x] = pack(
          deep.map((d, i) =>
            Math.round(((c >> (i * 8)) & 255) * (1 - k) + d * k)
          )
        )
      }
    }
  }

  // stands a finished sprite with the middle of its feet at x, y
  stand(sprite, x, y, colorOf = (color) => color) {
    const known = {}
    const ctx = {
      fillStyle: '',
      fillRect: (px, py) => {
        const at = [Math.round(x - sprite.w / 2) + px, y - sprite.h + py]
        const color = this.fillColor(ctx.fillStyle, known, colorOf)
        if (at[0] < 0 || at[1] < 0 || at[0] >= this.w || at[1] >= this.h) return
        this.image[at[1] * this.w + at[0]] = color
      },
    }
    sprite.draw(ctx, 1)
  }
  fillColor(color, known, colorOf) {
    if (known[color] === undefined) known[color] = airy([colorOf(color)])[0]
    return known[color]
  }

  sprite() {
    const { w, h, image } = this
    return {
      w,
      h,
      draw(ctx, size = 1) {
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const pixels = new ImageData(new Uint8ClampedArray(image.buffer), w, h)
        canvas.getContext('2d').putImageData(pixels, 0, 0)
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(canvas, 0, 0, w * size, h * size)
      },
    }
  }
}

// a row of stones or planks laid in perspective: which one a place lies in, and where within it
export const laid = (x, row, wide) => {
  const shifted = x + (row % 2) * wide * 0.5 + hash(row, 3) * wide + wide * 400
  const n = Math.floor(shifted / wide)
  return [n, shifted - n * wide]
}
