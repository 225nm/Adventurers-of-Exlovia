import Phaser from 'phaser'
import { Enemy } from '../../units'
// Golem: stone shrugs off blades and arrows, but lightning and ice crack it
export let golem = new Phaser.Class({
  Extends: Enemy,
  initialize: function golem(scene, x, y) {
    Enemy.call(this, scene, x, y, golem.sprite, golem.stats)
  },
})
golem.minFloor = 5
golem.sprite = {
  texture: 'golem',
  world: 'golem-mini',
  scale: 1,
  worldScale: 1,
  shadow: 54,
}
golem.stats = {
  name: 'Golem',
  hp: 200,
  damage: 15,
  speed: 4,
  defense: 8,
  magicDefense: 1,
  xp: 40,
  weak: ['lightning', 'ice'],
  resist: ['blade'],
  wards: ['poison', 'burn'],
  guard: 5,
  loot: [
    {
      item: 'Iron Plate',
      chance: 0.05,
    },
    {
      item: 'Power Seed',
      chance: 0.05,
    },
  ],
  skills: [
    {
      name: 'Rock Slam',
      power: 2.6,
      type: 'physical',
      charge: 'raises both fists...',
      inflict: {
        status: 'stun',
        chance: 0.3,
      },
    },
    {
      name: 'Harden',
      type: 'support',
      target: 'self',
      gives: ['protect'],
    },
  ],
}
