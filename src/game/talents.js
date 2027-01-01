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
//   scorch: the same for burn                   execute: extra damage to foes below a third of their HP
//   momentum: extra damage for every attack that has landed this battle (up to 5)
//   frostbite: extra damage to chilled foes     holyArms: weapon blows strike with light as well
//   armorStrike: part of defense added to physical damage   ramp: each blow of a skill with hits is that
//   part stronger than the one before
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
//   petPower, petTwice, petExpose: the Beastmaster's hound bites harder, may bite twice, and may expose
//   bloodCost: change in the HP blood skills cost     combo: more blows for skills that strike several times
//   totemPower, totemRounds, totemMax: the Shaman's totems are stronger, stand longer, and more can stand
//   totemStart: totems planted at the start of a battle
//   only from pacts (see boons.js): shock, burstBurn, pyre, anvil, thundersnow, defendCure, dread, rime,
//   burstHeal, chain, defendBurst, harvest, shieldStart, reflect
//   hotPower: stronger heals over time   hotCure: heals over time cure ailments   bloomPower: blooms open
//   stronger   evergreen: the party starts every battle with a Renew of this times the hero's magic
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
        {
          name: 'Onslaught',
          description: 'Each attack that lands adds 3% damage, up to 15%',
          momentum: 0.03,
        },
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
          name: 'Kill Zone',
          description: 'Do 30% more damage to foes below a third of their HP',
          execute: 0.3,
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
          description: 'Your attacks have a 30% chance to burn',
          scorch: 0.3,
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
  Knight: [
    {
      name: 'Bastion',
      talents: [
        {
          name: 'Plate Mastery',
          description: 'Take 8% less damage',
          taken: -0.08,
        },
        {
          name: 'Stalwart',
          description: 'Defending also gives Regen',
          defends: ['regen'],
        },
        {
          name: 'Sentinel',
          description: 'The party takes 5% less damage',
          partyTaken: -0.05,
        },
        {
          name: 'Unbreakable',
          description: 'Survive one deadly blow a battle',
          lastStand: 1,
        },
        {
          name: 'Iron Will',
          description: 'Regain 5% of your HP every turn',
          hpTurn: 0.05,
        },
      ],
    },
    {
      name: 'Vanguard',
      talents: [
        {
          name: 'Shield Weight',
          description: 'Half your defense adds to your physical damage',
          armorStrike: 0.5,
        },
        {
          name: 'Shield Slam',
          description: 'Your stuns and ailments are 15% more likely',
          inflict: 0.15,
        },
        {
          name: 'Counterblow',
          description:
            'A 35% chance to strike back when a foe hits you up close',
          counter: 0.35,
        },
        {
          name: 'Breaker',
          description: 'Hitting a weakness wears down guard by 1 more',
          weakGuard: 1,
        },
        {
          name: 'Juggernaut',
          description: '25% more damage to foes above half HP',
          healthy: 0.25,
        },
      ],
    },
    {
      name: 'Oath',
      talents: [
        {
          name: 'Watchful',
          description: 'Start every battle protected',
          start: ['protect'],
        },
        {
          name: 'Steady Breath',
          description: 'Regain 4% of your MP every turn',
          mpTurn: 0.04,
        },
        {
          name: 'Resolve',
          description: 'Your Burst gauge fills 30% faster',
          burstGain: 0.3,
        },
        {
          name: 'Shield Oath',
          description: 'Your shields hold 40% more',
          shieldPower: 0.4,
        },
        {
          name: 'Ever Ready',
          description: 'Your Burst gauge starts battles 30% full',
          burstStart: 30,
        },
      ],
    },
  ],
  Paladin: [
    {
      name: 'Light',
      talents: [
        {
          name: 'Blessed Hands',
          description: 'Your healing is 25% stronger',
          heal: 0.25,
        },
        {
          name: 'Devotion',
          description: 'Your skills cost 15% less MP',
          cost: -0.15,
        },
        {
          name: 'Beacon',
          description: 'Healing past full HP becomes a shield',
          overflow: 1,
        },
        {
          name: 'Dawn Grace',
          description: 'The party starts every battle regenerating',
          partyStart: ['regen'],
        },
        {
          name: 'Martyr',
          description:
            'The first ally to fall in a battle gets back up instead',
          angel: 1,
        },
      ],
    },
    {
      name: 'Retribution',
      talents: [
        {
          name: 'Holy Arms',
          description: 'Your weapon strikes with light, and 5% harder',
          holyArms: 1,
          damage: 0.05,
        },
        {
          name: 'Sacred Edge',
          description: '20% more damage when hitting a weakness',
          weak: 0.2,
        },
        {
          name: 'Righteous',
          description: 'Felling a foe restores 10% of your HP',
          killHeal: 0.1,
        },
        {
          name: 'Crusader',
          description: 'Critical hits are 10% more likely',
          crit: 10,
        },
        {
          name: 'Final Verdict',
          description: '25% more damage to staggered or ailing foes',
          ailing: 0.25,
        },
      ],
    },
    {
      name: 'Protection',
      talents: [
        {
          name: 'Faith Armor',
          description: 'Take 10% less damage',
          taken: -0.1,
        },
        {
          name: 'Holy Bulwark',
          description: 'Your shields hold 40% more',
          shieldPower: 0.4,
        },
        {
          name: 'Aura Mastery',
          description: 'The party takes another 5% less damage',
          partyTaken: -0.05,
        },
        {
          name: 'Retaliate',
          description:
            'A 30% chance to strike back when a foe hits you up close',
          counter: 0.3,
        },
        {
          name: 'Guardian',
          description: 'Survive one deadly blow a battle',
          lastStand: 1,
        },
      ],
    },
  ],
  'Death Knight': [
    {
      name: 'Blood',
      talents: [
        {
          name: 'Bloodlust',
          description: 'Heal 6% more of the damage you deal',
          leech: 0.06,
        },
        {
          name: 'Iron Blood',
          description: 'Blood skills cost 30% less HP',
          bloodCost: -0.3,
        },
        {
          name: 'Vampiric',
          description: 'Felling a foe restores 12% of your HP',
          killHeal: 0.12,
        },
        {
          name: 'Undying',
          description: 'Survive one deadly blow a battle',
          lastStand: 1,
        },
        {
          name: 'Blood Frenzy',
          description: 'Do 30% more damage while below half HP',
          lowHp: 0.3,
        },
      ],
    },
    {
      name: 'Frost',
      talents: [
        {
          name: 'Rime',
          description: 'Your ailments are 15% more likely',
          inflict: 0.15,
        },
        {
          name: 'Frozen Heart',
          description: 'Every foe starts battles chilled',
          foeStart: ['chill'],
        },
        {
          name: 'Shatter Ice',
          description: '20% more damage when hitting a weakness',
          weak: 0.2,
        },
        {
          name: 'Icy Talons',
          description: 'A 10% chance to act twice in a row',
          again: 0.1,
        },
        {
          name: 'Deathchill',
          description: '30% more damage to staggered or ailing foes',
          ailing: 0.3,
        },
      ],
    },
    {
      name: 'Unholy',
      talents: [
        {
          name: 'Frostbite',
          description: 'Do 25% more damage to chilled foes',
          frostbite: 0.25,
        },
        {
          name: 'Plaguebringer',
          description: 'Attacks have a 25% chance to poison',
          venom: 0.25,
        },
        {
          name: 'Festering',
          description: 'Your ailments drain 50% more',
          drainPower: 0.5,
        },
        {
          name: 'Contagion',
          description: "A felled foe's ailments pass to another",
          spread: 1,
        },
        {
          name: 'Soul Feast',
          description: 'Felling a foe restores 15% of your MP',
          killMp: 0.15,
        },
      ],
    },
  ],
  Monk: [
    {
      name: 'Fist',
      talents: [
        {
          name: 'Crescendo',
          description: 'Each blow of a combo is 10% stronger than the last',
          ramp: 0.1,
        },
        {
          name: 'Combo',
          description: 'Skills with several blows strike once more',
          combo: 1,
        },
        {
          name: 'Weak Point',
          description: 'Hitting a weakness wears down guard by 1 more',
          weakGuard: 1,
        },
        {
          name: 'Momentum',
          description: 'A 12% chance to act twice in a row',
          again: 0.12,
        },
        {
          name: 'Perfect Form',
          description: 'Critical hits are 15% more likely',
          crit: 15,
        },
      ],
    },
    {
      name: 'Wind',
      talents: [
        {
          name: 'Light Step',
          description: 'Dodge 6% more of the attacks',
          dodge: 0.06,
        },
        {
          name: 'Counter',
          description:
            'A 35% chance to strike back when a foe hits you up close',
          counter: 0.35,
        },
        {
          name: 'Flowing',
          description: 'Defending also quickens you',
          defends: ['haste'],
        },
        {
          name: 'Gale',
          description: 'Your Burst gauge fills 30% faster',
          burstGain: 0.3,
        },
        {
          name: 'Untouchable',
          description: 'Dodge another 8% of the attacks',
          dodge: 0.08,
        },
      ],
    },
    {
      name: 'Spirit',
      talents: [
        {
          name: 'Meditation',
          description: 'Regain 5% of your MP every turn',
          mpTurn: 0.05,
        },
        {
          name: 'Inner Fire',
          description: 'Do 20% more damage while above half MP',
          fullMp: 0.2,
        },
        {
          name: 'Chi Flow',
          description: 'Start every battle regenerating',
          start: ['regen'],
        },
        {
          name: 'Serenity',
          description: 'Regain 4% of your HP every turn',
          hpTurn: 0.04,
        },
        {
          name: 'Enlightened',
          description: 'Your Burst gauge starts battles 40% full',
          burstStart: 40,
        },
      ],
    },
  ],
  Beastmaster: [
    {
      name: 'Hound',
      talents: [
        {
          name: 'Well Fed',
          description: 'Your hound bites 25% harder',
          petPower: 0.25,
        },
        {
          name: 'Pack Tactics',
          description: 'A 25% chance your hound bites twice',
          petTwice: 0.25,
        },
        {
          name: 'Savage Bite',
          description: "A 30% chance your hound's bites expose foes",
          petExpose: 0.3,
        },
        {
          name: 'Alpha',
          description: 'Your hound bites another 35% harder',
          petPower: 0.35,
        },
        {
          name: 'Loyal Guard',
          description:
            'Your hound guards the party: everyone takes 5% less damage',
          partyTaken: -0.05,
        },
      ],
    },
    {
      name: 'Hunter',
      talents: [
        {
          name: 'Tracker',
          description: '20% more damage to foes above half HP',
          healthy: 0.2,
        },
        {
          name: 'Keen Eye',
          description: 'Critical hits are 10% more likely',
          crit: 10,
        },
        {
          name: 'Trapper',
          description: 'Your ailments are 20% more likely',
          inflict: 0.2,
        },
        {
          name: 'Predator',
          description: '25% more damage to staggered or ailing foes',
          ailing: 0.25,
        },
        {
          name: 'Apex',
          description: 'Felling a foe restores 10% of your HP',
          killHeal: 0.1,
        },
      ],
    },
    {
      name: 'Wild',
      talents: [
        {
          name: 'Thick Hide',
          description: 'Take 8% less damage',
          taken: -0.08,
        },
        {
          name: 'Wild Heart',
          description: 'Regain 4% of your HP every turn',
          hpTurn: 0.04,
        },
        {
          name: 'Call of Pack',
          description: 'Your Burst gauge fills 30% faster',
          burstGain: 0.3,
        },
        {
          name: 'Feral Sense',
          description: 'Dodge 8% of the attacks',
          dodge: 0.08,
        },
        {
          name: "Nature's Bond",
          description: 'The party starts every battle regenerating',
          partyStart: ['regen'],
        },
      ],
    },
  ],
  Shaman: [
    {
      name: 'Earthcaller',
      talents: [
        {
          name: 'Carved Spirits',
          description: 'Your totems are 30% stronger',
          totemPower: 0.3,
        },
        {
          name: 'Deep Roots',
          description: 'Your totems stand a round longer',
          totemRounds: 1,
        },
        {
          name: 'Spirit Tide',
          description: 'Regain 4% of your MP every turn',
          mpTurn: 0.04,
        },
        {
          name: 'Totem Circle',
          description: 'Keep three totems instead of two',
          totemMax: 1,
        },
        {
          name: 'Ancestral Ground',
          description: 'Every battle starts with a Spring Totem',
          totemStart: ['spring'],
        },
      ],
    },
    {
      name: 'Stormcaller',
      talents: [
        {
          name: 'Overcharge',
          description: 'Hitting a weakness does 25% more damage',
          weak: 0.25,
        },
        {
          name: 'Static',
          description: 'Your ailments are 15% more likely to take hold',
          inflict: 0.15,
        },
        {
          name: 'Gathering Storm',
          description: 'Skills that hit every foe do 20% more damage',
          wide: 0.2,
        },
        {
          name: 'Conductor',
          description: '10% more critical hits',
          crit: 10,
        },
        {
          name: 'Eye of the Storm',
          description: 'A 12% chance to act again right away',
          again: 0.12,
        },
      ],
    },
    {
      name: 'Spiritwalker',
      talents: [
        {
          name: 'Gentle Rain',
          description: 'Your healing is 25% stronger',
          heal: 0.25,
        },
        {
          name: 'Spirit Link',
          description: 'The party takes 6% less damage',
          partyTaken: -0.06,
        },
        {
          name: 'Ancestral Vigor',
          description: 'Regain 3% of your HP every turn',
          hpTurn: 0.03,
        },
        {
          name: 'Tide Caller',
          description: 'Your skills cost 15% less MP',
          cost: -0.15,
        },
        {
          name: 'Spirit Guard',
          description: 'Survive one deadly blow each battle',
          lastStand: 1,
        },
      ],
    },
  ],
  Druid: [
    {
      name: 'Grove',
      talents: [
        {
          name: 'Verdant',
          description: 'Your heals over time are 30% stronger',
          hotPower: 0.3,
        },
        {
          name: 'Old Growth',
          description: 'What you give lasts a turn longer',
          lasting: 1,
        },
        {
          name: 'Cleansing Bloom',
          description: 'Your heals over time cure ailments',
          hotCure: 1,
        },
        {
          name: 'Wild Bloom',
          description: 'Your blooms open 50% stronger',
          bloomPower: 0.5,
        },
        {
          name: 'Evergreen',
          description: 'The party starts every battle renewed',
          evergreen: 0.8,
        },
      ],
    },
    {
      name: 'Wildheart',
      talents: [
        {
          name: 'Thornhide',
          description: 'A 35% chance to strike back when hit up close',
          counter: 0.35,
        },
        {
          name: 'Wild Venom',
          description: 'Your attacks have a 30% chance to poison',
          venom: 0.3,
        },
        {
          name: 'Moon Fury',
          description: '20% more damage to foes with ailments',
          ailing: 0.2,
        },
        {
          name: 'Deep Rot',
          description: 'Your ailments drain 30% more',
          drainPower: 0.3,
        },
        {
          name: 'Wild Echo',
          description: 'A 12% chance to act again right away',
          again: 0.12,
        },
      ],
    },
    {
      name: 'Ancient',
      talents: [
        {
          name: 'Barkhide',
          description: 'You take 12% less damage',
          taken: -0.12,
        },
        {
          name: 'Regrowth',
          description: 'Regain 4% of your HP every turn',
          hpTurn: 0.04,
        },
        {
          name: 'Kinship',
          description: 'The party takes 6% less damage',
          partyTaken: -0.06,
        },
        {
          name: 'Serenity',
          description: 'Your skills cost 20% less MP',
          cost: -0.2,
        },
        {
          name: 'Heartwood',
          description: 'Survive one deadly blow each battle',
          lastStand: 1,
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
