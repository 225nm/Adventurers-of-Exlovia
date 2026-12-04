import { solve } from './rig.mjs'

// Every pose of the heroes. Hands are placed from the chest, feet from the ground under the hero;
// see rig.mjs for what the numbers do
const TAU = Math.PI * 2
const CAMERA = [-0.72, 0, 0.7]

const ready = {
  warrior: {
    pelvis: [0, 0.965, 0],
    footR: [-0.27, 0.09, -0.22],
    footL: [0.22, 0.09, 0.2],
    handR: [-0.5, -0.145, 0.15],
    handL: [0.24, -0.175, 0.3],
    weapon: [-0.4, 0.88, -0.3],
    shield: [-0.05, 0.02, 0.95],
    look: -0.1,
  },
  mage: {
    shoulders: 0.175,
    pelvis: [0, 0.955, 0],
    footR: [-0.12, 0.09, -0.08],
    footL: [0.12, 0.09, 0.08],
    handR: [-0.38, -0.12, 0.06],
    handL: [0.17, -0.1, 0.34],
    elbowR: [-0.35, -1, -0.5],
    elbowL: [0.5, -1, -0.2],
    weapon: [-0.1, 1, 0],
    look: -0.1,
  },
  ranger: {
    shoulders: 0.205,
    pelvis: [0, 0.96, 0],
    footR: [-0.2, 0.09, -0.2],
    footL: [0.17, 0.09, 0.2],
    turn: -0.25,
    handR: [-0.36, -0.24, 0.1],
    handL: [0.28, -0.1, 0.36],
    elbowR: [-0.6, -1, -0.4],
    elbowL: [0.6, -1, -0.2],
    weapon: [0.1, 0.96, 0.2],
    shield: [0.35, -0.2, 0.9],
    look: 0.15,
  },
}

// the ranger shoots standing side on, so their chest faces the viewer
const aiming = {
  turn: -1.15,
  look: 1.1,
  pelvis: [0, 0.94, 0],
  footR: [-0.16, 0.09, -0.3],
  footL: [0.1, 0.09, 0.3],
  handL: [0.68, 0.13, 0.1],
  elbowL: [0, -1, -0.2],
  elbowR: [-1, 0.15, -0.3],
  weapon: [0.06, 1, 0.1],
  shield: [1, 0, 0.05],
}

// what changes from standing ready
const actions = {
  warrior: {
    windup: {
      turn: -0.55,
      look: 0.45,
      pelvis: [0, 0.93, -0.06],
      handR: [-0.3, 0.26, -0.04],
      elbowR: [-1, 0.2, -0.3],
      weapon: [-0.45, 0.5, -0.7],
      blow: -0.04,
    },
    strike: {
      turn: 0.4,
      look: -0.4,
      lean: 0.24,
      pelvis: [0, 0.86, 0.06],
      footR: [-0.2, 0.11, -0.46],
      footL: [0.18, 0.09, 0.4],
      toeR: 0.3,
      handR: [-0.1, -0.02, 0.5],
      handL: [0.42, -0.15, 0.1],
      weapon: [-0.1, 0.02, 1],
      shield: [0.7, 0, 0.5],
      blow: 0.16,
    },
    follow: {
      turn: 0.65,
      look: -0.6,
      lean: 0.3,
      pelvis: [0, 0.84, 0.07],
      footR: [-0.2, 0.11, -0.46],
      footL: [0.18, 0.09, 0.4],
      toeR: 0.3,
      handR: [0.02, -0.32, 0.42],
      handL: [0.42, -0.12, 0],
      weapon: [-0.15, -0.6, 0.75],
      shield: [0.8, 0, 0.4],
      blow: 0.1,
    },
    hit: {
      lean: -0.22,
      turn: -0.2,
      nod: -0.2,
      pelvis: [0, 0.93, -0.1],
      handL: [0.12, -0.02, 0.34],
      handR: [-0.46, -0.25, -0.05],
      weapon: [-0.3, 0.9, -0.3],
      blow: -0.1,
    },
  },
  mage: {
    windup: {
      turn: -0.4,
      look: 0.35,
      handR: [-0.3, 0.12, -0.02],
      weapon: [-0.15, 0.85, -0.5],
    },
    strike: {
      turn: 0.35,
      look: -0.35,
      lean: 0.18,
      pelvis: [0, 0.94, 0.08],
      footL: [0.12, 0.09, 0.14],
      handR: [-0.1, 0, 0.44],
      weapon: [-0.1, 0.45, 0.9],
      blow: 0.06,
    },
    follow: {
      turn: 0.4,
      look: -0.35,
      lean: 0.2,
      pelvis: [0, 0.94, 0.08],
      footL: [0.12, 0.09, 0.14],
      handR: [-0.06, -0.12, 0.42],
      weapon: [-0.1, 0.15, 1],
      blow: 0.04,
    },
    gather: {
      handR: [-0.4, 0.04, 0.06],
      handL: [0.1, 0.02, 0.36],
      weapon: [-0.1, 1, 0.02],
      nod: 0.1,
      glow: 1,
      blow: 0.05,
    },
    release: {
      turn: 0.12,
      look: -0.15,
      lean: 0.08,
      pelvis: [0, 0.95, 0.04],
      handR: [-0.46, 0.16, 0.08],
      handL: [0.14, 0.14, 0.5],
      weapon: [-0.1, 1, 0.08],
      glow: 1,
      blow: 0.12,
    },
    hit: {
      lean: -0.18,
      nod: -0.15,
      pelvis: [0, 0.945, -0.05],
      handL: [0.06, 0.06, 0.28],
      handR: [-0.34, -0.1, 0],
      weapon: [-0.25, 0.95, -0.15],
      blow: -0.06,
    },
  },
  ranger: {
    windup: { ...aiming, handR: [0.02, 0.15, 0.2], draw: 1 },
    strike: { ...aiming, handR: [-0.26, 0.16, 0.12], blow: 0.06 },
    follow: { ...aiming, handR: [-0.3, 0.05, 0.16], blow: 0.03 },
    hit: {
      lean: -0.2,
      nod: -0.15,
      pelvis: [0, 0.93, -0.08],
      handR: [-0.1, 0, 0.3],
      handL: [0.34, -0.15, 0.2],
      blow: -0.08,
    },
  },
}

// carrying their things on the map
const walking = {
  warrior: {
    handR: [-0.34, -0.36, 0.06],
    handL: [0.34, -0.22, 0.14],
    weapon: [-0.12, -0.62, 0.7],
    shield: [0.85, 0, 0.5],
    elbowL: [1, -0.4, -0.6],
  },
  mage: {
    handR: [-0.36, -0.12, -0.06],
    handL: [0.24, -0.34, 0.06],
    weapon: [-0.05, 1, 0.06],
  },
  ranger: {
    handR: [-0.27, -0.36, 0.04],
    handL: [0.3, -0.32, 0.1],
    weapon: [0.15, 0.55, 0.85],
    shield: [0.2, -0.85, 0.5],
  },
}

// breathing in battle, with the wind in their clothes. t runs from 0 to 1 and loops
const idle = (hero, t) => {
  const p = ready[hero]
  const b = Math.sin(t * TAU)
  const raise = ([x, y, z], k) => [x, y + k * b, z]
  return {
    ...p,
    pelvis: raise([p.pelvis[0], p.pelvis[1] - 0.008, p.pelvis[2]], 0.008),
    handR: raise(p.handR, 0.012),
    handL: raise(p.handL, 0.01),
    sway: t * TAU,
    blow: 0.02 * b,
  }
}

export const battlePose = (hero, name) => {
  if (name.startsWith('idle')) return solve(idle(hero, +name.slice(4) / 6))
  const own = actions[hero]
  // heroes without spells never show the casting frames
  return solve({ ...ready[hero], ...(own[name] || own.windup) })
}

// step null is standing still
export const mapPose = (hero, step, steps) => {
  const p = { ...ready[hero], ...walking[hero], turn: 0, look: 0 }
  const moving = step !== null
  const t = moving ? (step / steps) * TAU : 0
  const reach = moving ? (hero === 'mage' ? 0.17 : 0.27) : 0
  const foot = (side, phase) => [
    side * 0.1,
    0.09 + (moving ? Math.max(0, -Math.sin(phase)) * 0.13 : 0),
    Math.cos(phase) * reach,
  ]
  const swing = moving ? Math.cos(t) * 0.1 : 0
  const move = ([x, y, z], k) => [x, y, z + k]
  return solve({
    ...p,
    pelvis: [
      0,
      (moving ? 0.945 : 0.965) - Math.cos(t * 2) * (moving ? 0.016 : 0),
      0,
    ],
    footR: foot(-1, t),
    footL: foot(1, t + Math.PI),
    toeR: moving ? Math.max(0, -Math.cos(t)) * 0.35 : 0,
    toeL: moving ? Math.max(0, Math.cos(t)) * 0.35 : 0,
    handR: move(p.handR, -swing * (hero === 'mage' ? 0.3 : 1)),
    handL: move(p.handL, swing),
    turn: moving ? -Math.cos(t) * 0.1 : 0,
    lean: moving ? 0.05 : 0,
    flat: CAMERA,
    sway: t,
    blow: moving ? 0.1 : 0,
  })
}
