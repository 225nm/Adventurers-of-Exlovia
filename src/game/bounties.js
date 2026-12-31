import { Legacy } from './legacy'
import { enemiesIndex } from './units/enemies/enemiesIndex'
import { heroesIndex } from './units/heroes/heroesIndex'

// Bounties on the town's notice board: goals over any number of runs, each paying renown once it is
// claimed. progress reads the legacy (see legacy.js), goal is where it is done
const count = (key) => (legacy) => legacy.stats[key] || 0
const allBosses = () =>
  Object.keys(enemiesIndex).filter((key) => enemiesIndex[key].boss)

export const BOUNTIES = [
  {
    key: 'foes1',
    name: 'Pest Control',
    description: 'Slay 50 foes',
    progress: count('foes'),
    goal: 50,
    reward: 25,
  },
  {
    key: 'foes2',
    name: 'Monster Hunter',
    description: 'Slay 250 foes',
    progress: count('foes'),
    goal: 250,
    reward: 60,
  },
  {
    key: 'foes3',
    name: 'Scourge of Beasts',
    description: 'Slay 1000 foes',
    progress: count('foes'),
    goal: 1000,
    reward: 150,
  },
  {
    key: 'areas1',
    name: 'Wayfarer',
    description: 'Clear 15 areas',
    progress: count('areas'),
    goal: 15,
    reward: 25,
  },
  {
    key: 'areas2',
    name: 'Pathfinder',
    description: 'Clear 60 areas',
    progress: count('areas'),
    goal: 60,
    reward: 70,
  },
  {
    key: 'elites1',
    name: 'Champion Slayer',
    description: 'Beat 10 elite foes',
    progress: count('elites'),
    goal: 10,
    reward: 40,
  },
  {
    key: 'events1',
    name: 'Curious Soul',
    description: 'Answer 15 wayside events',
    progress: count('events'),
    goal: 15,
    reward: 35,
  },
  {
    key: 'chests1',
    name: 'Treasure Seeker',
    description: 'Open 25 chests',
    progress: count('chests'),
    goal: 25,
    reward: 25,
  },
  {
    key: 'chests2',
    name: 'Hoarder',
    description: 'Open 120 chests',
    progress: count('chests'),
    goal: 120,
    reward: 70,
  },
  {
    key: 'boons1',
    name: 'Pilgrim',
    description: 'Take 10 boons at shrines',
    progress: count('boons'),
    goal: 10,
    reward: 25,
  },
  {
    key: 'boons2',
    name: 'Devout',
    description: 'Take 50 boons at shrines',
    progress: count('boons'),
    goal: 50,
    reward: 70,
  },
  {
    key: 'gold1',
    name: 'Coin Purse',
    description: 'Win 2000 gold in battle',
    progress: count('gold'),
    goal: 2000,
    reward: 30,
  },
  {
    key: 'gold2',
    name: "Dragon's Hoard",
    description: 'Win 15000 gold in battle',
    progress: count('gold'),
    goal: 15000,
    reward: 80,
  },
  {
    key: 'bosses1',
    name: 'Giant Slayer',
    description: 'Beat 5 bosses',
    progress: (legacy) => legacy.bosses,
    goal: 5,
    reward: 40,
  },
  {
    key: 'bosses2',
    name: 'Bane of Tyrants',
    description: 'Beat 25 bosses',
    progress: (legacy) => legacy.bosses,
    goal: 25,
    reward: 120,
  },
  {
    key: 'gallery',
    name: 'Full Gallery',
    description: 'Beat every boss at least once',
    progress: (legacy) =>
      allBosses().filter((key) => legacy.beatenTypes.includes(key)).length,
    goal: allBosses().length,
    reward: 100,
  },
  {
    key: 'dragon',
    name: 'Dragonslayer',
    description: 'Slay the Elder Dragon',
    progress: (legacy) => legacy.wins,
    goal: 1,
    reward: 100,
  },
  // a win with every hero, and the trials
  ...Object.keys(heroesIndex).map((type) => ({
    key: `win-${type}`,
    name: `${type}'s Glory`,
    description: `Slay the Elder Dragon with a ${type}`,
    progress: (legacy) => legacy.classWins[type] || 0,
    goal: 1,
    reward: 50,
  })),
  ...[
    [1, 80],
    [3, 150],
    [5, 250],
    [10, 500],
  ].map(([trial, reward]) => ({
    key: `trial${trial}`,
    name: `Trial ${trial}`,
    description: `Slay the Elder Dragon on trial ${trial}`,
    progress: (legacy) => (legacy.bestTrial >= trial ? 1 : 0),
    goal: 1,
    reward,
  })),
]

export const Bounties = {
  // Every bounty with how far along it is: done, and claimed once its renown is taken
  all: function (legacy = Legacy.load()) {
    return BOUNTIES.map((bounty) => {
      const progress = Math.min(bounty.goal, bounty.progress(legacy))
      return {
        ...bounty,
        progress,
        done: progress >= bounty.goal,
        claimed: legacy.claimed.includes(bounty.key),
      }
    })
  },
  // Done bounties whose renown hasn't been taken yet
  ready: function () {
    return this.all().filter((b) => b.done && !b.claimed).length
  },
  // Takes a done bounty's renown. Returns whether it could
  claim: function (key) {
    const bounty = this.all().find((b) => b.key === key)
    if (!bounty || !bounty.done || bounty.claimed) return false
    Legacy.record((legacy) => {
      legacy.claimed.push(key)
      legacy.renown += bounty.reward
    })
    return true
  },
}
