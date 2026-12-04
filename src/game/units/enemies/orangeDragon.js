import Phaser from 'phaser'
import { Enemy } from '../../units'
// Orange Dragon: hard scales block weapons, magic gets through
export let orangeDragon = new Phaser.Class({
  Extends: Enemy,
  initialize: function orangeDragon(scene, x, y) {
    Enemy.call(this, scene, x, y, orangeDragon.sprite, orangeDragon.stats)
  },
})
orangeDragon.minFloor = 3
orangeDragon.sprite = {
  texture: 'dragon-orange',
  world: 'dragon-orange-mini',
  scale: 1,
  worldScale: 1,
}
orangeDragon.stats = {
  name: 'O. Dragon',
  hp: 175,
  damage: 13,
  speed: 7,
  magic: 14,
  defense: 4,
  magicDefense: 1,
  xp: 26,
  weak: ['ice', 'arrow'],
  resist: ['fire'],
  guard: 4,
  wards: ['burn'],
  loot: [
    { item: 'Potion', chance: 0.4 },
    { item: 'Chain Mail', chance: 0.06 },
  ],
  skills: [
    {
      name: 'Scorch',
      power: 1.1,
      type: 'magic',
      element: 'fire',
      target: 'all',
    },
    {
      name: 'Inferno',
      power: 2.2,
      type: 'magic',
      element: 'fire',
      target: 'all',
      charge: 'draws a deep breath...',
      inflict: { status: 'burn', chance: 0.4 },
    },
  ],
}
