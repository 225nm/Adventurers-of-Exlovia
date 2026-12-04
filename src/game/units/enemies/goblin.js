import Phaser from 'phaser'
import { Enemy } from '../../units'
// Goblin: hunched stalker with a notched blade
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
  hp: 32,
  damage: 8,
  speed: 10,
  defense: 2,
  xp: 12,
  loot: [
    { item: 'Potion', chance: 0.3 },
    { item: 'Iron Sword', chance: 0.06 },
    { item: 'Hunting Bow', chance: 0.06 },
  ],
  skills: [{ name: 'Rusty Slash', power: 1.7, type: 'physical' }],
}
