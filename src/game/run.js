import { seededRandom } from './art/world'
import { boons, pacts, boonNamed, RANKS, SPIRITS } from './boons'
import { banes, baneNamed } from './banes'
import { enemiesIndex } from './units/enemies/enemiesIndex'
import { Party } from './party'
import { Progression } from './progression'
import { heroesIndex } from './units/heroes/heroesIndex'
import { Town } from './town'
import { Trials } from './trials'

// A run is one adventure: areas the player picks a path through, each different every time. It is made
// of parts that each end in the lair of a boss. The third boss is the Elder Dragon, and beating it wins
// the run, which can go on for as long as the party lasts. When they all fall the run is over.
//
// The run is a plain object in registry.run, saved with the game:
//   seed, part (from 1), step (areas into the part), length (areas in this part, the last is the lair)
//   beaten: bosses beaten   recruitAt: how deep the third hero joins   extraPath: from a keepsake
//   names: area names used so far   boons: names of the boons and pacts found   renown: earned on this run
//   ranks: the ranks of the boons that are better than common, by name (RANKS in boons.js)
//   area: where the party is   paths: where they can go next (at camp)
//   recruits: the heroes offering to join at the camp, one of them can
//   done: what has happened in the area: { chests, foes, shrines, events } as indexes, boss, x, y, and
//   rerolls: how many times each shrine's offer was made anew
//   banes: names of the banes laid on the party (banes.js)
//   events: the wayside events met so far (keys, see events.js)   fire: whether the campfire was used
//   at this camp
// registry.floor is how many areas deep the party is. Foes, loot and prices follow it

// What an area has to offer: how many foes, chests, shrines, wayside events (events.js) and elite foes
// it has. tough foes have that much more HP and do half as much more damage. gold and xp multiply what
// they give
export const AREA_KINDS = {
  wilds: {
    label: 'Wilds',
    info: 'Foes, treasure, a shrine and a wayside event',
    foes: 7,
    chests: 3,
    shrines: 1,
    events: 1,
    elites: 1,
  },
  hunt: {
    label: 'Hunting ground',
    info: 'Tougher foes with more gold and XP, and a shrine',
    foes: 7,
    chests: 2,
    shrines: 1,
    elites: 1,
    tough: 0.3,
    gold: 2,
    xp: 1.4,
  },
  hoard: {
    label: 'Hidden hoard',
    info: 'Plenty of treasure, but no shrine',
    foes: 5,
    chests: 7,
    shrines: 0,
  },
  crossroads: {
    label: 'Crossroads',
    info: 'Three wayside events, few foes, no shrine',
    foes: 4,
    chests: 1,
    shrines: 0,
    events: 3,
  },
  sanctum: {
    label: 'Sanctum',
    info: 'Two shrines, few foes and little treasure',
    foes: 4,
    chests: 1,
    shrines: 2,
  },
  lair: {
    label: 'Boss lair',
    info: 'guards the way on',
    foes: 4,
    chests: 2,
    shrines: 1,
  },
}
const PATHS = ['wilds', 'wilds', 'hunt', 'hoard', 'sanctum', 'crossroads']

// The light an area can have in each part of the run (see Fx.mood)
const LIGHT = [
  ['day', 'day', 'afternoon', 'dusk'],
  ['day', 'afternoon', 'dusk', 'night'],
  ['dusk', 'night', 'abyss', 'abyss'],
]
const RAIN = 0.2
const FIRST_NAMES = {
  day: ['Sunlit', 'Quiet', 'Windy', 'Green'],
  afternoon: ['Golden', 'Amber', 'Drowsy', 'Honeyed'],
  dusk: ['Crimson', 'Fading', 'Restless', 'Russet'],
  night: ['Moonlit', 'Whispering', 'Silent', 'Starlit'],
  abyss: ['Hollow', 'Violet', 'Forsaken', 'Dreaming'],
  rain: ['Weeping', 'Misty', 'Drowned', 'Sodden'],
}
const LAST_NAMES = {
  meadow: ['Meadow', 'Fields', 'Downs', 'Heath'],
  glades: ['Glades', 'Clearings', 'Hollows', 'Dells'],
  thicket: ['Thicket', 'Wilderness', 'Woods', 'Tangle'],
  trails: ['Trails', 'Maze', 'Paths', 'Crossing'],
}
const FINAL_BOSS = 'elderDragon'
// heroes in a full party, and how many offer to join when there is room
const PARTY_MAX = 3
// boss lairs to choose from at the end of the first two parts
const LAIRS = 2
const RECRUITS = 3
const FINAL_PART = 3
// chances of a rare and an epic boon at shrines, and from elites
const LUCK = { shrine: [0.25, 0.07], elite: [0.45, 0.2] }
// how many of a shrine's boons are its spirit's, and the chances of a pact the party can make, and of a
// boon it has, a rank higher
const OF_SPIRIT = 2
const PACT = 0.5
const BETTER = 0.15

const pick = (list, random = Math.random) =>
  list[Math.floor(random() * list.length)]
const shuffle = (list, random = Math.random) =>
  list
    .map((value) => [random(), value])
    .sort((a, b) => a[0] - b[0])
    .map(([, value]) => value)
const newSeed = () => 1 + Math.floor(Math.random() * 1e9)
// areas in a part of the run, with the lair
const partLength = () => 3 + Math.floor(Math.random() * 2)

export const Run = {
  // Starts a run. depth is only for saves from before there were runs
  begin: function (registry, depth = 1) {
    const run = {
      seed: newSeed(),
      part: Math.min(FINAL_PART, 1 + Math.floor((depth - 1) / 5)),
      step: 1,
      length: partLength(),
      beaten: [],
      recruitAt: 2 + Math.floor(Math.random() * 2),
      extraPath: 0,
      boons: [],
      ranks: {},
      banes: [],
      paths: [],
      names: [],
    }
    registry.set('run', run)
    registry.set('floor', depth)
    this.enter(registry, this.newArea(run, depth, 'wilds'))
    // about as many boons as the party would have found on the way there
    for (let i = 1; i < depth; i++) this.randomBoon(registry)
    return run
  },
  of: function (registry) {
    return registry.get('run')
  },
  area: function (registry) {
    return registry.get('run').area
  },
  kind: function (registry) {
    return AREA_KINDS[this.area(registry).kind]
  },

  newArea: function (run, depth, kind, boss = null) {
    const light = pick(LIGHT[Math.min(run.part, LIGHT.length) - 1])
    const rain = light !== 'abyss' && Math.random() < RAIN
    const layout = pick(Object.keys(LAST_NAMES))
    const first = pick(FIRST_NAMES[rain ? 'rain' : light])
    const { chests, foes, shrines, events = 0, elites = 0 } = AREA_KINDS[kind]
    const names = LAST_NAMES[layout].map((last) => `${first} ${last}`)
    const unused = names.filter((name) => !run.names.includes(name))
    const name = pick(unused.length ? unused : names)
    run.names.push(name)
    return {
      name,
      kind,
      boss,
      light,
      rain,
      layout,
      seed: newSeed(),
      natives: Progression.rollNatives(depth),
      chests,
      foes,
      // whose boons its shrines offer most of
      spirit: shrines ? pick(Object.keys(SPIRITS)) : null,
      shrines,
      events,
      elites,
    }
  },
  enter: function (registry, area) {
    const run = this.of(registry)
    run.area = area
    run.paths = []
    run.done = { chests: [], foes: [], shrines: [], events: [], boss: false }
  },

  // The party leaves the area: they rest, the third hero may join, and new paths open up.
  // Returns what to tell the player
  leaveArea: function (registry) {
    const run = this.of(registry)
    const party = registry.get('partyData')
    const depth = registry.get('floor') + 1
    let message = 'Your party rests and recovers'
    // half their HP and MP, less on the harder trials
    const rest = Trials.mods(run).rest ?? 0.5
    party.forEach((hero) => {
      hero.hp = Math.min(hero.maxHp, hero.hp + Math.ceil(hero.maxHp * rest))
      hero.mp = Math.min(hero.maxMp, hero.mp + Math.ceil(hero.maxMp * rest))
    })
    if (party.length < PARTY_MAX && !run.recruits && depth >= run.recruitAt) {
      // the heroes the town's guild has
      const others = Town.classes().filter(
        (type) => heroesIndex[type] && !party.some((hero) => hero.type === type)
      )
      run.recruits = shuffle(others).slice(0, RECRUITS)
      message = 'Travelers by the fire offer to join you'
    }
    registry.set('partyData', party)
    registry.set('floor', depth)

    run.step += 1
    run.fire = false
    if (run.area.boss) {
      // beating a boss lifts the oldest bane
      const lifted = (run.banes || []).shift()
      if (lifted) message = `The bane ${lifted} lifts`
      run.part += 1
      run.step = 1
      run.length = partLength()
    }
    run.paths = this.rollPaths(run, depth)
    return message
  },
  // The level heroes join at: the party's average, and more with the town's Seasoned Travelers
  recruitLevel: function (registry) {
    const party = registry.get('partyData')
    return (
      Math.round(
        party.reduce((sum, hero) => sum + hero.level, 0) / party.length
      ) + Town.recruitBonus()
    )
  },
  // One of the heroes offering to join does
  recruit: function (registry, type) {
    const party = registry.get('partyData')
    party.push(Town.hero(type, this.recruitLevel(registry)))
    registry.set('partyData', party)
    this.of(registry).recruits = null
  },
  // Two or three paths of different kinds, or the lairs of two bosses not yet beaten
  rollPaths: function (run, depth) {
    if (run.step >= run.length) {
      return this.bossesAhead(run).map((boss) =>
        this.newArea(run, depth, 'lair', boss)
      )
    }
    // and more with a keepsake and the guild's Pathfinders
    const count =
      2 +
      (Math.random() < 0.5 ? 1 : 0) +
      run.extraPath +
      Town.rank('pathfinders')
    return [...new Set(shuffle(PATHS))]
      .slice(0, count)
      .map((kind) => this.newArea(run, depth, kind))
  },
  bossesAhead: function (run) {
    const all = Object.keys(enemiesIndex).filter(
      (key) => enemiesIndex[key].boss
    )
    if (run.part === FINAL_PART) return [FINAL_BOSS]
    // after the final boss any of them can return
    if (run.part > FINAL_PART) return shuffle(all).slice(0, 2)
    return shuffle(
      all.filter((key) => key !== FINAL_BOSS && !run.beaten.includes(key))
    ).slice(0, LAIRS)
  },
  // The boss guarding the area's stairs, until it is beaten
  bossHere: function (registry) {
    const run = this.of(registry)
    return run.done.boss ? null : run.area.boss
  },
  // Returns whether beating the boss wins the run
  beatBoss: function (registry) {
    const run = this.of(registry)
    const won = run.area.boss === FINAL_BOSS && !run.beaten.includes(FINAL_BOSS)
    run.beaten.push(run.area.boss)
    run.done.boss = true
    return won
  },

  // Three boons to choose from, four with the guild's Shrine Keepers: [{ boon, name, rank, better }].
  // better is for a boon the party has, a rank higher. Two are of the spirit the area's shrines belong
  // to. Elite foes offer them too, with their own numbers (from 100): of any spirit, and better ones.
  // A shrine keeps offering the same until the player pays for others (reroll)
  offer: function (registry, shrine) {
    const run = this.of(registry)
    const elite = shrine >= 100
    const again = this.rerolls(registry, shrine)
    const random = seededRandom(run.area.seed + shrine * 31 + 7 + again * 977)
    const ranks = run.ranks || {}
    const luck = LUCK[elite ? 'elite' : 'shrine']
    const roll = () => {
      const r = random()
      return r < luck[1] ? 2 : r < luck[0] + luck[1] ? 1 : 0
    }
    const entry = (name, rank, better = false) => ({
      boon: boonNamed(name, rank),
      name,
      rank,
      better,
    })
    const order = shuffle(boons, random)
    const fresh = order
      .filter(({ name }) => !run.boons.includes(name))
      .map(({ name, fixed }) => entry(name, fixed ? 0 : roll()))
    const better = order
      .filter(({ name, fixed }) => run.boons.includes(name) && !fixed)
      .filter(({ name }) => (ranks[name] || 0) < RANKS.length - 1)
      .map(({ name }) => entry(name, (ranks[name] || 0) + 1, true))
    const count = 3 + Town.rank('keepers')
    const offers = []
    const take = (from, fits = () => true) => {
      const i = from.findIndex(fits)
      if (i >= 0 && offers.length < count) offers.push(...from.splice(i, 1))
    }
    const ready = shuffle(this.pactsOpen(registry), random)
    if (ready.length && random() < PACT) offers.push(entry(ready[0].name, 0))
    const spirit = elite ? null : run.area.spirit
    for (let i = 0; spirit && i < OF_SPIRIT; i++) {
      const from = random() < BETTER ? better : fresh
      take(from, ({ boon }) => boon.spirit === spirit)
    }
    while (offers.length < count && fresh.length + better.length) {
      const some = better.length && (!fresh.length || random() < BETTER)
      take(some ? better : fresh)
    }
    return shuffle(offers, random)
  },
  // The pacts the party doesn't have yet but could make: it has a boon from both their spirits
  pactsOpen: function (registry) {
    const held = this.boons(registry).map(({ spirit }) => spirit)
    return pacts.filter(
      ({ name, spirits }) =>
        !this.of(registry).boons.includes(name) &&
        spirits.every((spirit) => held.includes(spirit))
    )
  },
  // One of the offered boons joins the party, or the one it has grows a rank
  takeBoon: function (registry, { name, rank }) {
    const run = this.of(registry)
    if (!run.boons.includes(name)) run.boons.push(name)
    run.ranks = { ...run.ranks, [name]: rank }
  },
  rankOf: function (registry, name) {
    return (this.of(registry).ranks || {})[name] || 0
  },
  rerolls: function (registry, shrine) {
    return (this.of(registry).done.rerolls || {})[shrine] || 0
  },
  // Gold for other boons at this shrine, twice as much each time
  rerollPrice: function (registry, shrine) {
    const first = 20 + 10 * registry.get('floor')
    return first * 2 ** this.rerolls(registry, shrine)
  },
  // Pays for them. Returns whether the party could
  reroll: function (registry, shrine) {
    const price = this.rerollPrice(registry, shrine)
    const gold = registry.get('gold') || 0
    if (gold < price) return false
    registry.set('gold', gold - price)
    const { done } = this.of(registry)
    done.rerolls = {
      ...done.rerolls,
      [shrine]: this.rerolls(registry, shrine) + 1,
    }
    return true
  },
  // Which of the area's roaming foes are elites: the same ones every time
  elites: function (area) {
    const random = seededRandom(area.seed + 3)
    const ids = shuffle(
      Array.from({ length: area.foes }, (_, i) => i),
      random
    )
    return ids.slice(0, area.elites || 0)
  },
  // Adds a boon the party doesn't have, and returns it
  randomBoon: function (registry) {
    const run = this.of(registry)
    const left = boons.filter(({ name }) => !run.boons.includes(name))
    if (!left.length) return null
    const boon = pick(left)
    run.boons.push(boon.name)
    return boon
  },
  boons: function (registry) {
    const run = this.of(registry)
    const ranks = (run && run.ranks) || {}
    return run
      ? run.boons.map((name) => boonNamed(name, ranks[name])).filter(Boolean)
      : []
  },
  // Lays a bane the party doesn't have on it, and returns it
  addBane: function (registry) {
    const run = this.of(registry)
    run.banes = run.banes || []
    const left = banes.filter(({ name }) => !run.banes.includes(name))
    if (!left.length) return null
    const bane = pick(left)
    run.banes.push(bane.name)
    return bane
  },
  // Lifts the oldest bane, and returns its name
  liftBane: function (registry) {
    const run = this.of(registry)
    return (run.banes || []).shift() || null
  },
  banes: function (registry) {
    const run = this.of(registry)
    return run ? (run.banes || []).map(baneNamed).filter(Boolean) : []
  },
}
