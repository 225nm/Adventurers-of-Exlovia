import Phaser from 'phaser'
import { Enemy } from '../../units'
// Magma Golem: its molten skin burns those who strike it up close, so spells and arrows serve best
export let magmaGolem = new Phaser.Class({
  Extends: Enemy,
  initialize: function magmaGolem(scene, x, y) {
    Enemy.call(this, scene, x, y, magmaGolem.sprite, magmaGolem.stats)
  },
})
magmaGolem.minFloor = 6
magmaGolem.sprite = {
  texture: 'golem-magma',
  world: 'golem-magma-mini',
  scale: 1,
  worldScale: 1,
  shadow: 54,
}
magmaGolem.stats = {
  name: 'Magma Golem',
  hp: 200,
  damage: 15,
  magic: 16,
  speed: 4,
  defense: 7,
  magicDefense: 3,
  xp: 46,
  weak: ['ice', 'lightning'],
  resist: ['fire'],
  wards: ['burn', 'poison'],
  retaliate: { status: 'burn', chance: 0.5 },
  guard: 5,
  loot: [
    { item: 'Ember Heart', chance: 0.04 },
    { item: 'Hi-Potion', chance: 0.2 },
  ],
  skills: [
    {
      name: 'Lava Spray',
      power: 0.9,
      type: 'magic',
      element: 'fire',
      target: 'all',
      inflict: { status: 'burn', chance: 0.25 },
    },
    {
      name: 'Eruption',
      power: 2.3,
      type: 'magic',
      element: 'fire',
      charge: 'glows white hot...',
    },
  ],
}
