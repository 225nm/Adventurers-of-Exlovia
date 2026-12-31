// Banes: curses on the party for the rest of the run, from wayside events (see events.js) that take
// a risk. Like boons, everything but name and description is a perk (see talents.js), here working
// against the party. Beating a boss lifts the oldest bane, and some events can lift one too
export const banes = [
  {
    name: 'Brittle Bones',
    description: 'Everyone takes 10% more damage',
    taken: 0.1,
  },
  {
    name: 'Dull Edge',
    description: 'Everyone does 10% less damage',
    damage: -0.1,
  },
  {
    name: 'Thin Blood',
    description: 'Healing skills are 25% weaker',
    heal: -0.25,
  },
  {
    name: 'Mana Leak',
    description: 'Skills cost 20% more MP',
    cost: 0.2,
  },
  {
    name: 'Bold Foes',
    description: 'Every foe starts battles with Power',
    foeStart: ['power'],
  },
  {
    name: 'Leaden Limbs',
    description: 'Everyone starts battles chilled',
    start: ['chill'],
  },
  {
    name: 'Hexed Purse',
    description: '40% less gold from battles',
    gold: -0.4,
  },
]

export const baneNamed = (name) => banes.find((bane) => bane.name === name)
