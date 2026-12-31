// Armor with defense reduces physical damage, magicDefense reduces magic damage
// resist halves damage from those kinds of attack (see combat.js)
// tier 1 from floor 1, tier 2 from floor 3, tier 3 from floor 6

// ---- tier 1 ----
export const LeatherArmor = {
  name: 'Leather Armor',
  description: 'Defense +1, Speed +1',
  slot: 'armor',
  defense: 1,
  speed: 1,
  tier: 1,
}

export const ChainMail = {
  name: 'Chain Mail',
  description: 'Defense +3',
  slot: 'armor',
  defense: 3,
  tier: 1,
}

export const MageRobe = {
  name: 'Mage Robe',
  description: 'Magic Defense +3',
  slot: 'armor',
  magicDefense: 3,
  tier: 1,
}

// ---- tier 2 ----
export const IronPlate = {
  name: 'Iron Plate',
  description: 'Defense +6',
  slot: 'armor',
  defense: 6,
  tier: 2,
}

export const SilkRobe = {
  name: 'Silk Robe',
  description: 'M.Def +6, Defense +1',
  slot: 'armor',
  magicDefense: 6,
  defense: 1,
  tier: 2,
}

export const FlameCloak = {
  name: 'Flame Cloak',
  description: 'DEF +3, M.Def +3, halves fire',
  slot: 'armor',
  defense: 3,
  magicDefense: 3,
  resist: ['fire'],
  tier: 2,
}

export const FrostCloak = {
  name: 'Frost Cloak',
  description: 'DEF +3, M.Def +3, halves ice',
  slot: 'armor',
  defense: 3,
  magicDefense: 3,
  resist: ['ice'],
  tier: 2,
}

// ---- tier 3 ----
export const MythrilMail = {
  name: 'Mythril Mail',
  description: 'Defense +10, M.Def +2',
  slot: 'armor',
  defense: 10,
  magicDefense: 2,
  tier: 3,
}

export const DragonScale = {
  name: 'Dragon Scale',
  description: 'DEF +7, M.Def +6, halves fire',
  slot: 'armor',
  defense: 7,
  magicDefense: 6,
  resist: ['fire'],
  tier: 3,
}

export const SageRobe = {
  name: 'Sage Robe',
  description: 'M.Def +10, Magic +3',
  slot: 'armor',
  magicDefense: 10,
  magic: 3,
  tier: 3,
}

// ---- with perks, which work like talents' (see talents.js) while worn ----
export const Thornmail = {
  name: 'Thornmail',
  description: 'DEF +5, 35% chance to strike back',
  slot: 'armor',
  defense: 5,
  perks: { counter: 0.35 },
  tier: 2,
}

export const StargazerRobe = {
  name: 'Stargazer Robe',
  description: 'M.Def +8, regain 4% MP a turn',
  slot: 'armor',
  magicDefense: 8,
  perks: { mpTurn: 0.04 },
  tier: 3,
}
