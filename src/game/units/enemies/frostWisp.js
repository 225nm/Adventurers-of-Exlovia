import Phaser from 'phaser'
import { Enemy } from '../../units'
// Frost Wisp: tougher cousin of the Fire Wisp that can freeze the whole party
export let frostWisp = new Phaser.Class({
  Extends: Enemy,
  initialize: function frostWisp(scene, x, y) {
    Enemy.call(this, scene, x, y, frostWisp.sprite, frostWisp.stats)
  },
})
frostWisp.minFloor = 3
frostWisp.sprite = {
  texture: 'wisp-ice',
  world: 'wisp-ice-mini',
  scale: 1,
  worldScale: 1,
  hover: true,
}
frostWisp.stats = {
  name: 'Frost Wisp',
  hp: 75,
  damage: 6,
  speed: 11,
  magic: 14,
  magicDefense: 6,
  xp: 15,
  weak: ['fire', 'blade'],
  resist: ['ice'],
  guard: 2,
  wards: ['chill'],
  loot: [
    { item: 'Elixir', chance: 0.3 },
    { item: 'Mage Robe', chance: 0.05 },
  ],
  skills: [
    {
      name: 'Frost',
      power: 1.4,
      type: 'magic',
      element: 'ice',
      inflict: { status: 'chill', chance: 0.4 },
    },
    {
      name: 'Hailstorm',
      power: 0.9,
      type: 'magic',
      element: 'ice',
      target: 'all',
    },
  ],
}
