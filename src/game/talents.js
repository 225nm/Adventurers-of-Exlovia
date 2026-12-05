// Talents: every hero has two paths, each learned from the top. There are fewer points than talents,
// so two parties end up playing differently.
// Everything but name and description is a perk, and the numbers of all learned talents add up:
//   damage, lowHp (below half HP), ailing (against foes with ailments or staggered), weak (hitting a
//   weakness), wide (skills that hit all foes): extra damage, as a part of it
//   taken, partyTaken: change in damage taken by the hero or the whole party
//   crit (percent), critDamage (added to the factor), critBurst (Burst gained by critical hits)
//   weakGuard: extra guard lost to weak hits    weakMp: part of max MP regained by weak hits
//   inflict: added chance of ailments           heal: stronger healing     cost: change in MP costs
//   counter, dodge, again: chances to strike back, to avoid an attack and to act twice in a row
//   followUp: breaking a guard gives another turn
//   lastStand: survives one deadly blow a battle    angel: the same, once for whoever falls first
//   start, partyStart, defends: statuses at the start of a battle and when defending
//   mpTurn: part of max MP regained each turn   gold: more gold from battles
export const talentPaths = {
  Warrior: [
    {
      name: 'Guardian',
      talents: [
        {
          name: 'Thick Skin',
          description: 'Take 10% less damage',
          taken: -0.1,
        },
        {
          name: 'Challenge',
          description: 'Defending also draws the attacks of every foe',
          defends: ['provoke'],
        },
        {
          name: 'Riposte',
          description:
            'A 50% chance to strike back when a foe hits you up close',
          counter: 0.5,
        },
        {
          name: 'Last Stand',
          description: 'Survive one deadly blow in every battle',
          lastStand: 1,
        },
        {
          name: 'Aegis',
          description: 'The whole party takes 15% less damage',
          partyTaken: -0.15,
        },
      ],
    },
    {
      name: 'Berserker',
      talents: [
        { name: 'Brutality', description: 'Do 10% more damage', damage: 0.1 },
        {
          name: 'Blood Rage',
          description: 'Do 35% more damage while below half HP',
          lowHp: 0.35,
        },
        {
          name: 'Guardbreaker',
          description: 'Hitting a weakness wears down guard by 1 more',
          weakGuard: 1,
        },
        {
          name: 'Executioner',
          description: 'Do 30% more damage to staggered or ailing foes',
          ailing: 0.3,
        },
        {
          name: 'Relentless',
          description: "Breaking a foe's guard gives you another turn",
          followUp: 1,
        },
      ],
    },
  ],
  Mage: [
    {
      name: 'Elementalist',
      talents: [
        {
          name: 'Attunement',
          description: 'Do 20% more damage when hitting a weakness',
          weak: 0.2,
        },
        {
          name: 'Lingering',
          description: 'Your spells cause ailments more often',
          inflict: 0.25,
        },
        {
          name: 'Wide Weave',
          description: 'Spells that hit every foe do 20% more damage',
          wide: 0.2,
        },
        {
          name: 'Siphon',
          description: 'Hitting a weakness restores 5% of your MP',
          weakMp: 0.05,
        },
        {
          name: 'Cataclysm',
          description: 'Critical hits are 20% more likely, and far stronger',
          crit: 20,
          critDamage: 0.5,
        },
      ],
    },
    {
      name: 'Lightkeeper',
      talents: [
        {
          name: 'Kind Hands',
          description: 'Your healing is 30% stronger',
          heal: 0.3,
        },
        {
          name: 'Thrift',
          description: 'Your skills cost 20% less MP',
          cost: -0.2,
        },
        {
          name: 'Blessing',
          description: 'The party starts every battle recovering HP',
          partyStart: ['regen'],
        },
        {
          name: 'Mana Spring',
          description: 'Regain 5% of your MP every turn',
          mpTurn: 0.05,
        },
        {
          name: 'Guardian Angel',
          description:
            'The first ally to fall in a battle gets back up instead',
          angel: 1,
        },
      ],
    },
  ],
  Ranger: [
    {
      name: 'Sharpshooter',
      talents: [
        {
          name: 'Keen Eye',
          description: 'Critical hits are 10% more likely',
          crit: 10,
        },
        {
          name: 'Weak Spot',
          description: 'Do 20% more damage when hitting a weakness',
          weak: 0.2,
        },
        {
          name: 'Deadeye',
          description: 'Critical hits do far more damage',
          critDamage: 0.5,
        },
        {
          name: 'Thrill',
          description: 'Critical hits fill your Burst gauge faster',
          critBurst: 8,
        },
        {
          name: 'Double Shot',
          description: 'A 30% chance to act again after an attack',
          again: 0.3,
        },
      ],
    },
    {
      name: 'Trickster',
      talents: [
        {
          name: 'Head Start',
          description: 'Start every battle with Haste',
          start: ['haste'],
        },
        {
          name: 'Toxins',
          description: 'Your attacks cause ailments more often',
          inflict: 0.25,
        },
        {
          name: 'Scavenger',
          description: 'Find 40% more gold',
          gold: 0.4,
        },
        {
          name: 'Opportunist',
          description: 'Do 30% more damage to staggered or ailing foes',
          ailing: 0.3,
        },
        {
          name: 'Phantom',
          description: 'A 25% chance to dodge any attack',
          dodge: 0.25,
        },
      ],
    },
  ],
}

// hero.talents holds how many talents of each path the hero has learned
const learned = (hero) => hero.talents || [0, 0]

export const Talents = {
  // The first point comes at level 2, then one every third level
  points: function (level) {
    return Math.floor((level + 1) / 3)
  },
  left: function (hero) {
    const [a, b] = learned(hero)
    return Math.min(this.points(hero.level) - a - b, 10 - a - b)
  },
  // Learns the next talent of a path, returns false if the hero can't
  learn: function (hero, path) {
    const taken = [...learned(hero)]
    if (this.left(hero) < 1) return false
    if (taken[path] >= talentPaths[hero.type][path].talents.length) return false
    taken[path] += 1
    hero.talents = taken
    return true
  },
  reset: function (hero) {
    hero.talents = [0, 0]
  },
  // Everything the hero's talents give, added up
  perks: function (hero) {
    const perks = {}
    ;(talentPaths[hero.type] || []).forEach((path, i) =>
      path.talents.slice(0, learned(hero)[i]).forEach((talent) =>
        Object.entries(talent).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            perks[key] = (perks[key] || []).concat(value)
          } else if (typeof value === 'number') {
            perks[key] = (perks[key] || 0) + value
          }
        })
      )
    )
    return perks
  },
}
