import { Run } from './run'

// What outlasts a run: how far the party has ever come, the keepsakes that earned, and the town with the
// renown to build it (see town.js). One keepsake can be taken along on each new run. Stored apart from
// the save, which is gone when the party falls
const KEY = 'exlovia_legacy'

// earned is asked with the legacy: { runs, wins, deepest, bosses }
const KEEPSAKES = [
  {
    name: 'Old Satchel',
    description: 'Start with 3 Potions and an Elixir',
    earned: () => true,
    give: ({ inventory }) => {
      inventory.addItem('Potion', 3)
      inventory.addItem('Elixir', 1)
    },
  },
  {
    name: "Miner's Purse",
    description: 'Start with 150 gold',
    how: 'Reach the 3rd area of a run',
    earned: (legacy) => legacy.deepest >= 3,
    give: ({ registry }) => registry.set('gold', 150),
  },
  {
    name: 'Phoenix Nest',
    description: 'Start with 3 Phoenix Plumes',
    how: 'Reach the 6th area of a run',
    earned: (legacy) => legacy.deepest >= 6,
    give: ({ inventory }) => inventory.addItem('Phoenix Plume', 3),
  },
  {
    name: 'Shrine Stone',
    description: 'Start with a random boon',
    how: 'Beat a boss',
    earned: (legacy) => legacy.bosses >= 1,
    give: ({ registry }) => Run.randomBoon(registry),
  },
  {
    name: 'Torn Map',
    description: 'One more path to choose from at every camp',
    how: 'Beat 3 bosses, over any number of runs',
    earned: (legacy) => legacy.bosses >= 3,
    give: ({ registry }) => (Run.of(registry).extraPath = 1),
  },
  {
    name: 'Dragon Crown',
    description: 'Start with two random boons',
    how: 'Slay the Elder Dragon',
    earned: (legacy) => legacy.wins >= 1,
    give: ({ registry }) => {
      Run.randomBoon(registry)
      Run.randomBoon(registry)
    },
  },
]

export const Legacy = {
  // renown and town are the town's (see town.js), stats, classWins, beatenTypes and claimed the bounties'
  // (see bounties.js), trials and bestTrial the trials' (see trials.js)
  load: function () {
    const empty = { runs: 0, wins: 0, deepest: 0, bosses: 0, town: {} }
    let legacy
    try {
      legacy = { ...empty, ...JSON.parse(localStorage.getItem(KEY)) }
    } catch {
      legacy = { ...empty }
    }
    // a legacy from before the town gets renown for what its runs did
    if (legacy.renown === undefined) {
      legacy.renown =
        25 * legacy.runs +
        40 * legacy.bosses +
        120 * legacy.wins +
        5 * legacy.deepest
    }
    legacy.town = { ...legacy.town }
    // counts kept for the bounties: foes, areas, chests, boons and gold
    legacy.stats = { ...legacy.stats }
    legacy.classWins = { ...legacy.classWins }
    legacy.beatenTypes = [...(legacy.beatenTypes || [])]
    legacy.claimed = [...(legacy.claimed || [])]
    // whoever has slain the Elder Dragon before can take on the first trial
    if (legacy.trials === undefined) legacy.trials = legacy.wins > 0 ? 1 : 0
    if (legacy.bestTrial === undefined) {
      legacy.bestTrial = legacy.wins > 0 ? 0 : -1
    }
    return legacy
  },
  // Adds to one of the counts the bounties follow
  count: function (stat, amount = 1) {
    this.record((legacy) => {
      legacy.stats[stat] = (legacy.stats[stat] || 0) + amount
    })
  },
  // Changes the legacy and returns the names of the keepsakes that earned
  record: function (change) {
    const legacy = this.load()
    const names = () =>
      KEEPSAKES.filter((k) => k.earned(legacy)).map((k) => k.name)
    const before = names()
    change(legacy)
    localStorage.setItem(KEY, JSON.stringify(legacy))
    return names().filter((name) => !before.includes(name))
  },
  // All keepsakes, with whether each has been earned
  keepsakes: function () {
    const legacy = this.load()
    return KEEPSAKES.map((keepsake) => ({
      ...keepsake,
      open: keepsake.earned(legacy),
    }))
  },
}
