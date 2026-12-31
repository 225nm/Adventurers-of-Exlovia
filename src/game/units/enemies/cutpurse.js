import Phaser from 'phaser'
import { Enemy } from '../../units'
// Goblin Cutpurse: steals gold and runs off with it on its next turn, unless it falls or is stunned
// first. Beaten, it gives the gold back
export let cutpurse = new Phaser.Class({
  Extends: Enemy,
  initialize: function cutpurse(scene, x, y) {
    Enemy.call(this, scene, x, y, cutpurse.sprite, cutpurse.stats)
  },
})
cutpurse.minFloor = 3
cutpurse.sprite = {
  texture: 'goblin-cutpurse',
  world: 'goblin-cutpurse-mini',
  scale: 1,
  worldScale: 1,
  shadow: 30,
}
cutpurse.stats = {
  name: 'Cutpurse',
  hp: 70,
  damage: 10,
  speed: 17,
  defense: 2,
  magicDefense: 1,
  xp: 14,
  weak: ['arrow', 'lightning'],
  resist: [],
  guard: 2,
  loot: [
    { item: 'Potion', chance: 0.3 },
    { item: 'Fox Charm', chance: 0.05 },
    { item: 'Merchant Seal', chance: 0.04 },
  ],
  skills: [
    { name: 'Pilfer', power: 1, type: 'physical', steal: 0.15 },
    {
      name: 'Dirty Trick',
      power: 1.2,
      type: 'physical',
      inflict: { status: 'expose', chance: 0.4 },
    },
  ],
}
