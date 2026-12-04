import { PixelCanvas, clamp, hash, mix, noise, seeded, tone } from './canvas'

// Rock and masonry. Stones are the cells around scattered points, each one a block with its own face:
// lit along its upper left edge, dark in the cracks between blocks

// The stone at x, y for blocks of about size w x h: { id: a random number per block, edge: distance to
// the nearest crack in pixels, dx, dy: where in the block this is }
export const block = (x, y, w, h, seed = 0) => {
  const gx = Math.floor(x / w)
  const gy = Math.floor(y / h)
  let best = [1e9, 0, 0, 0]
  let second = 1e9
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const cx = gx + i
      const cy = gy + j
      const px = (cx + 0.2 + hash(cx, cy, seed) * 0.6) * w
      const py = (cy + 0.2 + hash(cx, cy, seed + 1) * 0.6) * h
      // square-ish cells: cracks run mostly up, down and sideways
      const ax = Math.abs(x - px) / w
      const ay = Math.abs(y - py) / h
      const d = Math.max(ax, ay) * 0.7 + Math.hypot(ax, ay) * 0.3
      if (d < best[0]) {
        second = best[0]
        best = [d, hash(cx, cy, seed + 2), x - px, y - py]
      } else if (d < second) second = d
    }
  }
  return {
    id: best[1],
    edge: (second - best[0]) * Math.min(w, h),
    dx: best[2] / w,
    dy: best[3] / h,
  }
}

// The tone (an index into a ramp of 6) of a rock face at x, y
export const rockTone = (x, y, seed = 0, w = 9, h = 11) => {
  const wobble = (noise(x / 5, y / 5, seed + 7) - 0.5) * 4
  const b = block(x + wobble, y + wobble, w, h, seed)
  if (b.edge < 0.9) return 0
  let shade = 2.5 + (b.id - 0.5) * 1.3
  // each block's face turns from the light at its upper left to shade at its lower right
  shade -= (b.dx + b.dy * 1.2) * 1.9
  if (b.edge < 2.1) shade += b.dx + b.dy < -0.1 ? 1 : -0.7
  return clamp(shade, 0.6, 5)
}

// A boulder, with moss on top if colors.moss is given. colors = { rock, moss }
export const boulder = (seed, colors, { w = 24, h = 18 } = {}) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  // a few facets: planes turned different ways, the one facing a pixel most gives its tone
  const facets = [
    [-0.75, -0.45, 4.4],
    [-0.1, -0.95, 5],
    [0.55, -0.6, 3.1],
    [-0.5, 0.35, 2.6],
    [0.2, 0.15, 2.1],
    [0.9, 0.2, 1.1],
  ].map(([x, y, t]) => [x + (r() - 0.5) * 0.3, y + (r() - 0.5) * 0.3, t])
  canvas.each((x, y) => {
    const u = ((x + 0.5) / w) * 2 - 1
    const v = ((y + 0.5) / h) * 2 - 1
    // flat at the foot, round and a little lumpy above
    const lump = (noise(u * 2.2 + 5, v * 2.2, seed) - 0.5) * 0.35
    if (
      v > 0.94 ||
      Math.abs(u) ** 2.4 + Math.abs(v * 0.95) ** 2.2 + lump > 0.95
    )
      return undefined
    let best = -9
    let shade = 0
    let second = -9
    facets.forEach(([fx, fy, t]) => {
      const d = -((u - fx) ** 2 + (v - fy) ** 2)
      if (d > best) {
        second = best
        best = d
        shade = t
      } else if (d > second) second = d
    })
    if (best - second < 0.07) shade += v < 0 ? 0.7 : -0.8
    if (hash(x, y, seed) < 0.06) shade -= 1
    const moss = v + (noise(u * 3, 1, seed + 3) - 0.5) * 0.8
    if (colors.moss && moss < -0.45)
      return tone(
        colors.moss,
        3.4 - u * 1.2 - (moss + 1) * 1.6 + hash(x, y) * 0.8
      )
    return tone(colors.rock, shade)
  })
  return canvas.outline(colors.rock[0], 0, 0.75)
}

// A broken pillar of an old temple, with ivy climbing it. colors = { stone, leaves }
export const pillar = (
  seed,
  colors,
  { w = 22, h = 60, broken = true } = {}
) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  const half = Math.round(w * 0.3)
  const cx = Math.floor(w / 2)
  const base = h - 7
  for (let x = -half; x <= half; x++) {
    const u = x / half
    const top = broken
      ? 4 + Math.round(noise(x * 0.35 + 3, 0, seed) * 9 + (x > 0 ? 4 : 0))
      : 6
    for (let y = top; y < base; y++) {
      // round shaft with flutes cut into it, made of drums
      let shade = 4.6 - (u + 0.55) ** 2 * 2.3
      if ((x + half) % 3 === 2) shade -= 1.3
      if ((y - base) % 14 === 0) shade -= 1.6
      if ((y - base) % 14 === 1) shade += 0.6
      if (hash(x, y, seed) < 0.05) shade -= 1
      if (broken && y < top + 2) shade = 4.8
      canvas.set(cx + x, y, tone(colors.stone, shade))
    }
  }
  // the capital, and the stepped foot
  const slab = (y, reach, height) => {
    for (let x = -reach; x <= reach; x++)
      for (let k = 0; k < height; k++)
        canvas.set(
          cx + x,
          y + k,
          tone(colors.stone, (k === 0 ? 5 : 3.6 - k * 0.5) - (x / reach) * 1.2)
        )
  }
  if (!broken) {
    slab(0, half + 4, 3)
    slab(3, half + 2, 3)
  }
  slab(base - 1, half + 2, 3)
  slab(base + 2, half + 4, 5)
  if (colors.leaves) {
    for (let i = 0; i < 24; i++) {
      const t = r() ** 1.5
      const x = cx - half + t * half * 1.2 + (r() - 0.5) * 5
      const y = h - 5 - t * h * 0.75
      const c = clamp(Math.round(1 + r() * 2.5), 0, 4)
      canvas.stamp(x, y, ['.65', '554', '.4.'], colors.leaves, c, r() < 0.5)
    }
  }
  return canvas.outline(mix(colors.stone[0], 0xff000000, 0.3), 0, 0.7)
}
