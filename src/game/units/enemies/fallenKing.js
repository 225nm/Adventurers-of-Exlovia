import Phaser from 'phaser'
import { Enemy } from '../../units'
// Fallen King: a knight in golden plate who weakens the party and strikes with a blade of shadow
export let fallenKing = new Phaser.Class({
  Extends: Enemy,
  initialize: function fallenKing(scene, x, y) {
    Enemy.call(this, scene, x, y, fallenKing.sprite, fallenKing.stats)
  },
})
// guards the stairs of a lair instead of roaming, see run.js
fallenKing.boss = true
fallenKing.sprite = {
  texture: 'boss-king',
  world: 'boss-king-map',
  scale: 1,
  worldScale: 1,
}
fallenKing.stats = {
  name: 'Fallen King',
  boss: true,
  hp: 480,
  damage: 14,
  magic: 12,
  speed: 9,
  defense: 4,
  magicDefense: 5,
  xp: 120,
  weak: ['light', 'lightning'],
  resist: ['dark', 'blade'],
  wards: ['weaken', 'stun'],
  guard: 6,
  loot: [
    {
      item: 'Fallen Crown',
      chance: 1,
    },
    {
      item: 'Hi-Potion',
      chance: 1,
    },
  ],
  intro: 'The Fallen King will not yield his throne!',
  rage: 'rises in cold fury!',
  skills: [
    {
      name: 'Royal Cleave',
      power: 1.5,
      type: 'physical',
    },
    {
      name: 'Dark Edict',
      power: 0.8,
      type: 'magic',
      element: 'dark',
      target: 'all',
      inflict: {
        status: 'weaken',
        chance: 0.5,
      },
    },
    {
      name: 'Iron Will',
      type: 'support',
      target: 'self',
      gives: ['protect'],
    },
    {
      name: 'Doom Blade',
      power: 2.2,
      type: 'physical',
      element: 'dark',
      charge: 'raises a blade of shadow...',
      inflict: {
        status: 'expose',
        chance: 0.8,
      },
      rage: true,
    },
  ],
}
