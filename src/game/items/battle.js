// Items thrown at foes or used for a boost in battle. fixed is their damage before magic defense when a
// level 1 hero throws them, and their element counts for weaknesses like a spell's

export const FireBomb = {
  name: 'Fire Bomb',
  description: 'Burns every foe',
  type: 'magic',
  element: 'fire',
  fixed: 60,
  target: 'all',
  inflict: { status: 'burn', chance: 0.4 },
  use: 'battle',
  tier: 1,
}

export const FrostBomb = {
  name: 'Frost Bomb',
  description: 'Freezes every foe',
  type: 'magic',
  element: 'ice',
  fixed: 60,
  target: 'all',
  inflict: { status: 'chill', chance: 0.4 },
  use: 'battle',
  tier: 1,
}

export const StormJar = {
  name: 'Storm Jar',
  description: 'Lightning strikes every foe',
  type: 'magic',
  element: 'lightning',
  fixed: 130,
  target: 'all',
  inflict: { status: 'stun', chance: 0.25 },
  use: 'battle',
  tier: 2,
}

export const HolyWater = {
  name: 'Holy Water',
  description: 'Light burns every foe',
  type: 'magic',
  element: 'light',
  fixed: 280,
  target: 'all',
  use: 'battle',
  tier: 3,
}

export const WarDrum = {
  name: 'War Drum',
  description: 'The party hits harder',
  gives: ['power'],
  target: 'party',
  use: 'battle',
  tier: 2,
}

export const StoneTonic = {
  name: 'Stone Tonic',
  description: 'The party takes less damage',
  gives: ['protect'],
  target: 'party',
  use: 'battle',
  tier: 2,
}

export const PoisonDart = {
  name: 'Poison Dart',
  description: 'Poisons one foe',
  type: 'physical',
  fixed: 70,
  target: 'foe',
  inflict: { status: 'poison', chance: 0.9 },
  use: 'battle',
  tier: 1,
}

export const HasteDraught = {
  name: 'Haste Draught',
  description: 'The party speeds up',
  gives: ['haste'],
  target: 'party',
  use: 'battle',
  tier: 2,
}

export const BurstTonic = {
  name: 'Burst Tonic',
  description: "Fills half an ally's Burst gauge",
  burstFill: 50,
  use: 'battle',
  tier: 2,
}
