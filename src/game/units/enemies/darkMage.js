import Phaser from 'phaser'
import { Enemy } from '../../units'
// Dark Mage: fragile spellcaster that hits the whole party with dark magic
export let darkMage = new Phaser.Class({
  Extends: Enemy,
  initialize: function darkMage(scene, x, y) {
    Enemy.call(this, scene, x, y, darkMage.sprite, darkMage.stats)
  },
})
darkMage.minFloor = 4
darkMage.sprite = {
  texture: 'dark-mage',
  world: 'dark-mage-mini',
  scale: 1,
  worldScale: 1,
  hover: true,
}
darkMage.stats = {
  name: 'Dark Mage',
  hp: 125,
  damage: 7,
  speed: 9,
  magic: 18,
  defense: 1,
  magicDefense: 5,
  xp: 30,
  weak: ['light', 'arrow', 'blade'],
  resist: ['dark'],
  guard: 3,
  loot: [
    { item: 'Elixir', chance: 0.4 },
    { item: 'Crystal Staff', chance: 0.08 },
    { item: 'Silk Robe', chance: 0.06 },
    { item: 'Mana Stone', chance: 0.05 },
  ],
  skills: [
    { name: 'Shadow Bolt', power: 1.6, type: 'magic', element: 'dark' },
    {
      name: 'Hex Storm',
      power: 1.0,
      type: 'magic',
      element: 'dark',
      target: 'all',
      inflict: { status: 'weaken', chance: 0.4 },
    },
    {
      name: 'Dark Mending',
      type: 'support',
      target: 'ally',
      healPart: 0.3,
    },
  ],
}
