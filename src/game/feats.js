// Feats: battles won well pay extra. Each feat adds its part to the gold of the battle, and they are
// shown on the victory screen. done gets what the battle and its units went through:
//   heroes, foes: the units. Heroes know if a foe took HP from them (hurt). Foes know if their guard was
//   broken (broken), if a stun broke off what they were preparing (cutShort), and how far beyond
//   their last HP the blow that felled them went, as a part of their max HP (overkill)
//   rounds: how long it took   par: the most rounds for Swift
export const FEATS = [
  {
    name: 'Flawless',
    description: 'No foe took HP from anyone',
    gold: 0.5,
    done: ({ heroes }) => !heroes.some((hero) => hero.hurt),
  },
  {
    name: 'Last One Standing',
    description: 'Won with a single hero on their feet',
    gold: 0.4,
    done: ({ heroes }) =>
      heroes.length > 1 && heroes.filter((hero) => hero.living).length === 1,
  },
  {
    name: 'Cut Short',
    description: 'Broke off a charged attack',
    gold: 0.25,
    done: ({ foes }) => foes.some((foe) => foe.cutShort),
  },
  {
    name: 'Guard Breaker',
    description: 'Staggered every foe',
    gold: 0.25,
    done: ({ foes }) => foes.every((foe) => foe.broken),
  },
  {
    name: 'Swift',
    description: 'Won before the foes got going',
    gold: 0.15,
    done: ({ rounds, par }) => rounds <= par,
  },
  {
    name: 'Overkill',
    description: 'Felled a foe with far more than it took',
    gold: 0.1,
    done: ({ foes }) => foes.some((foe) => foe.overkill >= 0.5),
  },
]

// the most rounds for Swift
const PAR = { battle: 1, elite: 2, boss: 6 }

export const Feats = {
  PAR,
  // The feats of a battle that was just won
  earned: ({ heroes, enemies, round, eliteId }) => {
    const kind = enemies.some((foe) => foe.boss)
      ? 'boss'
      : (eliteId ?? null) !== null
        ? 'elite'
        : 'battle'
    const battle = { heroes, foes: enemies, rounds: round, par: PAR[kind] }
    return FEATS.filter((feat) => feat.done(battle))
  },
  // How much more gold they make the battle worth
  gold: (feats) => feats.reduce((sum, feat) => sum + feat.gold, 0),
}
