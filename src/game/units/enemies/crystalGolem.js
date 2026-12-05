import Phaser from 'phaser'
import { Enemy } from '../../units'
// Crystal Golem: a golem of living crystal that turns light into beams
export let crystalGolem = new Phaser.Class({
  Extends: Enemy,
  initialize: function crystalGolem(scene, x, y) {
    Enemy.call(this, scene, x, y, crystalGolem.sprite, crystalGolem.stats)
  },
})
crystalGolem.minFloor = 7
crystalGolem.sprite = {
  texture: 'golem-crystal',
  world: 'golem-crystal-mini',
  scale: 1,
  worldScale: 1,
  shadow: 54,
}
crystalGolem.stats = {
  name: 'Crystal Golem',
  hp: 230,
  damage: 14,
  magic: 18,
  speed: 5,
  defense: 6,
  magicDefense: 8,
  xp: 55,
  weak: ['blade', 'dark'],
  resist: ['light', 'ice', 'fire'],
  wards: ['burn'],
  guard: 5,
  loot: [
    {
      item: 'Hi-Elixir',
      chance: 0.15,
    },
    {
      item: 'Wisdom Seed',
      chance: 0.05,
    },
  ],
  skills: [
    {
      name: 'Prism Beam',
      power: 1,
      type: 'magic',
      element: 'light',
      target: 'all',
    },
    {
      name: 'Refract',
      type: 'support',
      target: 'self',
      gives: ['protect'],
    },
    {
      name: 'Crystal Slam',
      power: 2.4,
      type: 'physical',
      charge: 'gathers light in its fists...',
    },
  ],
}
