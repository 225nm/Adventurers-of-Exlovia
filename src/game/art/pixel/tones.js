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
  basalt: '120e14 231b24 382c34 50424a 6e5c60 927e7a baa598',
  leather: '1c1210 3c2418 613c22 8a5a32 b07c48 d0a268 ecca94',
  wood: '241210 4a2616 74401e 9c5e2c c48440 e2aa60 f6d498',
  brass: '34200f 62401a 946524 c79036 e8bc56 f9e08a fff8d0',
  slime: '083038 0c5048 14785a 2aa468 5ccc7c a0ec9c e4fed0',
  fire: '6e1208 a82a0c d8501a f4822a fcb444 fee07c fffbe0',
  ice: '123a78 1e5ca8 3486d2 5cb2ee 94d6fa c8effe ffffff',
  violet: '180a24 2c1440 452262 633488 8650b0 b07cd4 dcb4f4',
  shadow: '0c0814 181024 271a3a 3a2854 523a72 725494 9c80bc',
  goblin: '16281c 28482a 41702f 659a3a 8fc04c b9dc70 e2f4a8',
  ogre: '2c1410 4e2519 783c26 a05a38 c47e52 e0a678 f4ceA6',
  scarlet: '30080c 5c1210 922414 c4431c e4702c f6a24c fcd48c',
  azure: '0a1438 14265e 1e4090 2e62bc 4e8cdc 86b8f2 c8e4fe',
  cream: '3c2a1c 6a4c30 987650 c09e70 deC294 f0dcb4 fcf2da',
  crystal: '0c2a50 145088 1f82bc 40b2e0 7cd8f4 b8f0fc f4ffff',
  plum: '240c2c 441640 6e2458 9e3a6c c8608a e898a8 fcd4d0',
  hood: '12101e 221e38 383256 544c78 786e9c a69cc0 d8d0e4',
}
Object.keys(RAMPS).forEach((name) => {
  RAMPS[name] = RAMPS[name].split(' ').map((color) => `#${color}`)
})

// points are written as text: 'x,y x,y'
const points = (text) =>
  text.split(' ').map((point) => point.split(',').map(Number))

export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v))

// a smooth line through points
export const curve = (pts, steps = 8) => {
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

export const inside = (pts, x, y) => {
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
  let best = Infinity
  let t = 0
  let lit = 0
  // plain numbers only, this runs for every pixel of every part
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i]
    const b = line[i + 1]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    let along =
      ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1e-6)
    along = along < 0 ? 0 : along > 1 ? 1 : along
    const px = x - a[0] - dx * along
    const py = y - a[1] - dy * along
    const d = px * px + py * py
    if (d < best) {
      best = d
      t = i + along
      lit = px * LIGHT[0] + py * LIGHT[1]
    }
  }
  return { d: Math.sqrt(best), t: t / (line.length - 1), lit }
}

// A leg through one walk cycle, from the heel meeting the ground in front to the same again: the angles
// of thigh, shin and foot in degrees, forward (or toes up) positive
const STRIDE = [
  [31, 16, 14],
  [24, 5, 0],
  [7, -3, 0],
  [-9, -14, 0],
  [-25, -36, -22],
  [-12, -62, -48],
  [14, -46, -26],
  [33, 0, 5],
]
// how far down the soles of the figures are drawn
const SOLE = 71
// standing at ease on the map, the near leg and the far one
const AT_EASE = { near: [-5, -10, 0], far: [9, 1, 0] }

const strideAt = (phase) => {
  const at = (((phase % 1) + 1) % 1) * STRIDE.length
  const i = Math.floor(at)
  const next = STRIDE[(i + 1) % STRIDE.length]
  return STRIDE[i].map((angle, n) => angle + (next[n] - angle) * (at - i))
}

export class TonePainting {
  // dy moves everything down, for figures that need room above (a hat). step is the pose: none for the
  // one the figure is drawn in (battle), 'stand' at ease, or 0 to 1 through a walk cycle
  constructor(w, h, dy = 0, step = null) {
    this.w = w
    // room for legs that stretch further than in the battle stance
    this.h = h + 8
    this.dy = dy
    this.step = step
    // moves the points of the parts being drawn, see leg and sway
    this.warp = null
    // how low the feet reach, when they are drawn with leg
    this.soles = null
    this.px = new Array(this.w * this.h).fill(null)
    // glowing creatures have no dark outline
    this.glowing = false
  }

  points(text) {
    const pts = points(text)
    return this.warp ? pts.map(this.warp) : pts
  }

  // Draws a leg in the pose's place. joints are its hip, knee and ankle as they are drawn, and
  // everything from the height foot down turns with the foot. Only the points move, so the pixels are
  // as crisp as in the battle stance
  leg(side, joints, draw, { foot = 63, long = 0.92 } = {}) {
    if (this.step === null) return draw()
    const [hip, knee, ankle] = points(joints)
    const [thigh, shin, toes] = (
      this.step === 'stand'
        ? AT_EASE[side]
        : strideAt(this.step + (side === 'near' ? 0 : 0.5))
    ).map((angle) => (angle * Math.PI) / 180)
    const reach = (from, to, angle) => {
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]) * long
      return [Math.sin(angle) * length, Math.cos(angle) * length]
    }
    const [kx, ky] = reach(hip, knee, thigh)
    const newKnee = [hip[0] + kx, hip[1] + ky]
    const [ax, ay] = reach(knee, ankle, shin)
    const newAnkle = [newKnee[0] + ax, newKnee[1] + ay]
    // turns a point with its bone
    const turn = ([x, y], from, to, angle) => {
      const dx = x - from[0]
      const dy = y - from[1]
      return [
        to[0] + dx * Math.cos(angle) + dy * Math.sin(angle),
        to[1] - dx * Math.sin(angle) + dy * Math.cos(angle),
      ]
    }
    const lean = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1])
    const sole = (x) => turn([ankle[0] + x, SOLE], ankle, newAnkle, toes)[1]
    this.soles = Math.max(this.soles || 0, sole(-3), sole(8))
    const upper = thigh - lean(hip, knee)
    const lower = shin - lean(knee, ankle)
    this.warp = (point) => {
      if (point[1] >= foot) return turn(point, ankle, newAnkle, toes)
      const a = turn(point, knee, newKnee, upper)
      const b = turn(point, knee, newKnee, lower)
      // the knee bends softly
      const t = clamp((point[1] - knee[1]) / 5 + 0.5)
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    }
    draw()
    this.warp = null
  }

  // Draws cloth or hair that swings as the figure walks: the further a point is from where it hangs
  // (from), the more and the later it moves. by is how many pixels its far end swings, across and down
  sway(from, by, draw) {
    if (this.step === null || this.step === 'stand') return draw()
    const [[x0, y0]] = points(from)
    const [[across, down]] = points(by)
    this.warp = ([x, y]) => {
      const away = Math.hypot(x - x0, y - y0) / 30
      // twice in a cycle, once for every step
      const wave = Math.sin((this.step * 2 - away * 0.35) * Math.PI * 2)
      return [x + wave * across * away, y + wave * down * away]
    }
    draw()
    this.warp = null
  }

  // Lays a part over what is there, shadowing it along the part's edge. tone(x, y) gives the part's
  // tone, or null outside it. The part lies within reach of the line
  lay(ramp, shadow, line, reach, tone) {
    const { w, h, px, dy } = this
    const xs = line.map(([x]) => x)
    const ys = line.map(([, y]) => y + dy)
    const part = new Map()
    // runs over the pixels around the part, with some margin for its shadow
    const around = (visit) => {
      const right = Math.min(w - 1, Math.ceil(Math.max(...xs) + reach) + 2)
      const bottom = Math.min(h - 1, Math.ceil(Math.max(...ys) + reach) + 2)
      const left = Math.max(0, Math.floor(Math.min(...xs) - reach) - 2)
      const top = Math.max(0, Math.floor(Math.min(...ys) - reach) - 2)
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) visit(x, y, y * w + x)
      }
    }
    around((x, y, i) => {
      const t = tone(x + 0.5, y + 0.5 - dy)
      if (t !== null) part.set(i, t)
    })
    const covers = (x, y) => x >= 0 && x < w && part.has(y * w + x)
    around((x, y, i) => {
      const under = px[i]
      if (!under || part.has(i)) return
      if (covers(x, y - 1) || covers(x - 1, y)) under.t -= shadow * 1.5
      else if (covers(x + 1, y) || covers(x, y + 1)) under.t -= shadow * 0.8
      else if (covers(x, y - 2) || covers(x - 1, y - 1)) {
        under.t -= shadow * 0.6
      }
    })
    part.forEach((t, i) => {
      px[i] = { ramp, t }
    })
  }

  // A rounded shape. light is its tone, round how far its edges curve away and amt by how much.
  // folds are [tone change, width, points]. smooth: false keeps its corners
  form(ramp, text, options = {}) {
    const { light = 0.6, round = 3, amt = 0.3, smooth = true } = options
    const { shadow = 0.22 } = options
    const pts = this.points(text)
    const shape = smooth ? curve([...pts, pts[0]], 6) : pts
    const edge = [...shape, shape[0]]
    const folds = (options.folds || []).map(([change, width, line]) => ({
      change,
      width,
      line: curve(this.points(line)),
    }))
    this.lay(ramp, shadow, shape, 0, (x, y) => {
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
    const line = curve(this.points(joints))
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
    const line = curve(this.points(text))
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
    const line = curve(this.points(text))
    this.px.forEach((p, i) => {
      if (!p) return
      const y = Math.floor(i / this.w) + 0.5 - this.dy
      const q = nearest(line, (i % this.w) + 0.5, y)
      if (q.d < width) p.t += change * (1 - (q.d / width) ** 2 * 0.7)
    })
  }

  put(ramp, t, x, y) {
    const i = (Math.round(y) + this.dy) * this.w + Math.round(x)
    this.px[i] = { ramp, t, trim: true }
  }

  // single pixels of trim, which the outline leaves bright
  dot(ramp, t, text) {
    this.points(text).forEach(([x, y]) => this.put(ramp, t, x, y))
  }

  line(ramp, t, text) {
    const pts = this.points(text)
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y] = pts[i]
      const dx = pts[i + 1][0] - x
      const dy = pts[i + 1][1] - y
      const n = Math.max(Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))), 1)
      for (let k = 0; k <= n; k++) {
        this.put(ramp, t, x + (dx * k) / n, y + (dy * k) / n)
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
      else if (this.glowing) t = shaded || lit ? Math.min(t, 0.4) : t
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
      // from the top of the head to the ground under the feet
      stands: this.soles
        ? Math.round(this.soles) + this.dy - top + 1
        : bottom - top + 1,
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
