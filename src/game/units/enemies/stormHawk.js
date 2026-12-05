import Phaser from 'phaser'
import { Enemy } from '../../units'
// Storm Hawk: swift, and its thunder can stun the whole party
export let stormHawk = new Phaser.Class({
  Extends: Enemy,
  initialize: function stormHawk(scene, x, y) {
    Enemy.call(this, scene, x, y, stormHawk.sprite, stormHawk.stats)
  },
})
stormHawk.minFloor = 3
stormHawk.sprite = {
  texture: 'hawk',
  world: 'hawk-mini',
  scale: 1,
  worldScale: 1,
  hover: true,
  shadow: 34,
}
stormHawk.stats = {
  name: 'Storm Hawk',
  hp: 85,
  damage: 11,
  magic: 12,
  speed: 16,
  defense: 1,
  magicDefense: 2,
  xp: 16,
  weak: ['arrow', 'ice'],
  resist: ['lightning'],
  guard: 3,
  loot: [
    {
      item: 'Hi-Potion',
      chance: 0.1,
    },
    {
      item: 'Swift Seed',
      chance: 0.03,
    },
  ],
  skills: [
    {
      name: 'Talon Dive',
      power: 1.7,
      type: 'physical',
    },
    {
      name: 'Thunderclap',
      power: 0.8,
      type: 'magic',
      element: 'lightning',
      target: 'all',
      inflict: {
        status: 'stun',
        chance: 0.15,
      },
    },
  ],
}
