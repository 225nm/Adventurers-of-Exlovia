import Phaser from 'phaser'
import { Enemy } from '../../units'
// Black Knight: heavy plate and a greatsword, open to light and lightning
export let blackKnight = new Phaser.Class({
  Extends: Enemy,
  initialize: function blackKnight(scene, x, y) {
    Enemy.call(this, scene, x, y, blackKnight.sprite, blackKnight.stats)
  },
})
blackKnight.minFloor = 6
blackKnight.sprite = {
  texture: 'knight',
  world: 'knight-mini',
  scale: 1,
  worldScale: 1,
  shadow: 40,
}
blackKnight.stats = {
  name: 'Black Knight',
  hp: 210,
  damage: 17,
  speed: 9,
  defense: 6,
  magicDefense: 3,
  xp: 50,
  weak: ['light', 'lightning'],
  resist: ['blade', 'dark'],
  guard: 5,
  loot: [
    {
      item: 'Steel Sword',
      chance: 0.06,
    },
    {
      item: 'Mythril Mail',
      chance: 0.03,
    },
  ],
  skills: [
    {
      name: 'Dark Slash',
      power: 1.6,
      type: 'physical',
      element: 'dark',
    },
    {
      name: 'Shield Wall',
      type: 'support',
      target: 'self',
      gives: ['protect'],
    },
    {
      name: 'Execution',
      power: 2.8,
      type: 'physical',
      charge: 'raises the greatsword...',
    },
  ],
}
