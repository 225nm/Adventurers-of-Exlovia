import Phaser from 'phaser'
import { Enemy } from '../../units'
// Blue Dragon: the strongest dragon, hard scales block weapons, magic gets through
export let blueDragon = new Phaser.Class({
  Extends: Enemy,
  initialize: function blueDragon(scene, x, y) {
    Enemy.call(this, scene, x, y, blueDragon.sprite, blueDragon.stats)
  },
})
blueDragon.minFloor = 5
blueDragon.sprite = {
  texture: 'dragon-blue',
  world: 'dragon-blue-mini',
  scale: 1,
  worldScale: 1,
}
blueDragon.stats = {
  name: 'B. Dragon',
  hp: 240,
  damage: 15,
  speed: 8,
  magic: 17,
  defense: 5,
  magicDefense: 2,
  xp: 45,
  weak: ['lightning', 'blade', 'fire'],
  resist: ['ice'],
  guard: 5,
  wards: ['chill'],
  loot: [
    { item: 'Hi-Potion', chance: 0.3 },
    { item: 'Steel Sword', chance: 0.08 },
    { item: 'Iron Plate', chance: 0.06 },
  ],
  skills: [
    {
      name: 'Frost Breath',
      power: 1.1,
      type: 'magic',
      element: 'ice',
      target: 'all',
    },
    {
      name: 'Absolute Zero',
      power: 2.4,
      type: 'magic',
      element: 'ice',
      target: 'all',
      charge: 'draws a freezing breath...',
      inflict: { status: 'chill', chance: 0.5 },
    },
  ],
}
