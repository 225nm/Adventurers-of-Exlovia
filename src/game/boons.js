// Boons: powers for the whole party that shrines offer, three at a time. They last for the run.
// Everything but name and description is a perk, the same as those of talents (see talents.js)
export const boons = [
  {
    name: 'Ember Idol',
    description: 'Everyone does 12% more damage',
    damage: 0.12,
  },
  {
    name: 'Stone Heart',
    description: 'Everyone takes 12% less damage',
    taken: -0.12,
  },
  {
    name: "Hunter's Horn",
    description: '20% more damage to foes above half HP',
    healthy: 0.2,
  },
  {
    name: 'Crow Feather',
    description: '20% more damage to staggered or ailing foes',
    ailing: 0.2,
  },
  {
    name: 'Prism',
    description: '20% more damage when hitting a weakness',
    weak: 0.2,
  },
  {
    name: 'Cracked Shield',
    description: 'Hitting a weakness wears down guard by 1 more',
    weakGuard: 1,
  },
  {
    name: 'Blood Chalice',
    description: 'Felling a foe restores 10% HP',
    killHeal: 0.1,
  },
  {
    name: 'Storm Drum',
    description: 'Burst gauges fill 30% faster',
    burstGain: 0.3,
  },
  {
    name: 'Undying Ember',
    description: 'Burst gauges stay 25% full after a Burst move',
    burstKeep: 25,
  },
  {
    name: 'Silver Thorn',
    description: 'A 30% chance to strike back at foes up close',
    counter: 0.3,
  },
  {
    name: 'Moon Veil',
    description: 'A 10% chance to dodge any attack',
    dodge: 0.1,
  },
  {
    name: 'Clover Crown',
    description: 'Critical hits are 12% more likely',
    crit: 12,
  },
  {
    name: 'Broken Crown',
    description: 'Critical hits do far more damage',
    critDamage: 0.5,
  },
  {
    name: 'Spring Water',
    description: 'Everyone regains 4% of their HP each turn',
    hpTurn: 0.04,
  },
  {
    name: 'Star Shard',
    description: 'Everyone regains 4% of their MP each turn',
    mpTurn: 0.04,
  },
  {
    name: 'Quill of Thrift',
    description: 'Skills cost 15% less MP',
    cost: -0.15,
  },
  {
    name: 'Serpent Tooth',
    description: 'Attacks have a 25% chance to poison',
    venom: 0.25,
  },
  {
    name: 'War Banner',
    description: 'Everyone starts battles with Power',
    start: ['power'],
  },
  {
    name: 'Tower Banner',
    description: 'Everyone starts battles with Protect',
    start: ['protect'],
  },
  {
    name: 'Second Chance',
    description: 'Everyone survives one deadly blow a battle',
    lastStand: 1,
  },
  {
    name: 'Quick Wind',
    description: 'A 12% chance to act twice in a row',
    again: 0.12,
  },
  {
    name: 'Frost Lily',
    description: 'Every foe starts battles chilled',
    foeStart: ['chill'],
  },
  {
    name: 'Lucky Rabbit',
    description: '40% more gold, critical hits 6% more likely',
    gold: 0.4,
    crit: 6,
  },
  {
    name: "Healer's Bell",
    description: 'Healing 30% stronger, regain 3% HP a turn',
    heal: 0.3,
    hpTurn: 0.03,
  },
  {
    name: 'Bat Fang',
    description: 'Heal 12% of the damage you deal',
    leech: 0.12,
  },
  {
    name: 'Spell Ink',
    description: '30% more damage with skills that hit all foes',
    wide: 0.3,
  },
  {
    name: 'Lion Heart',
    description: '35% more damage while below half HP',
    lowHp: 0.35,
  },
  {
    name: 'Twin Charm',
    description: 'Items work 40% better, 25% chance to keep them',
    itemPower: 0.4,
    keepItem: 0.25,
  },
]

export const boonNamed = (name) => boons.find((boon) => boon.name === name)
