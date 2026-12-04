// Pixel art painted in tones, the way the heroes are drawn. Every pixel holds a color ramp and a
// tone on it (0 dark to 1 light), so forms can be rounded, folded and shadowed before the tones
// become the ramp's few colors. Light comes from the upper left
const LIGHT = [-0.55, -0.83]

// color ramps, dark to light
export const RAMPS = {
  redHair: '2c0f12 551a17 82291b ad4020 d1612c ea8d48 f8c07c',
  brownHair: '20120e 402416 64391e 8a532a ae7440 cc9860 e6c08c',
  blondHair: '38200f 6a4118 9c6a24 c99638 e6bd58 f6dc8c fff4c8',
  skin: '5c2a2c 93483e c4735c e39c7c f3bf9c fbd9bb ffeeda',
  steel: '1b1f33 343c56 55617e 7c8ba8 a8b6cc d3dde9 fbfdff',
  blue: '10132f 1c2450 2a3a78 3b55a0 5478c2 7ea2dc b4cdf0',
  red: '2d0a16 560f1f 851a28 b32a30 d44a42 ec7a64 f8ae94',
  green: '0c1e18 16382a 20553a 31774a 4f9a5c 7dbd78 b4dc9c',
  purple: '1b0e30 331a54 4d2a7c 6a41a2 8b62c2 b18cdc d8bef0',
  white: '33344e 5c5f80 8a8eac b4b8ce d6d9e6 eef0f6 ffffff',
  grey: '14161e 262a36 3c4250 565e6c 757e8a 989fa8 c0c6ca',
  brown: '1a1114 33211f 51352b 74503c 987052 bc9672 dcc09c',
  leather: '1c1210 3c2418 613c22 8a5a32 b07c48 d0a268 ecca94',
  wood: '241210 4a2616 74401e 9c5e2c c48440 e2aa60 f6d498',
  brass: '34200f 62401a 946524 c79036 e8bc56 f9e08a fff8d0',
  crystal: '0c2a50 145088 1f82bc 40b2e0 7cd8f4 b8f0fc f4ffff',
}
Object.keys(RAMPS).forEach((name) => {
  RAMPS[name] = RAMPS[name].split(' ').map((color) => `#${color}`)
})

// points are written as text: 'x,y x,y'
const points = (text) =>
  text.split(' ').map((point) => point.split(',').map(Number))

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v))

// a smooth line through points
const curve = (pts, steps = 8) => {
  const line = []
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i]
    const b = pts[i]
    const c = pts[i + 1]
    const d = pts[i + 2] || c
    for (let k = 0; k < steps; k++) {
      const t = k / steps
      line.push(
        [0, 1].map(
          (n) =>
            0.5 *
            (2 * b[n] +
              (c[n] - a[n]) * t +
              (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
              (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)
        )
      )
    }
  }
  line.push(pts[pts.length - 1])
  return line
}

const inside = (pts, x, y) => {
  let odd = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]
    const [xj, yj] = pts[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      odd = !odd
    }
  }
  return odd
}

// The nearest point on a line: its distance d, how far along the line it is (t), and how much the
// side facing away from it is lit, times d
const nearest = (line, x, y) => {
  let best = { d: Infinity }
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i]
    const dx = line[i + 1][0] - ax
    const dy = line[i + 1][1] - ay
    const along = clamp(
      ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-6)
    )
    const px = x - ax - dx * along
    const py = y - ay - dy * along
    const d = Math.hypot(px, py)
    if (d < best.d) {
      const lit = px * LIGHT[0] + py * LIGHT[1]
      best = { d, t: (i + along) / (line.length - 1), lit }
    }
  }
  return best
}

export class TonePainting {
  // dy moves everything down, for figures that need room above (a hat)
  constructor(w, h, dy = 0) {
    this.w = w
    this.h = h
    this.dy = dy
    this.px = new Array(w * h).fill(null)
  }

  // Lays a part over what is there, shadowing it along the part's edge. tone(x, y) gives the part's
  // tone, or null outside it. The part lies within reach of the line
  lay(ramp, shadow, line, reach, tone) {
    const { w, h } = this
    const xs = line.map(([x]) => x)
    const ys = line.map(([, y]) => y)
    const [left, right] = [Math.min(...xs) - reach, Math.max(...xs) + reach]
    const [top, bottom] = [Math.min(...ys) - reach, Math.max(...ys) + reach]
    const part = this.px.map((_, i) => {
      const x = (i % w) + 0.5
      const y = Math.floor(i / w) + 0.5 - this.dy
      if (x < left || x > right || y < top || y > bottom) return null
      return tone(x, y)
    })
    const covers = (x, y) =>
      x >= 0 && y >= 0 && x < w && y < h && part[y * w + x] !== null
    this.px.forEach((under, i) => {
      if (!under || part[i] !== null) return
      const x = i % w
      const y = Math.floor(i / w)
      if (covers(x, y - 1) || covers(x - 1, y)) under.t -= shadow * 1.5
      else if (covers(x + 1, y) || covers(x, y + 1)) under.t -= shadow * 0.8
      else if (covers(x, y - 2) || covers(x - 1, y - 1)) {
        under.t -= shadow * 0.6
      }
    })
    part.forEach((t, i) => {
      if (t !== null) this.px[i] = { ramp, t }
    })
  }

  // A rounded shape. light is its tone, round how far its edges curve away and amt by how much.
  // folds are [tone change, width, points]. smooth: false keeps its corners
  form(ramp, text, options = {}) {
    const { light = 0.6, round = 3, amt = 0.3, smooth = true } = options
    const pts = points(text)
    const shape = smooth ? curve([...pts, pts[0]], 6) : pts
    const edge = [...shape, shape[0]]
    const folds = (options.folds || []).map(([change, width, line]) => ({
      change,
      width,
      line: curve(points(line)),
    }))
    this.lay(ramp, 0.22, shape, 0, (x, y) => {
      if (!inside(shape, x, y)) return null
      const e = nearest(edge, x, y)
      let t = light - (amt * clamp(1 - e.d / round) * e.lit) / (e.d || 1)
      folds.forEach(({ change, width, line }) => {
        const f = nearest(line, x, y)
        const reach = Math.sin(Math.PI * (f.t * 0.8 + 0.2)) * width
        if (f.d < reach) t += change * (1 - (f.d / reach) ** 2)
      })
      return t
    })
  }

  // A round limb through its joints, with a radius at each. bands are [place along it, width, tone
  // change]
  limb(ramp, joints, radii, { light = 0.52, amt = 0.38, bands = [] } = {}) {
    const line = curve(points(joints))
    this.lay(ramp, 0.22, line, Math.max(...radii), (x, y) => {
      const q = nearest(line, x, y)
      const s = q.t * (radii.length - 1)
      const i = Math.min(Math.floor(s), radii.length - 2)
      const r = radii[i] + (radii[i + 1] - radii[i]) * (s - i)
      if (q.d > r) return null
      return bands.reduce(
        (t, [at, width, change]) =>
          Math.abs(q.t - at) < width ? t + change : t,
        light + (amt * q.lit) / r
      )
    })
  }

  // A lock of hair from its root to its tip, with a shine across it
  lock(ramp, text, width, { light = 0.5, shine = 0.35, at = 0.35, shadow }) {
    const line = curve(points(text))
    this.lay(ramp, shadow, line, width, (x, y) => {
      const q = nearest(line, x, y)
      const r = width * Math.min(1, (1 - q.t) * 1.7 + 0.2)
      if (q.d > r) return null
      const gloss = Math.max(0, 1 - Math.abs(q.t - at) / 0.22)
      return (
        light +
        (0.2 * q.lit) / r +
        shine * gloss * (1 - (q.d / r) * 0.6) -
        0.22 * q.t
      )
    })
  }

  // lightens or darkens what is already there, along a line
  tone(change, width, text) {
    const line = curve(points(text))
    this.px.forEach((p, i) => {
      if (!p) return
      const y = Math.floor(i / this.w) + 0.5 - this.dy
      const q = nearest(line, (i % this.w) + 0.5, y)
      if (q.d < width) p.t += change * (1 - (q.d / width) ** 2 * 0.7)
    })
  }

  // single pixels of trim, which the outline leaves bright
  dot(ramp, t, text) {
    points(text).forEach(([x, y]) => {
      this.px[(y + this.dy) * this.w + x] = { ramp, t, trim: true }
    })
  }

  line(ramp, t, text) {
    const pts = points(text)
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y] = pts[i]
      const dx = pts[i + 1][0] - x
      const dy = pts[i + 1][1] - y
      const n = Math.max(Math.abs(dx), Math.abs(dy), 1)
      for (let k = 0; k <= n; k++) {
        this.dot(
          ramp,
          t,
          `${Math.round(x + (dx * k) / n)},${Math.round(y + (dy * k) / n)}`
        )
      }
    }
  }

  // single pixels of an exact color
  color(color, text) {
    this.dot([color], 0, text)
  }

  // Finishes the sprite: the outline is each material's own deep shade, softer where the light
  // falls. It is cropped to its height, and centerX (the middle of the feet) becomes its middle, so
  // it stands in place when flipped
  sprite(centerX) {
    const { w, h, px } = this
    const gone = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !px[y * w + x]
    const pixels = []
    px.forEach((p, i) => {
      if (!p) return
      const x = i % w
      const y = Math.floor(i / w)
      const shaded = gone(x + 1, y) || gone(x, y + 1)
      const lit = gone(x - 1, y) || gone(x, y - 1)
      let t = p.t
      if (p.trim) t = shaded ? Math.max(0.36, t - 0.15) : t
      else if (shaded) t = Math.min(t - 0.35, 0.12)
      else if (lit) t = Math.min(t - 0.25, 0.3)
      const last = p.ramp.length - 1
      pixels.push([x, y, p.ramp[clamp(Math.floor(t * (last + 1)), 0, last)]])
    })
    const top = Math.min(...pixels.map(([, y]) => y))
    const bottom = Math.max(...pixels.map(([, y]) => y))
    const reach = Math.max(
      ...pixels.map(([x]) => Math.max(centerX - x, x + 1 - centerX))
    )
    return {
      w: reach * 2,
      h: bottom - top + 1,
      draw(ctx, size = 1) {
        pixels.forEach(([x, y, color]) => {
          ctx.fillStyle = color
          ctx.fillRect(
            (x - centerX + reach) * size,
            (y - top) * size,
            size,
            size
          )
        })
      },
    }
  }
}
