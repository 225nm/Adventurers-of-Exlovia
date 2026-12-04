import { PixelCanvas, clamp, seeded, hash, tone } from './canvas'

// Trees and bushes. A crown is a pile of leafy clumps, drawn from the back to the front. Every clump
// is built up from hand placed leaf sprays, dark ones at its foot and sunlit ones on its upper left

// Leaf sprays (see PixelCanvas.stamp)
const LEAVES = [
  ['.66..', '6555.', '55554', '.544.'],
  ['..66.', '.6555', '65554', '.4454'],
  ['.6.6.', '65556', '.5554', '..44.'],
  ['66..', '5556', '4554', '.44.'],
  ['.66', '555', '544'],
]

// One clump of leaves: an ellipse of sprays, its light falling from the upper left
export const clump = (canvas, cx, cy, rx, ry, colors, r, light = 0) => {
  const top = colors.length - 1
  // the shade between and under the leaves
  for (let y = Math.floor(-ry); y <= ry; y++) {
    for (let x = Math.floor(-rx); x <= rx; x++) {
      const d = (x / rx) ** 2 + (y / ry) ** 2
      if (d > 0.92) continue
      canvas.set(cx + x, cy + y, tone(colors, y > ry * 0.45 ? 0 : 1 + light))
    }
  }
  const sprays = []
  const count = Math.round(rx * ry * 0.5)
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2
    const d = Math.sqrt(r())
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    // how much this part of the clump faces the sun
    const lit = 0.5 - x * 0.28 - y * 0.52
    sprays.push([x, y, lit + (r() - 0.5) * 0.22])
  }
  sprays.sort((a, b) => a[2] - b[2])
  sprays.forEach(([x, y, lit]) => {
    const rows = LEAVES[Math.floor(r() * LEAVES.length)]
    canvas.stamp(
      cx + x * rx * 0.9 - rows[0].length / 2,
      cy + y * ry * 0.9 - rows.length / 2,
      rows,
      colors,
      clamp(Math.round(lit * top + light), 0, top - 1),
      r() < 0.5
    )
  })
}

// A trunk from the ground up to topY, widening into roots, its bark lit on the left
const trunk = (canvas, x, topY, width, colors, r) => {
  const base = canvas.h - 1
  for (let y = topY; y <= base; y++) {
    const foot = clamp((y - base + 4) / 4)
    const half = width / 2 + foot * foot * width * 0.4
    for (let i = Math.round(-half); i < half; i++) {
      const t = (i + half) / (half * 2)
      let shade = (1 - t) * (colors.length - 1.2)
      // furrows in the bark
      if (hash(i, Math.floor((y + i * 3) / 5), 5) < 0.28) shade -= 1.1
      canvas.set(x + i, y, tone(colors, shade))
    }
  }
  // the crown's shade on the trunk
  for (let y = topY; y < topY + 4; y++)
    for (let i = -width; i < width; i++)
      if (canvas.get(x + i, y) && r() < 0.9) canvas.set(x + i, y, colors[0])
}

// A broadleaf tree with a full round crown. colors = { leaves, bark, fruit }
export const broadleaf = (seed, colors, { w = 46, h = 60, dense = 1 } = {}) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  const cx = Math.round(w / 2)
  const crownH = h * 0.72
  const thick = Math.max(2, Math.round(w * 0.13))
  trunk(canvas, cx, Math.round(crownH * 0.7), thick, colors.bark, r)
  // clumps around the crown, the upper ones behind
  const clumps = [
    [0, 0.26, 0.3, 0.24, 1],
    [-0.2, 0.36, 0.27, 0.22, 0.6],
    [0.21, 0.38, 0.26, 0.22, 0],
    [-0.27, 0.6, 0.22, 0.2, 0.3],
    [0.28, 0.62, 0.21, 0.19, -0.6],
    [-0.02, 0.55, 0.3, 0.25, 0.4],
    [-0.13, 0.78, 0.2, 0.16, 0],
    [0.14, 0.79, 0.19, 0.15, -0.5],
  ]
  clumps.forEach(([x, y, rx, ry, light]) => {
    clump(
      canvas,
      Math.round(cx + (x + (r() - 0.5) * 0.06) * w),
      Math.round((y + (r() - 0.5) * 0.05) * crownH),
      rx * w * dense,
      ry * crownH * dense,
      colors.leaves,
      r,
      light
    )
  })
  if (colors.fruit) {
    for (let i = 0; i < 7; i++) {
      const x = Math.round(cx + (r() - 0.5) * w * 0.7)
      const y = Math.round((0.3 + r() * 0.5) * crownH)
      if (!canvas.get(x, y) || !canvas.get(x + 1, y + 1)) continue
      canvas.stamp(x, y, ['65', '54'], colors.fruit, 1)
    }
  }
  return canvas.outline(colors.leaves[0], 0.15, 0.7)
}

// A conifer: tiers of drooping boughs, each with a ragged, sunlit upper edge and a dark underside.
// With snow the tips of the boughs are white. colors = { leaves, bark, snow }
export const conifer = (seed, colors, { w = 34, h = 66 } = {}) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  const cx = Math.round(w / 2)
  const foot = h - Math.round(h * 0.12)
  const thick = Math.max(2, Math.round(w * 0.14))
  trunk(canvas, cx, Math.round(foot * 0.86), thick, colors.bark, r)
  const tiers = 7
  // the lowest tier first, each one above overlaps it
  for (let t = tiers - 1; t >= 0; t--) {
    const top = Math.round((t / tiers) * foot * 0.86)
    const low = top + Math.round(h * 0.2)
    const wide = (w / 2 - 1) * (0.2 + 0.8 * ((t + 0.6) / tiers)) + r() * 1.5
    for (let x = -Math.ceil(wide); x <= wide; x++) {
      const u = Math.abs(x) / wide
      // needles hang in little points along the bough's edge
      const tooth = [0, 2, 3, 1][(x + 40 + t * 3) % 4] * (0.5 + r() * 0.5)
      const from = top + u * (low - top) * 0.72
      const to = low - u * u * 3 - 2 + tooth
      for (let y = Math.round(from); y <= to; y++) {
        const depth = (y - from) / Math.max(1, to - from)
        const side = x < 0 ? 0.9 : -0.5 - u * 0.6
        let shade = 3.7 - depth * 3.1 + side
        // strands of needles running down and outward
        shade +=
          hash(x + Math.round(depth * 2) * (x < 0 ? 1 : -1), t, seed) - 0.5
        canvas.set(cx + x, y, tone(colors.leaves, shade))
        if (colors.snow && depth < 0.42 && hash(x, t, 9) < 0.85)
          canvas.set(cx + x, y, tone(colors.snow, 2.4 - depth * 2 + side))
      }
    }
  }
  return canvas.outline(colors.leaves[0], 0.1, 0.75)
}

// A bare, crooked tree. colors = { bark, leaves }, leaves are a few last ones left on the twigs
export const bareTree = (seed, colors, { w = 44, h = 56 } = {}) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  const tips = []
  const limb = (x, y, angle, length, width) => {
    // limbs curve back up toward the light
    const bend = (-Math.PI / 2 - angle) * 0.025
    for (let i = 0; i < length; i++) {
      x += Math.cos(angle)
      y += Math.sin(angle)
      angle += bend + (r() - 0.5) * 0.16
      const wide = Math.max(1, Math.round(width * (1 - (i / length) * 0.4)))
      for (let k = 0; k < wide; k++) {
        const lit = wide === 1 ? 1.6 : (1 - k / (wide - 1)) * 3
        canvas.set(x + k - wide / 2, y, tone(colors.bark, lit))
      }
    }
    if (length < 5) {
      tips.push([x, y])
      return
    }
    const fork = 0.45 + r() * 0.35
    limb(x, y, angle - fork, length * (0.6 + r() * 0.16), width * 0.62)
    limb(x, y, angle + fork, length * (0.6 + r() * 0.16), width * 0.62)
  }
  const cx = Math.round(w / 2)
  for (let x = -5; x <= 4; x++)
    for (let y = 0; y < 3 - Math.abs(x + 0.5) * 0.5; y++)
      canvas.set(cx + x, h - 1 - y, tone(colors.bark, x < 0 ? 2 : 0))
  limb(cx, h - 1, -Math.PI / 2 + (r() - 0.5) * 0.2, h * 0.34, 7)
  if (colors.leaves) {
    tips.forEach(([x, y]) => {
      if (r() < 0.7)
        canvas.stamp(x - 2, y - 1, ['.65.', '6554', '.44.'], colors.leaves, 2)
    })
  }
  return canvas.outline(colors.bark[0], 0, 0.6)
}

// A low bush, with berries or blossoms if colors.fruit is given
export const bush = (seed, colors, { w = 26, h = 18 } = {}) => {
  const r = seeded(seed)
  const canvas = new PixelCanvas(w, h)
  const base = h - 6
  clump(canvas, w * 0.5, base - 4, w * 0.28, 6, colors.leaves, r, 1)
  clump(canvas, w * 0.28, base - 1, w * 0.22, 5, colors.leaves, r, 0)
  clump(canvas, w * 0.72, base - 1, w * 0.21, 5, colors.leaves, r, -1)
  clump(canvas, w * 0.5, base + 1, w * 0.24, 4, colors.leaves, r, 0)
  if (colors.fruit) {
    for (let i = 0; i < 6; i++) {
      const x = Math.round(w * (0.2 + r() * 0.55))
      const y = Math.round(3 + r() * (h - 9))
      if (canvas.get(x, y) && canvas.get(x + 1, y + 1))
        canvas.stamp(x, y, ['65', '54'], colors.fruit, 1)
    }
  }
  return canvas.outline(colors.leaves[0], 0.1, 0.75)
}
