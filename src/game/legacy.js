import { Run } from './run'

// What outlasts a run: how far the party has ever come, and the keepsakes that earned. One keepsake can
// be taken along on each new run. Stored apart from the save, which is gone when the party falls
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
  load: function () {
    const empty = { runs: 0, wins: 0, deepest: 0, bosses: 0 }
    try {
      return { ...empty, ...JSON.parse(localStorage.getItem(KEY)) }
    } catch {
      return empty
    }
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
