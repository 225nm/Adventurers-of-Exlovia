// Weapons with attack boost basic attacks and physical skills, magic boosts spells
// element adds a kind of attack (see combat.js), inflict gives basic attacks a chance of a status, perks
// work like talents' (see talents.js) while the weapon is held
// tier 1 from floor 1, tier 2 from floor 3, tier 3 from floor 6

// ---- tier 1 ----
export const IronSword = {
  name: 'Iron Sword',
  description: 'Attack +4',
  slot: 'weapon',
  attack: 4,
  tier: 1,
}

export const HuntingBow = {
  name: 'Hunting Bow',
  description: 'Attack +3',
  slot: 'weapon',
  attack: 3,
  tier: 1,
}

// light wraps for the Monk's fists
export const HandWraps = {
  name: 'Hand Wraps',
  description: 'Attack +3, speed +1',
  slot: 'weapon',
  attack: 3,
  speed: 1,
  tier: 1,
}

export const OakStaff = {
  name: 'Oak Staff',
  description: 'Magic +3',
  slot: 'weapon',
  magic: 3,
  tier: 1,
}

// ---- tier 2 ----
export const SteelSword = {
  name: 'Steel Sword',
  description: 'Attack +9',
  slot: 'weapon',
  attack: 9,
  tier: 2,
}

export const Longbow = {
  name: 'Longbow',
  description: 'Attack +7',
  slot: 'weapon',
  attack: 7,
  tier: 2,
}

export const CrystalStaff = {
  name: 'Crystal Staff',
  description: 'Magic +7',
  slot: 'weapon',
  magic: 7,
  tier: 2,
}

export const FlameSword = {
  name: 'Flame Sword',
  description: 'Attack +7, strikes with fire',
  slot: 'weapon',
  attack: 7,
  element: 'fire',
  tier: 2,
}

export const FrostBow = {
  name: 'Frost Bow',
  description: 'Attack +6, strikes with ice',
  slot: 'weapon',
  attack: 6,
  element: 'ice',
  tier: 2,
}

export const VenomFang = {
  name: 'Venom Fang',
  description: 'Attack +6, attacks may poison',
  slot: 'weapon',
  attack: 6,
  inflict: { status: 'poison', chance: 0.4 },
  tier: 2,
}

// ---- tier 3 ----
export const MythrilBlade = {
  name: 'Mythril Blade',
  description: 'Attack +16',
  slot: 'weapon',
  attack: 16,
  tier: 3,
}

export const ElvenBow = {
  name: 'Elven Bow',
  description: 'Attack +13, Speed +3',
  slot: 'weapon',
  attack: 13,
  speed: 3,
  tier: 3,
}

export const StormBlade = {
  name: 'Storm Blade',
  description: 'Attack +13, adds lightning',
  slot: 'weapon',
  attack: 13,
  element: 'lightning',
  tier: 3,
}

export const DawnBow = {
  name: 'Dawn Bow',
  description: 'Attack +12, strikes with light',
  slot: 'weapon',
  attack: 12,
  element: 'light',
  tier: 3,
}

export const ArchmageStaff = {
  name: 'Archmage Staff',
  description: 'Magic +13',
  slot: 'weapon',
  magic: 13,
  tier: 3,
}

// ---- with perks ----
export const ThirstingBlade = {
  name: 'Thirsting Blade',
  description: 'Attack +7, heal 8% of damage dealt',
  slot: 'weapon',
  attack: 7,
  perks: { leech: 0.08 },
  tier: 2,
}

export const EmberRod = {
  name: 'Ember Rod',
  description: 'Magic +6, attacks may burn',
  slot: 'weapon',
  magic: 6,
  perks: { scorch: 0.25 },
  tier: 2,
}

export const HeadsmanAxe = {
  name: 'Headsman Axe',
  description: 'Attack +14, +30% to foes below 1/3 HP',
  slot: 'weapon',
  attack: 14,
  perks: { execute: 0.3 },
  tier: 3,
}

export const WindrunnerBow = {
  name: 'Windrunner Bow',
  description: 'Attack +11, 8% chance to act again',
  slot: 'weapon',
  attack: 11,
  perks: { again: 0.08 },
  tier: 3,
}
