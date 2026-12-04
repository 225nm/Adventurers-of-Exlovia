import Phaser from 'phaser'
import { Enemy } from '../../units'
// Goblin: hooded bandit with two daggers
export let goblin = new Phaser.Class({
  Extends: Enemy,
  initialize: function goblin(scene, x, y) {
    Enemy.call(this, scene, x, y, goblin.sprite, goblin.stats)
  },
})
goblin.minFloor = 2
goblin.sprite = {
  texture: 'goblin',
  world: 'goblin-mini',
  scale: 1,
  worldScale: 1,
  shadow: 30,
}
goblin.stats = {
  name: 'Goblin',
  hp: 80,
  damage: 11,
  speed: 10,
  defense: 2,
  xp: 12,
  weak: ['blade', 'ice'],
  resist: [],
  guard: 2,
  loot: [
    { item: 'Potion', chance: 0.3 },
    { item: 'Iron Sword', chance: 0.06 },
    { item: 'Hunting Bow', chance: 0.06 },
    { item: 'Fire Bomb', chance: 0.15 },
  ],
  skills: [{ name: 'Twin Slash', power: 1.7, type: 'physical' }],
}
