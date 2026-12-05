import Phaser from 'phaser'
import { Enemy } from '../../units'
// Wolf: fast and hungry, it hunts in packs and howls the others on
export let wolf = new Phaser.Class({
  Extends: Enemy,
  initialize: function wolf(scene, x, y) {
    Enemy.call(this, scene, x, y, wolf.sprite, wolf.stats)
  },
})
wolf.minFloor = 1
wolf.sprite = {
  texture: 'wolf',
  world: 'wolf-mini',
  scale: 1,
  worldScale: 1,
  shadow: 40,
}
wolf.stats = {
  name: 'Wolf',
  hp: 40,
  damage: 8,
  speed: 15,
  defense: 0,
  magicDefense: 0,
  xp: 7,
  weak: ['fire', 'arrow'],
  resist: [],
  guard: 2,
  loot: [
    {
      item: 'Potion',
      chance: 0.25,
    },
    {
      item: 'Swift Boots',
      chance: 0.02,
    },
  ],
  skills: [
    {
      name: 'Rending Bite',
      power: 1.5,
      type: 'physical',
    },
    {
      name: 'Howl',
      type: 'support',
      gives: ['power'],
    },
  ],
}
