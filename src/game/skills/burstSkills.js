// Each hero's signature move, free to use once their Burst gauge is full (see BURST in combat.js).
// pierce wears down a foe's guard even without hitting a weakness
export const burstSkills = {
  Warrior: {
    name: 'Titan Cleave',
    description: 'Smashes through any guard',
    power: 3.6,
    type: 'physical',
    pierce: true,
    breaks: 4,
    burst: true,
    levelReq: 1,
  },
  Mage: {
    name: 'Starfall',
    description: 'Stars rain on every foe',
    power: 2.6,
    target: 'all',
    type: 'magic',
    pierce: true,
    breaks: 2,
    burst: true,
    levelReq: 1,
  },
  Ranger: {
    name: 'Eagle Storm',
    description: 'A critical hit on every foe',
    power: 1.5,
    target: 'all',
    type: 'physical',
    crit: 100,
    burst: true,
    levelReq: 1,
  },
}
