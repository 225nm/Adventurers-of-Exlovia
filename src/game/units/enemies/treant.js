import Phaser from 'phaser'
import { Enemy } from '../../units'
// Treant: slow and tough, it snares the party and mends its own bark. Fire is its bane
export let treant = new Phaser.Class({
  Extends: Enemy,
  initialize: function treant(scene, x, y) {
    Enemy.call(this, scene, x, y, treant.sprite, treant.stats)
  },
})
treant.minFloor = 4
treant.sprite = {
  texture: 'treant',
  world: 'treant-mini',
  scale: 1,
  worldScale: 1,
  shadow: 46,
}
treant.stats = {
  name: 'Treant',
  hp: 150,
  damage: 11,
  magic: 10,
  speed: 5,
  defense: 3,
  magicDefense: 2,
  xp: 28,
  weak: ['fire', 'blade'],
  resist: ['ice'],
  guard: 4,
  loot: [
    {
      item: 'Hi-Potion',
      chance: 0.15,
    },
    {
      item: 'Life Seed',
      chance: 0.05,
    },
  ],
  skills: [
    {
      name: 'Root Snare',
      power: 0.8,
      type: 'physical',
      target: 'all',
      inflict: {
        status: 'chill',
        chance: 0.4,
      },
    },
    {
      name: 'Spore Cloud',
      power: 0.7,
      type: 'magic',
      target: 'all',
      inflict: {
        status: 'poison',
        chance: 0.4,
      },
    },
    {
      name: 'Regrowth',
      type: 'support',
      target: 'self',
      healPart: 0.2,
    },
  ],
}
