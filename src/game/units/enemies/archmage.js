import Phaser from 'phaser'
import { Enemy } from '../../units'
// Crimson Sage: a master of every element, whose ailments and healing must be kept in check
export let archmage = new Phaser.Class({
  Extends: Enemy,
  initialize: function archmage(scene, x, y) {
    Enemy.call(this, scene, x, y, archmage.sprite, archmage.stats)
  },
})
// guards the stairs of a floor instead of roaming, see Progression.bossOf
archmage.boss = true
archmage.sprite = {
  texture: 'boss-mage',
  world: 'boss-mage-map',
  scale: 1,
  worldScale: 1,
  hover: true,
}
archmage.stats = {
  name: 'Crimson Sage',
  boss: true,
  hp: 800,
  damage: 8,
  speed: 11,
  magic: 16,
  defense: 2,
  magicDefense: 6,
  xp: 130,
  weak: ['light', 'blade', 'ice'],
  resist: ['dark', 'fire'],
  wards: ['burn', 'stun'],
  guard: 6,
  loot: [
    { item: 'Crimson Eye', chance: 1 },
    { item: 'Hi-Elixir', chance: 1 },
  ],
  intro: 'The Crimson Sage bars the stairs!',
  rage: 'burns with power!',
  skills: [
    {
      name: 'Fire Lance',
      power: 1.5,
      type: 'magic',
      element: 'fire',
      inflict: { status: 'burn', chance: 0.4 },
    },
    {
      name: 'Frost Ring',
      power: 0.8,
      type: 'magic',
      element: 'ice',
      target: 'all',
      inflict: { status: 'chill', chance: 0.4 },
    },
    {
      name: 'Hex',
      power: 0.8,
      type: 'magic',
      element: 'dark',
      target: 'all',
      inflict: { status: 'weaken', chance: 0.5 },
    },
    { name: 'Barrier', type: 'support', target: 'self', gives: ['protect'] },
    {
      name: 'Crimson Star',
      power: 1.9,
      type: 'magic',
      element: 'fire',
      target: 'all',
      charge: 'calls down a star...',
      rage: true,
    },
  ],
}
