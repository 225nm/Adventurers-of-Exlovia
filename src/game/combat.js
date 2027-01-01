// The rules behind a fight that units, items and menus share: what attacks are made of and the
// statuses units can have

// What an attack strikes with. Enemies are weak to some kinds (more damage, and it wears down their
// guard) and resist others. Spells have the kind of their element, weapons that of the hero holding
// them plus any element of their own
export const KINDS = {
  blade: 'Blade',
  arrow: 'Arrow',
  fire: 'Fire',
  ice: 'Ice',
  lightning: 'Lightning',
  light: 'Light',
  dark: 'Dark',
}

export const WEAK_FACTOR = 1.5
export const RESIST_FACTOR = 0.5
export const CRIT_FACTOR = 1.5
export const CRIT_CHANCE = 0.05
// thrown items do this much more damage for every level of the hero, or they'd be useless deeper down
export const ITEM_GROWTH = 0.12

// How much each thing a hero does fills their Burst gauge, which is full at 100. hurt is for losing all
// their HP, smaller wounds give a part of it
export const BURST = { hit: 5, weak: 7, stagger: 10, support: 5, hurt: 60 }

// Statuses last for a number of the unit's own turns.
// attack, taken and speed multiply damage dealt, damage taken and speed. drain and heal are the part
// of the max HP lost or regained each turn. skip loses the turn
export const STATUSES = {
  poison: {
    name: 'Poison',
    verb: 'is poisoned',
    turns: 3,
    drain: 0.08,
    bad: true,
  },
  burn: { name: 'Burn', verb: 'is burning', turns: 2, drain: 0.1, bad: true },
  chill: { name: 'Chill', verb: 'is slowed', turns: 3, speed: 0.5, bad: true },
  stun: { name: 'Stun', verb: 'is stunned', turns: 1, skip: true, bad: true },
  weaken: {
    name: 'Weaken',
    verb: 'is weakened',
    turns: 3,
    attack: 0.7,
    bad: true,
  },
  expose: {
    name: 'Expose',
    verb: 'is exposed',
    turns: 3,
    taken: 1.3,
    bad: true,
  },
  // an enemy whose guard is broken loses its next turn and takes more damage until the one after
  stagger: {
    name: 'Stagger',
    verb: 'is staggered',
    turns: 1,
    skip: true,
    taken: 1.5,
  },
  power: { name: 'Power', verb: 'grows stronger', turns: 3, attack: 1.3 },
  protect: { name: 'Protect', verb: 'is protected', turns: 3, taken: 0.65 },
  haste: { name: 'Haste', verb: 'speeds up', turns: 3, speed: 1.6 },
  regen: { name: 'Regen', verb: 'is recovering', turns: 3, heal: 0.1 },
  // the Druid's heals over time (hot): each turn they heal what they were cast with (statusPower),
  // and Bloom heals that many times more (burst) when it ends
  renew: { name: 'Renew', verb: 'is renewed', turns: 3, hot: true },
  bloom: { name: 'Bloom', verb: 'blooms', turns: 3, hot: true, burst: 3 },
  // from the Shaman's Stone Totem, given again each round while it stands
  stoneskin: { name: 'Stoneskin', verb: 'hardens', turns: 1, taken: 0.75 },
  curse: {
    name: 'Curse',
    verb: 'is cursed',
    turns: 4,
    drain: 0.06,
    bad: true,
  },
  // no skills, and anything being prepared is lost
  silence: { name: 'Silence', verb: 'is silenced', turns: 2, bad: true },
  // a barrier that takes the blows until it breaks (Unit.shield)
  shield: { name: 'Shield', verb: 'is shielded', turns: 3 },
  // ailments can't take hold
  grace: { name: 'Grace', verb: 'is in grace', turns: 3 },
  // a knight takes the blows meant for this hero (Unit.coveredBy)
  cover: { name: 'Cover', verb: 'is covered', turns: 3 },
  // foes attack this hero
  provoke: { name: 'Provoke', verb: 'provokes the foes', turns: 2, taken: 0.8 },
  // until the hero's next turn
  defend: { name: 'Defend', verb: 'defends', turns: 0, taken: 0.5 },
}

// What an item does when it is used, in the form of a skill. Items that don't hurt anyone support an ally
export const itemAction = (item) => ({
  ...item,
  type: item.type || 'support',
  target: item.target || 'ally',
})

// The kinds an attack strikes with, skill is left out for basic attacks. The Paladin's Holy Arms talent
// adds light to their weapon's blows
export const attackKinds = (attacker, skill) =>
  skill && skill.type === 'magic'
    ? [skill.element].filter(Boolean)
    : [
        attacker.weaponKind,
        (skill && skill.element) || attacker.weaponElement,
        (attacker.perks || {}).holyArms && !(skill && skill.fixed) && 'light',
      ].filter((kind, i, all) => kind && all.indexOf(kind) === i)

const SPELL_KINDS = ['fire', 'ice', 'lightning', 'light', 'dark']
// A prism spell (the Mage's Spectrum) takes the element its target is weak to, if it has one
export const aimSkill = (skill, target) => {
  if (!skill || !skill.prism || !target) return skill
  const element = SPELL_KINDS.find((kind) => target.weak.includes(kind))
  return element ? { ...skill, element } : skill
}
