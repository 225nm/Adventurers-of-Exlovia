import Phaser from 'phaser'
import { Enemy } from '../../units'
// Bat: fragile but bites hard for its size
export let bat = new Phaser.Class({
  Extends: Enemy,
  initialize: function bat(scene, x, y) {
    Enemy.call(this, scene, x, y, bat.sprite, bat.stats)
  },
})
bat.minFloor = 1
bat.sprite = {
  texture: 'bat',
  world: 'bat-mini',
  scale: 1,
  worldScale: 1,
  hover: true,
}
bat.stats = {
  name: 'Bat',
  hp: 35,
  damage: 7,
  speed: 14,
  magicDefense: 1,
  xp: 6,
  weak: ['arrow', 'lightning', 'ice'],
  resist: [],
  guard: 2,
  loot: [{ item: 'Potion', chance: 0.15 }],
  skills: [
    {
      name: 'Bite',
      power: 1.3,
      type: 'physical',
      inflict: { status: 'poison', chance: 0.35 },
    },
  ],
}
