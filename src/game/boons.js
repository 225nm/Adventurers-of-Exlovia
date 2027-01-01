// Boons: powers for the whole party that shrines offer, three at a time. They last for the run.
// Everything but name, description, spirit and fixed is a perk, the same as those of talents (see
// talents.js)

// Every boon belongs to a spirit, and so do most shrines. Boons of two spirits open their pact
export const SPIRITS = {
  ember: { name: 'Ember', icon: 'fire', color: 0xff8a3a, font: '#ffb070' },
  frost: { name: 'Frost', icon: 'ice', color: 0x6ac8ff, font: '#a8e0ff' },
  storm: { name: 'Storm', icon: 'lightning', color: 0xffe066, font: '#fff08a' },
  grove: { name: 'Grove', icon: 'renew', color: 0x70e07a, font: '#a8f0a0' },
  shade: { name: 'Shade', icon: 'dark', color: 0xb070ff, font: '#d8b0ff' },
  stone: { name: 'Stone', icon: 'stoneskin', color: 0xe0b070, font: '#f0d0a0' },
}
// Boons come in three ranks that multiply their numbers, in the description as well. Those marked fixed
// have only the first: they have a price, or nothing to multiply
export const RANKS = [
  { name: 'Common', factor: 1, font: '#c8d4f0' },
  { name: 'Rare', factor: 1.5, font: '#7ac0ff' },
  { name: 'Epic', factor: 2, font: '#e0a0ff' },
]

export const boons = [
  {
    name: 'Ember Idol',
    spirit: 'ember',
    description: 'Everyone does 12% more damage',
    damage: 0.12,
  },
  {
    name: 'Stone Heart',
    spirit: 'stone',
    description: 'Everyone takes 12% less damage',
    taken: -0.12,
  },
  {
    name: "Hunter's Horn",
    spirit: 'storm',
    description: '20% more damage to foes above half HP',
    healthy: 0.2,
  },
  {
    name: 'Crow Feather',
    spirit: 'shade',
    description: '20% more damage to staggered or ailing foes',
    ailing: 0.2,
  },
  {
    name: 'Prism',
    spirit: 'frost',
    description: '20% more damage when hitting a weakness',
    weak: 0.2,
  },
  {
    name: 'Cracked Shield',
    spirit: 'stone',
    fixed: true,
    description: 'Hitting a weakness wears down guard by 1 more',
    weakGuard: 1,
  },
  {
    name: 'Blood Chalice',
    spirit: 'shade',
    description: 'Felling a foe restores 10% HP',
    killHeal: 0.1,
  },
  {
    name: 'Storm Drum',
    spirit: 'storm',
    description: 'Burst gauges fill 30% faster',
    burstGain: 0.3,
  },
  {
    name: 'Undying Ember',
    spirit: 'ember',
    description: 'Burst gauges stay 25% full after a Burst move',
    burstKeep: 25,
  },
  {
    name: 'Silver Thorn',
    spirit: 'stone',
    description: 'A 30% chance to strike back at foes up close',
    counter: 0.3,
  },
  {
    name: 'Moon Veil',
    spirit: 'frost',
    description: 'A 10% chance to dodge any attack',
    dodge: 0.1,
  },
  {
    name: 'Clover Crown',
    spirit: 'storm',
    description: 'Critical hits are 12% more likely',
    crit: 12,
  },
  {
    name: 'Broken Crown',
    spirit: 'shade',
    description: 'Critical hits do 50% more damage',
    critDamage: 0.5,
  },
  {
    name: 'Spring Water',
    spirit: 'grove',
    description: 'Everyone regains 4% of their HP each turn',
    hpTurn: 0.04,
  },
  {
    name: 'Star Shard',
    spirit: 'frost',
    description: 'Everyone regains 4% of their MP each turn',
    mpTurn: 0.04,
  },
  {
    name: 'Quill of Thrift',
    spirit: 'frost',
    description: 'Skills cost 15% less MP',
    cost: -0.15,
  },
  {
    name: 'Serpent Tooth',
    spirit: 'shade',
    description: 'Attacks have a 25% chance to poison',
    venom: 0.25,
  },
  {
    name: 'War Banner',
    spirit: 'ember',
    fixed: true,
    description: 'Everyone starts battles with Power',
    start: ['power'],
  },
  {
    name: 'Tower Banner',
    spirit: 'stone',
    fixed: true,
    description: 'Everyone starts battles with Protect',
    start: ['protect'],
  },
  {
    name: 'Second Chance',
    spirit: 'grove',
    fixed: true,
    description: 'Everyone survives one deadly blow a battle',
    lastStand: 1,
  },
  {
    name: 'Quick Wind',
    spirit: 'storm',
    description: 'A 12% chance to act twice in a row',
    again: 0.12,
  },
  {
    name: 'Frost Lily',
    spirit: 'frost',
    fixed: true,
    description: 'Every foe starts battles chilled',
    foeStart: ['chill'],
  },
  {
    name: 'Lucky Rabbit',
    spirit: 'grove',
    description: '40% more gold, critical hits 6% more likely',
    gold: 0.4,
    crit: 6,
  },
  {
    name: "Healer's Bell",
    spirit: 'grove',
    description: 'Healing 30% stronger, regain 3% HP a turn',
    heal: 0.3,
    hpTurn: 0.03,
  },
  {
    name: 'Bat Fang',
    spirit: 'shade',
    description: 'Heal 12% of the damage you deal',
    leech: 0.12,
  },
  {
    name: 'Spell Ink',
    spirit: 'storm',
    description: '30% more damage with skills that hit all foes',
    wide: 0.3,
  },
  {
    name: 'Lion Heart',
    spirit: 'ember',
    description: '35% more damage while below half HP',
    lowHp: 0.35,
  },
  {
    name: 'Twin Charm',
    spirit: 'grove',
    description: 'Items work 40% better, 25% chance to keep them',
    itemPower: 0.4,
    keepItem: 0.25,
  },
  {
    name: "Reaper's Mark",
    spirit: 'shade',
    description: '25% more damage to foes below a third of HP',
    execute: 0.25,
  },
  {
    name: 'Kindling',
    spirit: 'ember',
    description: 'Attacks have a 20% chance to burn',
    scorch: 0.2,
  },
  {
    name: "Winter's Bite",
    spirit: 'frost',
    description: '30% more damage to chilled foes',
    frostbite: 0.3,
  },
  {
    name: 'Battle Rhythm',
    spirit: 'ember',
    description: 'Each attack that lands adds 2% damage, up to 10%',
    momentum: 0.02,
  },
  {
    name: 'Comet Shard',
    spirit: 'storm',
    description: 'Burst gauges start battles at least 50% full',
    burstStart: 50,
  },
  // boons with a price
  {
    name: 'Glass Blade',
    spirit: 'ember',
    fixed: true,
    description: '25% more damage, but take 15% more',
    damage: 0.25,
    taken: 0.15,
  },
  {
    name: 'Iron Vow',
    spirit: 'stone',
    fixed: true,
    description: 'Take 20% less damage, but do 10% less',
    taken: -0.2,
    damage: -0.1,
  },
  {
    name: "Miser's Oath",
    spirit: 'stone',
    fixed: true,
    description: '80% more gold, but skills cost 15% more MP',
    gold: 0.8,
    cost: 0.15,
  },
  {
    name: 'Red Covenant',
    spirit: 'shade',
    fixed: true,
    description: 'Heal 15% of damage dealt, but healing is 30% weaker',
    leech: 0.15,
    heal: -0.3,
  },
  {
    name: 'Thorned Crown',
    spirit: 'grove',
    fixed: true,
    description: '40% chance to strike back, but take 5% more damage',
    counter: 0.4,
    taken: 0.05,
  },
]

// Pacts: boons of two spirits together, offered once the party has a boon from each. Their perks are
// their own, and all but overflow are handled in scenes/battle.js (anvil in units.js)
export const pacts = [
  {
    name: 'Thermal Shock',
    spirits: ['ember', 'frost'],
    description: 'Fire and frost meeting on a foe take 15% HP',
    shock: 0.15,
  },
  {
    name: 'Wildfire',
    spirits: ['ember', 'storm'],
    description: 'Burst moves set every foe ablaze',
    burstBurn: 1,
  },
  {
    name: 'Warm Hearth',
    spirits: ['ember', 'grove'],
    description: 'Half the healing beyond full HP becomes a shield',
    overflow: 0.5,
  },
  {
    name: 'Funeral Pyre',
    spirits: ['ember', 'shade'],
    description: 'A felled foe burns the rest for 15% of its HP',
    pyre: 0.15,
  },
  {
    name: 'Forge Heart',
    spirits: ['ember', 'stone'],
    description: 'Staggered foes take 40% more damage',
    anvil: 0.4,
  },
  {
    name: 'Thundersnow',
    spirits: ['frost', 'storm'],
    description: 'Each round lightning strikes and chills a foe',
    thundersnow: 0.7,
  },
  {
    name: 'Meltwater',
    spirits: ['frost', 'grove'],
    description: 'Defending cures ailments and restores 10% HP',
    defendCure: 0.1,
  },
  {
    name: 'Frozen Fear',
    spirits: ['frost', 'shade'],
    description: 'Chilled foes lose 25% of their turns, bosses 10%',
    dread: 0.25,
  },
  {
    name: 'Rime Armor',
    spirits: ['frost', 'stone'],
    description: 'Hitting a defending hero chills and weakens foes',
    rime: 1,
  },
  {
    name: 'Summer Storm',
    spirits: ['storm', 'grove'],
    description: 'Burst moves heal everyone for 15% HP',
    burstHeal: 0.15,
  },
  {
    name: 'Chain Lightning',
    spirits: ['storm', 'shade'],
    description: 'Staggering a foe sends lightning at the rest',
    chain: 0.9,
  },
  {
    name: 'Lightning Rod',
    spirits: ['storm', 'stone'],
    description: 'Defending fills the Burst gauge by 20%',
    defendBurst: 20,
  },
  {
    name: 'Circle of Life',
    spirits: ['grove', 'shade'],
    description: 'Each felled foe restores 6% HP and MP to all',
    harvest: 0.06,
  },
  {
    name: 'Mossy Wall',
    spirits: ['grove', 'stone'],
    description: 'Everyone starts battles with a 20% HP shield',
    shieldStart: 0.2,
  },
  {
    name: 'Barbed Mail',
    spirits: ['shade', 'stone'],
    description: 'Foes take back 30% of the damage they do',
    reflect: 0.3,
  },
]

const named = (name) =>
  boons.find((boon) => boon.name === name) ||
  pacts.find((pact) => pact.name === name)
const ABOUT = ['name', 'description', 'spirit', 'spirits', 'fixed']

// The boon or pact with this name, its numbers as strong as its rank
export const boonNamed = (name, rank = 0) => {
  const boon = named(name)
  const factor = (RANKS[rank] || RANKS[0]).factor
  if (!boon || boon.fixed || boon.spirits || factor === 1) return boon
  const scaled = Object.entries(boon).map(([key, value]) =>
    ABOUT.includes(key) || typeof value !== 'number'
      ? [key, value]
      : [key, value * factor]
  )
  return {
    ...Object.fromEntries(scaled),
    description: boon.description.replace(
      /(\d+)%/g,
      (_, number) => `${Math.round(number * factor)}%`
    ),
  }
}
