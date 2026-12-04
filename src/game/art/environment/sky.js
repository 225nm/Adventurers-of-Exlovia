import { bayer, clamp, fractal, noise, tone } from './canvas'

// Skies and far mountains for the backdrops

// The sky's colors from the top down to the horizon at `low`, blended by dithering
export const drawSky = (canvas, colors, low) =>
  canvas.each((x, y) => {
    if (y > low) return undefined
    const t = (y / low) * (colors.length - 1)
    return tone(colors, Math.floor(t + bayer(x, y)))
  })

// Stars, most of them high up, a few bright ones with a glint
export const drawStars = (canvas, count, low, color, r) => {
  for (let i = 0; i < count; i++) {
    const x = Math.floor(r() * canvas.w)
    const y = Math.floor(r() ** 1.5 * low)
    canvas.set(x, y, color)
    if (r() > 0.12) continue
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      canvas.set(x + dx, y + dy, color)
  }
}

// The sun or moon: { r: its radius, colors: rim and face }, the moon with a few grey seas
export const drawDisc = (canvas, cx, cy, radius, colors, seas) => {
  for (let y = -radius; y <= radius; y++)
    for (let x = -radius; x <= radius; x++) {
      const d = Math.hypot(x, y)
      if (d > radius + 0.3) continue
      const sea =
        seas && noise((x + 40) / (radius * 0.5), y / (radius * 0.5), 8)
      const rim = d > radius - 1.2 || sea > 0.66
      canvas.set(cx + x, cy + y, colors[rim ? 0 : 1])
    }
}

// A bank of cumulus clouds with a flat base: lit from the upper left, shaded underneath
export const drawCloud = (canvas, cx, base, w, h, colors, r) => {
  const puffs = []
  const count = Math.max(5, Math.round(w / h) * 4)
  for (let i = 0; i < count; i++) {
    const u = (i / (count - 1)) * 2 - 1
    const rise = (1 - u * u) * h
    const radius = h * (0.2 + (1 - Math.abs(u)) * 0.24 + r() * 0.1)
    puffs.push([cx + (u * w) / 2, base - rise * (0.2 + r() * 0.5), radius])
  }
  for (let y = Math.floor(base - h * 1.5); y <= base; y++) {
    for (let x = Math.floor(cx - w * 0.75); x < cx + w * 0.75; x++) {
      let best = 0
      let lit = 0
      puffs.forEach(([px, py, radius]) => {
        const u = (x - px) / radius
        const v = (y - py) / radius
        const z = 1 - u * u - v * v
        if (z <= 0 || z * radius < best) return
        best = z * radius
        lit = 0.55 - u * 0.3 - v * 0.55
      })
      if (!best) continue
      const under = clamp((y - base + h * 0.35) / (h * 0.35)) * 0.6
      canvas.set(x, y, tone(colors, (lit - under) * (colors.length - 0.4)))
    }
  }
}

// A mountain range standing on `base`. peaks: [x, height], the lower ones stand in front. A crooked
// ridge parts each one's sunlit side from its shaded side. snow: how far down from the top it reaches,
// as a share. sun: the side the light comes from, -1 left, 1 right
export const drawRange = (
  canvas,
  base,
  peaks,
  colors,
  seed,
  snow,
  sun = -1
) => {
  const top = colors.length - 1
  const order = peaks.slice().sort((a, b) => b[1] - a[1])
  order.forEach(([px, high], n) => {
    const reach = high * 1.5
    for (let x = Math.floor(px - reach); x < px + reach; x++) {
      const off = Math.abs(x - px)
      const rough = (fractal(x / 12, n, seed, 4) - 0.5) * Math.min(9, off * 0.6)
      const start = Math.round(base - high + off * 0.7 + rough)
      for (let y = Math.max(0, start); y < base; y++) {
        const down = y - (base - high)
        const ridge = px + (noise(y / 5, px, seed) - 0.42) * down * 0.55
        const lit = (x - ridge) * sun > 0
        // gullies run down and outward from the ridge
        const gully = noise(
          (x + (x > ridge ? -1 : 1) * y * 0.7) / 4,
          y / 13,
          seed
        )
        let s = (lit ? 2 : 0.6) + (gully > 0.6 ? -0.9 : 0)
        const melt = high * snow + (gully - 0.5) * 14
        if (snow && down < melt) s = lit ? top + 0.5 : top - 1
        canvas.set(x, y, tone(colors, clamp(s, 0, top)))
      }
    }
  })
}
