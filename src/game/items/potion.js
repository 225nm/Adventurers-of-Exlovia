// tier decides from which floor an item can be found, see loot.js. Items work like support skills: healValue,
// manaValue, healPart, cures, revive, gives and target (one ally if left out). use: 'battle' or 'world'
// for items that only work there
export const Potion = {
  name: 'Potion',
  description: 'Restores 40 HP',
  healValue: 40,
  tier: 1,
}

export const HiPotion = {
  name: 'Hi-Potion',
  description: 'Restores 120 HP',
  healValue: 120,
  tier: 2,
}

export const XPotion = {
  name: 'X-Potion',
  description: 'Restores all HP',
  healPart: 1,
  tier: 3,
}

export const Antidote = {
  name: 'Antidote',
  description: 'Cures every ailment',
  cures: true,
  use: 'battle',
  tier: 1,
}

export const PhoenixPlume = {
  name: 'Phoenix Plume',
  price: 60,
  description: 'Revives a fallen ally',
  revive: 0.5,
  target: 'fallen',
  use: 'battle',
  tier: 1,
}

export const CampKit = {
  name: 'Camp Kit',
  price: 160,
  description: 'Rest: restores the whole party',
  healPart: 1,
  manaPart: 1,
  target: 'party',
  use: 'world',
  tier: 2,
}
