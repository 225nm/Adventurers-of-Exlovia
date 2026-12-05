import Phaser from 'phaser'
import { Enemy } from '../../units'
// Storm Roc: fast enough to act often, its storms stun and its dive strikes everyone
export let stormRoc = new Phaser.Class({
  Extends: Enemy,
  initialize: function stormRoc(scene, x, y) {
    Enemy.call(this, scene, x, y, stormRoc.sprite, stormRoc.stats)
  },
})
// guards the stairs of a lair instead of roaming, see run.js
stormRoc.boss = true
stormRoc.sprite = {
  texture: 'boss-roc',
  world: 'boss-roc-map',
  scale: 1,
  worldScale: 1,
  hover: true,
}
stormRoc.stats = {
  name: 'Storm Roc',
  boss: true,
  hp: 560,
  damage: 15,
  magic: 14,
  speed: 15,
  defense: 2,
  magicDefense: 3,
  xp: 110,
  weak: ['arrow', 'ice'],
  resist: ['lightning'],
  wards: ['stun', 'chill'],
  guard: 5,
  loot: [
    {
      item: 'Storm Feather',
      chance: 1,
    },
    {
      item: 'Hi-Potion',
      chance: 1,
    },
  ],
  intro: 'The Storm Roc swoops down on the stairs!',
  rage: 'crackles with lightning!',
  skills: [
    {
      name: 'Talon Rake',
      power: 1.4,
      type: 'physical',
    },
    {
      name: 'Thunderstorm',
      power: 0.8,
      type: 'magic',
      element: 'lightning',
      target: 'all',
      inflict: {
        status: 'stun',
        chance: 0.15,
      },
    },
    {
      name: 'Tailwind',
      type: 'support',
      target: 'self',
      gives: ['haste'],
    },
    {
      name: 'Skyfall',
      power: 2.1,
      type: 'physical',
      target: 'all',
      charge: 'climbs high into the clouds...',
      rage: true,
    },
  ],
}
