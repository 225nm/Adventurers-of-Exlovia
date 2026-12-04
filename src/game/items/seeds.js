// Rare treats that raise a hero's stats for good. rare makes them turn up less often in chests

export const LifeSeed = {
  name: 'Life Seed',
  description: 'Max HP +12, for good',
  boost: { maxHp: 12 },
  use: 'world',
  rare: true,
  tier: 1,
}

export const SpiritSeed = {
  name: 'Spirit Seed',
  description: 'Max MP +8, for good',
  boost: { maxMp: 8 },
  use: 'world',
  rare: true,
  tier: 1,
}

export const PowerSeed = {
  name: 'Power Seed',
  description: 'Damage +2, for good',
  boost: { damage: 2 },
  use: 'world',
  rare: true,
  tier: 2,
}

export const WisdomSeed = {
  name: 'Wisdom Seed',
  description: 'Magic +2, for good',
  boost: { magic: 2 },
  use: 'world',
  rare: true,
  tier: 2,
}

export const SwiftSeed = {
  name: 'Swift Seed',
  description: 'Speed +1, for good',
  boost: { speed: 1 },
  use: 'world',
  rare: true,
  tier: 2,
}
