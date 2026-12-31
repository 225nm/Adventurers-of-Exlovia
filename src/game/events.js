import { seededRandom } from './art/world'
import { Run } from './run'
import { Loot } from './loot'
import { Party } from './party'
import { Progression } from './progression'
import { Town } from './town'
import { FORGE_MAX } from './gold'

// Wayside events: someone or something the party comes across on the map, marked by a lantern. Each
// asks the party to choose (EventScene), and every choice is a trade: HP for treasure, gold for a
// gamble, a Potion for renown. Leaving is always a choice too.
//
// An event: { key, name, text, choices }. A choice: { label, info, can, apply }, where info and can
// take the context { registry, inventory, floor } (can returns why not, or nothing when it can be
// chosen) and apply does it and returns what to tell the player, or { text, fight } to start a battle
// once the player has read it: fight is { elite } (a battle with the area's foes, elite or not). The same spot always holds the same
// event (Events.at), and the party meets each kind at most once a run while there are others.

// Gold amounts grow with the floor
const cost = (base, perFloor) => (floor) => base + perFloor * floor
const party = ({ registry }) => registry.get('partyData')
const living = (ctx) => party(ctx).filter((hero) => hero.hp > 0)
const gold = ({ registry }) => registry.get('gold') || 0
const pay = ({ registry }, amount) =>
  registry.set('gold', Math.max(0, (registry.get('gold') || 0) - amount))
const needGold = (amount) => (ctx) =>
  gold(ctx) < amount(ctx.floor) ? 'Not enough gold' : null
// every hero loses that part of their max HP, but never the last of it
const hurt = (ctx, part) =>
  party(ctx).forEach((hero) => {
    if (hero.hp > 0) {
      hero.hp = Math.max(1, hero.hp - Math.ceil(hero.maxHp * part))
    }
  })
const restore = (ctx, part) =>
  living(ctx).forEach((hero) => {
    hero.hp = Math.min(hero.maxHp, hero.hp + Math.ceil(hero.maxHp * part))
    hero.mp = Math.min(hero.maxMp, hero.mp + Math.ceil(hero.maxMp * part))
  })
// XP as a part of what each hero needs for their next level. Returns who leveled up
const teach = (ctx, part) =>
  party(ctx)
    .filter(
      (hero) =>
        Party.gainXp(
          hero,
          Progression.xpToNext(hero.level) * part,
          Progression.xpToNext
        ) > 0
    )
    .map((hero) => hero.type)
const leveled = (types) =>
  types.length ? `\n${types.join(' and ')} grew a level!` : ''
const boon = (ctx) => {
  const found = Run.randomBoon(ctx.registry)
  return found ? `The party gains the boon ${found.name}!` : 'Nothing happens'
}
const give = (ctx, name, qty = 1) => {
  ctx.inventory.addItem(name, qty)
  return qty > 1 ? `${name} x${qty}` : name
}

const lift = (ctx) => {
  const lifted = Run.liftBane(ctx.registry)
  return lifted ? `The bane ${lifted} lifts` : 'Nothing happens'
}
const curse = (ctx) => {
  const bane = Run.addBane(ctx.registry)
  return bane ? `A bane falls on the party: ${bane.name}` : ''
}
const noBane = ({ registry }) =>
  (Run.of(registry).banes || []).length ? null : 'No bane to lift'
const has =
  (name) =>
  ({ inventory }) =>
    inventory.items.some((item) => item.name === name) ? null : `No ${name}`

const BET = cost(20, 10)
const LOOT = cost(30, 12)
const REWARD = cost(40, 15)
const IDOL = cost(60, 20)
const CURIO = cost(50, 15)
const SUPPLIES = cost(25, 8)
const WISH = cost(25, 10)
const ALMS = cost(20, 6)
const OFFERING = cost(70, 25)

export const EVENTS = [
  {
    key: 'spring',
    name: 'Healing Spring',
    text: 'Clear water bubbles up between mossy stones.',
    choices: [
      {
        label: 'Drink',
        info: () => 'Restore 40% of HP and MP',
        apply: (ctx) => {
          restore(ctx, 0.4)
          return 'The cool water restores the party'
        },
      },
      {
        label: 'Fill flasks',
        info: ({ floor }) =>
          floor >= 4 ? 'Take a Hi-Potion' : 'Take 2 Potions',
        apply: (ctx) =>
          `Got ${ctx.floor >= 4 ? give(ctx, 'Hi-Potion') : give(ctx, 'Potion', 2)}`,
      },
      {
        label: 'Bathe',
        info: () => 'Wash away the oldest bane',
        can: noBane,
        apply: lift,
      },
    ],
  },
  {
    key: 'cursedChest',
    name: 'Chained Chest',
    text: 'A chest bound in black chains hums softly.',
    choices: [
      {
        label: 'Break chains',
        info: () => 'Fine gear, but everyone loses 15% HP',
        apply: (ctx) => {
          hurt(ctx, 0.15)
          return `The chains lash out as they break!\nGot ${give(ctx, Loot.rollGear(ctx.floor + 4))}`
        },
      },
    ],
  },
  {
    key: 'altar',
    name: 'Blood Altar',
    text: 'A red stone altar waits for an offering.',
    choices: [
      {
        label: 'Offer blood',
        info: () => 'A random boon, everyone loses 25% HP',
        apply: (ctx) => {
          hurt(ctx, 0.25)
          return boon(ctx)
        },
      },
      {
        label: 'Offer gold',
        info: ({ floor }) => `A random boon for ${OFFERING(floor)} gold`,
        can: needGold(OFFERING),
        apply: (ctx) => {
          pay(ctx, OFFERING(ctx.floor))
          return boon(ctx)
        },
      },
    ],
  },
  {
    key: 'peddler',
    name: 'Wandering Peddler',
    text: 'A cloaked trader rests by the path, pack wide open.',
    choices: [
      {
        label: 'Buy a curio',
        info: ({ floor }) => `Unknown gear for ${CURIO(floor)} gold`,
        can: needGold(CURIO),
        apply: (ctx) => {
          pay(ctx, CURIO(ctx.floor))
          return `Got ${give(ctx, Loot.rollGear(ctx.floor + 2))}`
        },
      },
      {
        label: 'Buy supplies',
        info: ({ floor }) =>
          `2 Potions and an Elixir for ${SUPPLIES(floor)} gold`,
        can: needGold(SUPPLIES),
        apply: (ctx) => {
          pay(ctx, SUPPLIES(ctx.floor))
          give(ctx, 'Potion', 2)
          return `Got Potion x2 and ${give(ctx, 'Elixir')}`
        },
      },
    ],
  },
  {
    key: 'dice',
    name: 'Dice by the Fire',
    text: 'Grinning rogues invite the party to a game of dice.',
    choices: [
      {
        label: 'Play',
        info: ({ floor }) => `Bet ${BET(floor)} gold: win double or lose it`,
        can: needGold(BET),
        apply: (ctx) => {
          const bet = BET(ctx.floor)
          if (Math.random() < 0.5) {
            pay(ctx, -bet)
            return `Sixes! The party wins ${bet} gold`
          }
          pay(ctx, bet)
          return `Snake eyes. The party loses ${bet} gold`
        },
      },
      {
        label: 'High stakes',
        info: ({ floor }) => `Bet ${BET(floor) * 3}: a 40% chance to triple it`,
        can: (ctx) =>
          gold(ctx) < BET(ctx.floor) * 3 ? 'Not enough gold' : null,
        apply: (ctx) => {
          const bet = BET(ctx.floor) * 3
          if (Math.random() < 0.4) {
            pay(ctx, -bet * 2)
            return `What luck! The party wins ${bet * 2} gold`
          }
          pay(ctx, bet)
          return `The rogues laugh. The party loses ${bet} gold`
        },
      },
    ],
  },
  {
    key: 'veteran',
    name: 'Old Veteran',
    text: 'A scarred old warrior offers to teach what she knows.',
    choices: [
      {
        label: 'Spar',
        info: () => 'Much XP, but everyone loses 20% HP',
        apply: (ctx) => {
          hurt(ctx, 0.2)
          return `A hard lesson, well learned${leveled(teach(ctx, 0.45))}`
        },
      },
      {
        label: 'Listen',
        info: () => 'Some XP from her stories',
        apply: (ctx) => `Her tales go on for hours${leveled(teach(ctx, 0.18))}`,
      },
    ],
  },
  {
    key: 'anvil',
    name: 'Ember Anvil',
    text: 'An old forge in the ruins still glows with heat.',
    choices: ['weapon', 'armor'].map((slot) => ({
      label: `Temper ${slot}`,
      info: () => `Forge the least forged ${slot} once, for free`,
      can: (ctx) =>
        party(ctx).every((hero) => hero.forge[slot] >= FORGE_MAX)
          ? 'Everything is forged already'
          : null,
      apply: (ctx) => {
        const hero = [...party(ctx)].sort(
          (a, b) => a.forge[slot] - b.forge[slot]
        )[0]
        hero.forge = { ...hero.forge, [slot]: hero.forge[slot] + 1 }
        return `${hero.type}'s ${slot} is now +${hero.forge[slot]}`
      },
    })),
  },
  {
    key: 'traveler',
    name: 'Lost Traveler',
    text: 'A weary traveler asks for help on the way home.',
    choices: [
      {
        label: 'Give a Potion',
        info: () => 'Lose a Potion, the town hears of it',
        can: ({ inventory }) =>
          inventory.items.some(({ name }) => name === 'Potion')
            ? null
            : 'No Potion to give',
        apply: (ctx) => {
          ctx.inventory.removeItem('Potion', 1)
          const renown = Town.earn(ctx.registry, 8 + 2 * ctx.floor)
          return `The traveler thanks you. +${renown} renown`
        },
      },
      {
        label: 'Give gold',
        info: ({ floor }) => `${ALMS(floor)} gold, the town hears of it`,
        can: needGold(ALMS),
        apply: (ctx) => {
          pay(ctx, ALMS(ctx.floor))
          const renown = Town.earn(ctx.registry, 8 + 2 * ctx.floor)
          return `The traveler thanks you. +${renown} renown`
        },
      },
    ],
  },
  {
    key: 'pool',
    name: 'Starlit Pool',
    text: 'Coins glitter at the bottom of a still, starlit pool.',
    choices: [
      {
        label: 'Make a wish',
        info: ({ floor }) => `Toss ${WISH(floor)} gold and hope`,
        can: needGold(WISH),
        apply: (ctx) => {
          pay(ctx, WISH(ctx.floor))
          const roll = Math.random()
          if (roll < 0.3) return boon(ctx)
          if (roll < 0.65) {
            restore(ctx, 1)
            return 'The water glows: the party is fully restored'
          }
          return 'The ripples fade. Nothing happens'
        },
      },
    ],
  },
  {
    key: 'bandits',
    name: 'Bandit Camp',
    text: 'Bandits doze around a fire, their loot piled high.',
    choices: [
      {
        label: 'Raid',
        info: () => 'Fight their elite leader for a boon',
        apply: () => ({
          text: 'The party charges into the camp!',
          fight: { elite: true },
        }),
      },
      {
        label: 'Sneak in',
        info: ({ floor }) => `Steal about ${LOOT(floor)} gold, if no one wakes`,
        apply: (ctx) => {
          if (Math.random() < 0.6) {
            const loot = LOOT(ctx.floor)
            pay(ctx, -loot)
            return `Not a sound. The party slips away with ${loot} gold`
          }
          return { text: 'A twig snaps. The bandits wake!', fight: {} }
        },
      },
    ],
  },
  {
    key: 'caravan',
    name: 'Caravan Ambush',
    text: 'Monsters circle a merchant caravan, which cries for help.',
    choices: [
      {
        label: 'Help them',
        info: ({ floor }) =>
          `Fight, and the merchants pay ${REWARD(floor)} gold`,
        apply: (ctx) => {
          pay(ctx, -REWARD(ctx.floor))
          return {
            text: `The merchants throw you a purse of ${REWARD(ctx.floor)} gold. To arms!`,
            fight: {},
          }
        },
      },
    ],
  },
  {
    key: 'idol',
    name: 'Cursed Idol',
    text: 'A golden idol grins from a mossy plinth.',
    choices: [
      {
        label: 'Take it',
        info: ({ floor }) => `Sell it for ${IDOL(floor)} gold, but take a bane`,
        apply: (ctx) => {
          pay(ctx, -IDOL(ctx.floor))
          return `The idol is worth ${IDOL(ctx.floor)} gold.\n${curse(ctx)}`
        },
      },
      {
        label: 'Smash it',
        info: () => 'Breaking it lifts the oldest bane',
        can: noBane,
        apply: lift,
      },
    ],
  },
  {
    key: 'library',
    name: 'Ruined Library',
    text: 'Old books lie scattered under a broken roof.',
    choices: [
      {
        label: 'Study',
        info: () => 'The hero lowest in level gains a level',
        apply: (ctx) => {
          const hero = [...party(ctx)].sort((a, b) => a.level - b.level)[0]
          const needed = Progression.xpToNext(hero.level) - (hero.xp || 0)
          Party.gainXp(hero, needed, Progression.xpToNext)
          return `${hero.type} learns much and reaches level ${hero.level}!`
        },
      },
      {
        label: 'Take scrolls',
        info: () => 'Two scrolls of fire and frost',
        apply: (ctx) =>
          `Got ${give(ctx, 'Fire Bomb')} and ${give(ctx, 'Frost Bomb')}`,
      },
    ],
  },
  {
    key: 'knight',
    name: 'Wounded Knight',
    text: 'A wounded knight leans on her shield by the road.',
    choices: [
      {
        label: 'Give a Potion',
        info: () => 'She gives you her spare gear',
        can: has('Potion'),
        apply: (ctx) => {
          ctx.inventory.removeItem('Potion', 1)
          return `She thanks you with her spare gear.\nGot ${give(ctx, Loot.rollGear(ctx.floor + 3))}`
        },
      },
    ],
  },
  {
    key: 'wheel',
    name: 'Wheel of Fate',
    text: 'A great stone wheel stands alone, carved with stars and thorns.',
    choices: [
      {
        label: 'Spin it',
        info: () => 'Even odds of a boon or a bane',
        apply: (ctx) =>
          Math.random() < 0.5
            ? `It stops on a star! ${boon(ctx)}`
            : `It stops on a thorn! ${curse(ctx)}`,
      },
    ],
  },
]

export const Events = {
  // The event at one of the area's lanterns. The area's events are drawn when they are first asked for
  // and kept with it, events the party hasn't met on this run first
  at: function (run, area, id) {
    if (!area.eventKeys) {
      const random = seededRandom(area.seed + 11)
      const seen = run.events || []
      const order = EVENTS.map((event) => [
        random() + (seen.includes(event.key) ? 1 : 0),
        event.key,
      ])
        .sort((a, b) => a[0] - b[0])
        .map(([, key]) => key)
      area.eventKeys = order.slice(0, area.events || 0)
      run.events = [...seen, ...area.eventKeys]
    }
    return EVENTS.find((event) => event.key === area.eventKeys[id])
  },
}
