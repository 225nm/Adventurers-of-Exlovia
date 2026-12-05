// Talents: every hero has three paths, each learned from the top. There are fewer points than talents,
// so two parties end up playing differently.
// Everything but name and description is a perk, and the numbers of all learned talents add up:
//   damage, lowHp (below half HP), fullMp (above half MP), ailing (against foes with ailments or
//   staggered), healthy (against foes above half HP), weak (hitting a weakness), wide (skills that hit
//   all foes): extra damage, as a part of it
//   taken, partyTaken: change in damage taken by the hero or the whole party
//   crit (percent), critDamage (added to the factor), critBurst (Burst gained by critical hits)
//   weakGuard: extra guard lost to weak hits    weakMp: part of max MP regained by weak hits
//   inflict: added chance of ailments           venom: chance of poison from attacks without an ailment
//   heal: stronger healing     cost: change in MP costs
//   counter, dodge, again: chances to strike back, to avoid an attack and to act twice in a row
//   followUp: breaking a guard gives another turn
//   lastStand: survives one deadly blow a battle    angel: the same, once for whoever falls first
//   start, partyStart, defends: statuses at the start of a battle and when defending
//   foeStart: statuses every foe starts with
//   mpTurn, hpTurn: part of max MP and HP regained each turn   killHeal: part of max HP from felling a foe
//   mpShield: part of damage taken that costs half as much MP  arcane: basic attacks are arcane bolts
//   burstGain: the Burst gauge fills faster     burstStart: how full it is at least at the start
//   burstKeep: what Burst moves leave in it     burstGives: statuses they give the party
//   itemPower: stronger items in battle         keepItem: chance not to use them up
//   gold: more gold from battles
//   drainPower: ailments the hero causes drain more   lasting: statuses the hero causes or gives last longer
//   spread: a felled foe's ailments pass to another   killMp: part of max MP from felling a foe
//   leech: part of the damage dealt healed            shieldPower: stronger shields
//   overflow: part of the healing beyond full HP that becomes a shield
//   blessBurst: Burst an ally gains from the hero's blessings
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
          description: 'Do 30% more damage while below half HP',
          lowHp: 0.3,
        },
        {
          name: 'Guardbreaker',
          description: 'Hitting a weakness wears down guard by 1 more',
          weakGuard: 1,
        },
        {
          name: 'Executioner',
          description: 'Do 20% more damage to staggered or ailing foes',
          ailing: 0.2,
        },
        {
          name: 'Relentless',
          description: "Breaking a foe's guard gives you another turn",
          followUp: 1,
        },
      ],
    },
    {
      name: 'Warlord',
      talents: [
        {
          name: 'Battle Lust',
          description: 'Your Burst gauge fills 30% faster',
          burstGain: 0.3,
        },
        {
          name: 'Second Wind',
          description: 'Felling a foe restores 12% of your HP',
          killHeal: 0.12,
        },
        {
          name: 'Vanguard',
          description: 'Start every battle with Power',
          start: ['power'],
        },
        {
          name: 'Rallying Cry',
          description: 'Your Burst move gives the party Power and Protect',
          burstGives: ['power', 'protect'],
        },
        {
          name: 'Endless Fury',
          description: 'Your Burst gauge stays 40% full after a Burst move',
          burstKeep: 40,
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
          description: 'Do 25% more damage when hitting a weakness',
          weak: 0.25,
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
    {
      name: 'Arcanist',
      talents: [
        {
          name: 'Arcane Bolt',
          description: 'Attack with a free bolt of magic, not your staff',
          arcane: 1,
        },
        {
          name: 'Full Well',
          description: 'Do 20% more damage while above half MP',
          fullMp: 0.2,
        },
        {
          name: 'Mana Shield',
          description: 'MP absorbs 35% of the damage you take, at half cost',
          mpShield: 0.35,
        },
        {
          name: 'Stargazer',
          description: 'Start battles with the Burst gauge at least half full',
          burstStart: 50,
        },
        {
          name: 'Echo',
          description: 'A 30% chance to act again after an attack',
          again: 0.3,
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
          description: 'Critical hits are 15% more likely',
          crit: 15,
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
          description: 'Your attacks have a 40% chance to poison',
          venom: 0.4,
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
    {
      name: 'Survivalist',
      talents: [
        {
          name: 'Know-how',
          description: 'Items you use in battle are 50% stronger',
          itemPower: 0.5,
        },
        {
          name: 'Wild Heart',
          description: 'Regain 5% of your HP every turn',
          hpTurn: 0.05,
        },
        {
          name: 'Big Game',
          description: 'Do 25% more damage to foes above half HP',
          healthy: 0.25,
        },
        {
          name: 'Deep Pockets',
          description: 'A 50% chance not to use up an item in battle',
          keepItem: 0.5,
        },
        {
          name: 'Ambush',
          description: 'Every foe starts the battle exposed',
          foeStart: ['expose'],
        },
      ],
    },
  ],
  Warlock: [
    {
      name: 'Affliction',
      talents: [
        {
          name: 'Malice',
          description: 'Ailments you cause drain 30% more',
          drainPower: 0.3,
        },
        {
          name: 'Dread',
          description: 'Your spells cause ailments more often',
          inflict: 0.2,
        },
        {
          name: 'Feast',
          description: 'Do 25% more damage to ailing foes',
          ailing: 0.25,
        },
        {
          name: 'Contagion',
          description: "A felled foe's ailments spread to another",
          spread: 1,
        },
        {
          name: 'Blight',
          description: 'Ailments you cause drain 50% more',
          drainPower: 0.5,
        },
      ],
    },
    {
      name: 'Hexer',
      talents: [
        {
          name: 'Evil Eye',
          description: 'Every foe starts the battle weakened',
          foeStart: ['weaken'],
        },
        {
          name: 'Long Shadow',
          description: 'Ailments you cause last a turn longer',
          lasting: 1,
        },
        {
          name: 'Soul Harvest',
          description: 'Felling a foe restores 10% of your MP',
          killMp: 0.1,
        },
        {
          name: 'Dark Pact',
          description: 'Do 20% more damage while below half HP',
          lowHp: 0.2,
        },
        {
          name: 'Eclipse',
          description: 'Start battles with the Burst gauge at least half full',
          burstStart: 50,
        },
      ],
    },
    {
      name: 'Bloodbound',
      talents: [
        {
          name: 'Leech',
          description: 'Your attacks heal you for 15% of their damage',
          leech: 0.15,
        },
        {
          name: 'Shadow Step',
          description: 'A 15% chance to dodge any attack',
          dodge: 0.15,
        },
        {
          name: 'Unholy Vigor',
          description: 'Regain 4% of your HP every turn',
          hpTurn: 0.04,
        },
        {
          name: 'Deathless',
          description: 'Survive one deadly blow in every battle',
          lastStand: 1,
        },
        {
          name: 'Hunger',
          description: 'A 30% chance to act again after an attack',
          again: 0.3,
        },
      ],
    },
  ],
  Priest: [
    {
      name: 'Mercy',
      talents: [
        {
          name: 'Gentle Hands',
          description: 'Your healing is 30% stronger',
          heal: 0.3,
        },
        {
          name: 'Bulwark',
          description: 'Your shields hold 40% more',
          shieldPower: 0.4,
        },
        {
          name: 'Overflow',
          description: 'Healing past full HP becomes a shield',
          overflow: 1,
        },
        {
          name: 'Wellspring',
          description: 'Regain 5% of your MP every turn',
          mpTurn: 0.05,
        },
        {
          name: 'Miracle',
          description:
            'The first ally to fall in a battle gets back up instead',
          angel: 1,
        },
      ],
    },
    {
      name: 'Zeal',
      talents: [
        {
          name: 'Fervor',
          description: 'Your blessings last a turn longer',
          lasting: 1,
        },
        {
          name: 'Inspire',
          description: 'Blessing an ally fills their Burst gauge',
          blessBurst: 15,
        },
        {
          name: 'Herald',
          description: 'The party starts every battle protected',
          partyStart: ['protect'],
        },
        {
          name: 'Devotion',
          description: 'Your skills cost 20% less MP',
          cost: -0.2,
        },
        {
          name: 'Crusade',
          description: 'The party starts every battle with Power',
          partyStart: ['power'],
        },
      ],
    },
    {
      name: 'Judgment',
      talents: [
        {
          name: 'Holy Fire',
          description: 'Do 15% more damage',
          damage: 0.15,
        },
        {
          name: 'Retribution',
          description:
            'A 40% chance to strike back when a foe hits you up close',
          counter: 0.4,
        },
        {
          name: 'Radiance',
          description: 'Hitting a weakness restores 5% of your MP',
          weakMp: 0.05,
        },
        {
          name: 'Zealot',
          description: 'Do 25% more damage while above half MP',
          fullMp: 0.25,
        },
        {
          name: 'Wrath',
          description: 'Hitting a weakness wears down guard by 1 more',
          weakGuard: 1,
        },
      ],
    },
  ],
}

// What a Mage with the Arcane Bolt talent does instead of hitting with the staff. It has no element, so
// it never finds a weakness
export const arcaneBolt = {
  name: 'Arcane Bolt',
  power: 0.8,
  type: 'magic',
}

const sum = (list) => list.reduce((total, n) => total + n, 0)

export const Talents = {
  // The first point comes at level 2, then one every second level
  points: function (level) {
    return Math.floor(level / 2)
  },
  // How many talents of each path the hero has learned, which is what hero.talents holds. Older saves
  // have fewer paths
  learned: function (hero) {
    return talentPaths[hero.type].map((_, i) => (hero.talents || [])[i] || 0)
  },
  // Points the hero can still spend
  left: function (hero) {
    const all = sum(talentPaths[hero.type].map((path) => path.talents.length))
    const spent = sum(this.learned(hero))
    return Math.min(this.points(hero.level), all) - spent
  },
  // Learns the next talent of a path, returns false if the hero can't
  learn: function (hero, path) {
    const taken = this.learned(hero)
    if (this.left(hero) < 1) return false
    if (taken[path] >= talentPaths[hero.type][path].talents.length) return false
    taken[path] += 1
    hero.talents = taken
    return true
  },
  reset: function (hero) {
    hero.talents = []
  },
  // Everything the hero's talents give, added up
  perks: function (hero) {
    const perks = {}
    const learned = hero.talents || []
    ;(talentPaths[hero.type] || []).forEach((path, i) =>
      path.talents
        .slice(0, learned[i] || 0)
        .forEach((talent) => this.addPerks(perks, talent))
    )
    return perks
  },
  // Adds the perks of a talent or boon to the others
  addPerks: function (perks, source) {
    Object.entries(source).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        perks[key] = (perks[key] || []).concat(value)
      } else if (typeof value === 'number') {
        perks[key] = (perks[key] || 0) + value
      }
    })
  },
}
