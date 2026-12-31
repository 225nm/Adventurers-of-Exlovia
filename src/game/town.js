import { Legacy } from './legacy'
import { Party } from './party'
import { Run } from './run'
import { Trials } from './trials'

// The town: where the party sets out from, and what grows between runs. Every run earns renown (see
// RENOWN), which is spent on the town's buildings and their upgrades. They last, so every run after is
// a little stronger. Kept in the legacy (legacy.js) as renown and town: { building or upgrade key: rank }

// Renown for clearing an area (a part of it for every area deep), for each battle won and for each boss,
// more in the later parts of a run
export const RENOWN = { area: 4, perArea: 2, battle: 1, boss: 30 }

// heroes who are in the guild from the start, the others join through its upgrades
const FIRST_CLASSES = ['Warrior', 'Mage', 'Ranger']
// what heroes set out with from the armory, by class
const STARTER_GEAR = {
  Warrior: { weapon: 'Iron Sword', armor: 'Chain Mail' },
  Ranger: { weapon: 'Hunting Bow', armor: 'Leather Armor' },
  Mage: { weapon: 'Oak Staff', armor: 'Mage Robe' },
  Warlock: { weapon: 'Oak Staff', armor: 'Mage Robe' },
  Priest: { weapon: 'Oak Staff', armor: 'Mage Robe' },
  Knight: { weapon: 'Iron Sword', armor: 'Chain Mail' },
  Paladin: { weapon: 'Iron Sword', armor: 'Chain Mail' },
  'Death Knight': { weapon: 'Iron Sword', armor: 'Chain Mail' },
  Monk: { weapon: 'Hand Wraps', armor: 'Leather Armor' },
  Beastmaster: { weapon: 'Iron Sword', armor: 'Leather Armor' },
  Shaman: { weapon: 'Oak Staff', armor: 'Leather Armor' },
  Druid: { weapon: 'Oak Staff', armor: 'Mage Robe' },
}

// The buildings, left to right as they stand in town. cost builds it, 0 means it stands from the start.
// Each upgrade has a price for every rank, and does what its description says once for each rank
export const BUILDINGS = [
  {
    key: 'market',
    name: 'Market',
    about: 'Supplies and gold to set out with',
    cost: 80,
    upgrades: [
      {
        key: 'provisions',
        name: 'Provisions',
        description: 'Set out with 2 more Potions',
        prices: [50, 100, 150],
      },
      {
        key: 'mana',
        name: 'Mana Stores',
        description: 'Set out with another Elixir',
        prices: [80, 160],
      },
      {
        key: 'purse',
        name: 'Full Purse',
        description: 'Set out with 50 more gold',
        prices: [80, 160, 240],
      },
      {
        key: 'phoenix',
        name: 'Phoenix Plumes',
        description: 'Set out with a Phoenix Plume',
        prices: [140],
      },
      {
        key: 'prices',
        name: 'Guild Prices',
        description: "The camp's trader asks 10% less",
        prices: [160, 320],
      },
    ],
  },
  {
    key: 'training',
    name: 'Training Yard',
    about: 'Drills that make every hero stronger',
    cost: 120,
    upgrades: [
      {
        key: 'vigor',
        name: 'Hearty Meals',
        description: 'Every hero has 6 more max HP',
        prices: [100, 200],
      },
      {
        key: 'drills',
        name: 'Sword Drills',
        description: 'Everyone does 2% more damage',
        prices: [140, 280],
      },
      {
        key: 'guard',
        name: 'Shield Drills',
        description: 'Everyone takes 2% less damage',
        prices: [140, 280],
      },
      {
        key: 'focus',
        name: 'Battle Focus',
        description: 'Burst gauges start battles 10% full',
        prices: [180],
      },
      {
        key: 'study',
        name: 'Study Hall',
        description: '5% more XP from battles',
        prices: [200],
      },
      {
        key: 'campfire',
        name: 'Fireside Tales',
        description: 'Campfire choices are half as strong again',
        prices: [160],
      },
    ],
  },
  {
    key: 'guild',
    name: 'Guild Hall',
    about: 'Heroes join the guild here',
    cost: 0,
    upgrades: [
      {
        key: 'priest',
        name: 'Priest',
        description: 'The Priest joins the guild',
        prices: [120],
        hero: 'Priest',
      },
      {
        key: 'warlock',
        name: 'Warlock',
        description: 'The Warlock joins the guild',
        prices: [120],
        hero: 'Warlock',
      },
      ...[
        ['Knight', 120],
        ['Paladin', 160],
        ['Monk', 160],
        ['Beastmaster', 200],
        ['Death Knight', 200],
        ['Shaman', 160],
        ['Druid', 160],
      ].map(([hero, price]) => ({
        key: hero.toLowerCase().replace(/ /g, ''),
        name: hero,
        description: `The ${hero} joins the guild`,
        prices: [price],
        hero,
      })),
      {
        key: 'veterans',
        name: 'Veterans',
        description: 'New parties set out a level higher',
        prices: [400],
      },
      {
        key: 'travelers',
        name: 'Seasoned Travelers',
        description: 'Heroes met at camp are a level higher',
        prices: [200],
      },
      {
        key: 'pathfinders',
        name: 'Pathfinders',
        description: 'One more path to choose at every camp',
        prices: [240],
      },
      {
        key: 'keepers',
        name: 'Shrine Keepers',
        description: 'Shrines and elites offer a fourth boon',
        prices: [260],
      },
    ],
  },
  {
    key: 'armory',
    name: 'Armory',
    about: 'Gear for heroes to set out with',
    cost: 120,
    upgrades: [
      {
        key: 'arms',
        name: 'Starter Arms',
        description: 'Heroes set out with a fitting weapon',
        prices: [100],
      },
      {
        key: 'armor',
        name: 'Starter Armor',
        description: 'Heroes set out with fitting armor',
        prices: [100],
      },
      {
        key: 'temper',
        name: 'Tempered Steel',
        description: 'Weapons start forged once',
        prices: [200],
      },
      {
        key: 'fitting',
        name: 'Fitted Plates',
        description: 'Armor starts forged once',
        prices: [180],
      },
      {
        key: 'trophies',
        name: 'Trophy Hunters',
        description: 'Beaten elites also leave a piece of gear',
        prices: [180],
      },
    ],
  },
]

export const Town = {
  // How many ranks of an upgrade, or whether a building stands (1)
  rank: function (key, legacy = Legacy.load()) {
    const building = BUILDINGS.find((b) => b.key === key)
    if (building && building.cost === 0) return 1
    return legacy.town[key] || 0
  },
  built: function (key, legacy) {
    return this.rank(key, legacy) > 0
  },
  // The price of the next rank of an upgrade, null when it has every rank
  price: function (upgrade, legacy) {
    const prices = upgrade.prices
    const rank = this.rank(upgrade.key, legacy)
    return rank < prices.length ? prices[rank] : null
  },
  // Spends renown on a building (its key) or an upgrade's next rank. Returns whether it could
  buy: function (key, price) {
    let bought = false
    Legacy.record((legacy) => {
      if (price === null || legacy.renown < price) return
      legacy.renown -= price
      legacy.town[key] = (legacy.town[key] || 0) + 1
      bought = true
    })
    return bought
  },
  // Renown the party earned, kept at once so it is never lost. The run counts it too, for the game over
  // screen. Returns how much it was
  earn: function (registry, amount) {
    // trials pay more renown
    amount = Math.round(amount * Trials.renownFactor(Run.of(registry)))
    if (!amount) return 0
    Legacy.record((legacy) => (legacy.renown += amount))
    const run = Run.of(registry)
    if (run) run.renown = (run.renown || 0) + amount
    return amount
  },
  // Renown for leaving an area for the camp
  areaRenown: function (depth) {
    return RENOWN.area + RENOWN.perArea * depth
  },
  // The heroes the guild has to choose from
  classes: function () {
    const legacy = Legacy.load()
    const more = BUILDINGS.flatMap((b) => b.upgrades)
      .filter((u) => u.hero && this.rank(u.key, legacy) > 0)
      .map((u) => u.hero)
    return [...FIRST_CLASSES, ...more]
  },
  // Who has to be unlocked, with the upgrade that does it
  locked: function (type) {
    return !this.classes().includes(type)
  },
  // The level new parties set out at, and the levels heroes met at the camp come with on top of the party's
  startLevel: function () {
    return 1 + this.rank('veterans')
  },
  recruitBonus: function () {
    return this.rank('travelers')
  },
  // A new hero, with what the town gives everyone who sets out or joins
  hero: function (type, level) {
    const legacy = Legacy.load()
    const hero = Party.createHero(type, level)
    hero.maxHp += 6 * this.rank('vigor', legacy)
    hero.hp = hero.maxHp
    const gear = STARTER_GEAR[type] || {}
    if (this.rank('arms', legacy)) hero.equipment.weapon = gear.weapon
    if (this.rank('armor', legacy)) hero.equipment.armor = gear.armor
    hero.forge.weapon = this.rank('temper', legacy)
    hero.forge.armor = this.rank('fitting', legacy)
    return hero
  },
  // What the market sends along on a new run
  supplies: function ({ registry, inventory }) {
    const legacy = Legacy.load()
    const add = (name, qty) => qty > 0 && inventory.addItem(name, qty)
    add('Potion', 2 * this.rank('provisions', legacy))
    add('Elixir', this.rank('mana', legacy))
    add('Phoenix Plume', this.rank('phoenix', legacy))
    const gold = 50 * this.rank('purse', legacy)
    registry.set('gold', (registry.get('gold') || 0) + gold)
  },
  // Perks every hero has in battle, the same as those of talents and boons (see talents.js)
  perks: function () {
    const legacy = Legacy.load()
    return {
      damage: 0.02 * this.rank('drills', legacy),
      taken: -0.02 * this.rank('guard', legacy),
      burstStart: 10 * this.rank('focus', legacy),
    }
  },
  xpFactor: function () {
    return 1 + 0.05 * this.rank('study')
  },
  priceFactor: function () {
    return 1 - 0.1 * this.rank('prices')
  },
}
