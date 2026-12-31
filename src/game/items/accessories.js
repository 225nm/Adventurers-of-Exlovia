// Accessories, worn beside a weapon and armor. crit is extra chance of critical hits in percent, wards
// are statuses the wearer is immune to, regen and mpRegen are restored every turn in battle. perks are
// the same as those of talents (see talents.js) and last while the accessory is worn

// ---- tier 1 ----
export const PowerRing = {
  name: 'Power Ring',
  description: 'Attack +3',
  slot: 'accessory',
  attack: 3,
  tier: 1,
}

export const FocusRing = {
  name: 'Focus Ring',
  description: 'Magic +3',
  slot: 'accessory',
  magic: 3,
  tier: 1,
}

export const SwiftBoots = {
  name: 'Swift Boots',
  description: 'Speed +4',
  slot: 'accessory',
  speed: 4,
  tier: 1,
}

export const FoxCharm = {
  name: 'Fox Charm',
  description: 'Speed +2, dodge 8% of attacks',
  slot: 'accessory',
  speed: 2,
  perks: { dodge: 0.08 },
  tier: 1,
}

export const MerchantSeal = {
  name: 'Merchant Seal',
  description: '30% more gold from battles',
  slot: 'accessory',
  perks: { gold: 0.3 },
  tier: 1,
}

// ---- tier 2 ----
export const LuckyCoin = {
  name: 'Lucky Coin',
  description: 'Critical hits +15%',
  slot: 'accessory',
  crit: 15,
  tier: 2,
}

export const PurityCharm = {
  name: 'Purity Charm',
  description: 'No poison, burn or chill',
  slot: 'accessory',
  wards: ['poison', 'burn', 'chill'],
  magicDefense: 2,
  tier: 2,
}

export const TrollBand = {
  name: 'Troll Band',
  description: 'Defense +2, heals 5 HP a turn',
  slot: 'accessory',
  defense: 2,
  regen: 5,
  tier: 2,
}

export const ManaStone = {
  name: 'Mana Stone',
  description: 'Magic +2, restores 3 MP a turn',
  slot: 'accessory',
  magic: 2,
  mpRegen: 3,
  tier: 2,
}

export const BloodGarnet = {
  name: 'Blood Garnet',
  description: 'ATK +1, heal 6% of damage dealt',
  slot: 'accessory',
  attack: 1,
  perks: { leech: 0.06 },
  tier: 2,
}

export const ThornBracer = {
  name: 'Thorn Bracer',
  description: 'DEF +2, 30% chance to strike back',
  slot: 'accessory',
  defense: 2,
  perks: { counter: 0.3 },
  tier: 2,
}

export const EmberHeart = {
  name: 'Ember Heart',
  description: 'Burst starts 35% full',
  slot: 'accessory',
  perks: { burstStart: 35, burstGain: 0.1 },
  tier: 2,
}

export const HunterTotem = {
  name: 'Hunter Totem',
  description: 'ATK +2, felling a foe heals 8%',
  slot: 'accessory',
  attack: 2,
  perks: { killHeal: 0.08 },
  tier: 2,
}

// ---- tier 3 ----
export const HeroMedal = {
  name: 'Hero Medal',
  description: 'Attack +6, Magic +6',
  slot: 'accessory',
  attack: 6,
  magic: 6,
  tier: 3,
}

export const HawkEye = {
  name: 'Hawk Eye',
  description: 'Critical hits +25%, Speed +3',
  slot: 'accessory',
  crit: 25,
  speed: 3,
  tier: 3,
}

export const SageHourglass = {
  name: 'Sage Hourglass',
  description: 'SPD +2, 10% chance to act again',
  slot: 'accessory',
  speed: 2,
  perks: { again: 0.1 },
  tier: 3,
}

export const WardingLily = {
  name: 'Warding Lily',
  description: 'M.Def +3, survive a deadly blow',
  slot: 'accessory',
  magicDefense: 3,
  perks: { lastStand: 1 },
  tier: 3,
}

// ---- only from bosses ----
export const ChiefsBelt = {
  name: "Chief's Belt",
  description: 'Attack +7, Defense +5',
  slot: 'accessory',
  attack: 7,
  defense: 5,
  tier: 9,
}

export const StormFeather = {
  name: 'Storm Feather',
  description: 'Speed +6, critical hits +15%',
  slot: 'accessory',
  speed: 6,
  crit: 15,
  tier: 9,
}

export const Heartwood = {
  name: 'Heartwood',
  description: 'DEF +5, M.Def +5, 12 HP a turn',
  slot: 'accessory',
  defense: 5,
  magicDefense: 5,
  regen: 12,
  tier: 9,
}

export const FallenCrown = {
  name: 'Fallen Crown',
  description: 'ATK +8, MAG +8, no Weaken',
  slot: 'accessory',
  attack: 8,
  magic: 8,
  wards: ['weaken'],
  tier: 9,
}

export const CrimsonEye = {
  name: 'Crimson Eye',
  description: 'Magic +10, 4 MP a turn',
  slot: 'accessory',
  magic: 10,
  mpRegen: 4,
  tier: 9,
}

export const DragonHeart = {
  name: 'Dragon Heart',
  description: 'ATK +9, MAG +9, 15 HP a turn',
  slot: 'accessory',
  attack: 9,
  magic: 9,
  regen: 15,
  tier: 9,
}
