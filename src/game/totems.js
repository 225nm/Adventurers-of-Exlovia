import { RAMPS } from './art/pixel/tones'

// The Shaman's totems (skills with totem: kind). A totem stands in front of the party and works on
// its own: it pulses once when it is planted and again at the start of every round, until its
// rounds run out. A Shaman keeps up to MAX of them, a new one replaces one of the same kind or else
// the oldest. Their strength is taken from the Shaman's magic when they are planted.
//   heal: HP for every hero, times the Shaman's magic       mana: part of every hero's max MP
//   power: a lightning strike at a random foe, like a spell  gives: a status for every hero
// gem is the ramp its gem and paint are drawn in (texture totem-<kind>), glow the color of its light
export const TOTEMS = {
  spring: {
    name: 'Spring Totem',
    gem: RAMPS.slime,
    glow: 0x7dff9a,
    heal: 0.55,
  },
  storm: {
    name: 'Storm Totem',
    gem: RAMPS.brass,
    glow: 0xfff070,
    power: 0.9,
    element: 'lightning',
  },
  mana: {
    name: 'Mana Totem',
    gem: RAMPS.azure,
    glow: 0x70b0ff,
    mana: 0.06,
  },
  stone: {
    name: 'Stone Totem',
    gem: RAMPS.cream,
    glow: 0xffd8a0,
    gives: 'stoneskin',
  },
}

// how many rounds a totem stands after the one it is planted in, and how many a Shaman can keep
export const TOTEM_ROUNDS = 3
export const MAX_TOTEMS = 2

// where totems stand (x and feet): on the open ground in front of the party, so no hero hides them
export const TOTEM_SPOTS = [
  [208, 116],
  [194, 134],
  [210, 152],
]
