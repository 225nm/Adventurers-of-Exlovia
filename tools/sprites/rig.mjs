// The skeleton the hero models are built on. x is the hero's left, y up, z the way they face.
// A pose is a few numbers (see poses.mjs), and solve() turns it into the joints the shaders read
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k)
const sub = (a, b) => a.map((v, i) => v - b[i])
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
const len = (a) => Math.hypot(...a)
const norm = (a) => a.map((v) => v / (len(a) || 1))
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

// the middle joint of a limb reaching from a to b, bent toward pole. A target out of reach is
// pulled in, so bones keep their length
const bend = (a, b, l1, l2, pole) => {
  const dir = norm(sub(b, a))
  const d = Math.min(len(sub(b, a)), (l1 + l2) * 0.995)
  const end = add(a, dir, d)
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const out = norm(
    sub(
      pole,
      dir.map((v) => v * dot(pole, dir))
    )
  )
  const mid = add(
    add(a, dir, along),
    out,
    Math.sqrt(Math.max(0, l1 * l1 - along * along))
  )
  return [mid, end]
}

export const solve = (p) => {
  const pelvis = p.pelvis
  // the torso leans forward and turns, everything above it follows
  const yaw = p.turn || 0
  const lean = p.lean || 0
  const flat = [Math.sin(yaw), 0, Math.cos(yaw)]
  const up = norm(add([0, Math.cos(lean), 0], flat, Math.sin(lean)))
  const side = norm(cross(up, flat))
  const front = cross(side, up)
  const at = (o, [x, y, z]) => add(add(add(o, side, x), up, y), front, z)
  const turned = ([x, y, z]) => at([0, 0, 0], [x, y, z])
  const w = p.shoulders || 0.235
  const chest = at(pelvis, [0, 0.315, 0.02])
  const neck = at(chest, [0, 0.195, 0.01])
  const head = add(at(neck, [0, 0.1, 0.02]), [0, 0.095, 0.02])
  const shR = at(chest, [-w, 0.12, 0])
  const shL = at(chest, [w, 0.12, 0])
  const [elR, haR] = bend(
    shR,
    at(chest, p.handR),
    0.28,
    0.26,
    turned(p.elbowR || [-0.8, -0.5, -0.6])
  )
  const [elL, haL] = bend(
    shL,
    at(chest, p.handL),
    0.28,
    0.26,
    turned(p.elbowL || [0.8, -0.5, -0.6])
  )
  const hipR = add(pelvis, [-0.1, -0.04, 0])
  const hipL = add(pelvis, [0.1, -0.04, 0])
  const [knR, anR] = bend(hipR, p.footR, 0.43, 0.46, [-0.25, 0, 1])
  const [knL, anL] = bend(hipL, p.footL, 0.43, 0.46, [0.25, 0, 1])
  const look = yaw + (p.look || 0)
  return [
    pelvis,
    chest,
    neck,
    head,
    shR,
    elR,
    haR,
    shL,
    elL,
    haL,
    hipR,
    knR,
    anR,
    hipL,
    knL,
    anL,
    norm(turned(p.weapon || [0, 1, 0])),
    norm(turned(p.shield || [0, 0, 1])),
    [Math.sin(look), -(p.nod || 0), Math.cos(look)],
    norm(p.flat || [-0.72, 0, 0.7]),
    front,
    [p.sway || 0, p.blow || 0, p.draw || 0],
    up,
    [p.toeR || 0, p.toeL || 0, p.glow || 0],
  ]
}
