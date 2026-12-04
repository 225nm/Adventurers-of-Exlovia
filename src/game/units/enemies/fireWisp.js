import Phaser from 'phaser'
import { Enemy } from '../../units'
// Fire Wisp: a living flame, resists magic but weapons pass right through it
export let fireWisp = new Phaser.Class({
  Extends: Enemy,
  initialize: function fireWisp(scene, x, y) {
    Enemy.call(this, scene, x, y, fireWisp.sprite, fireWisp.stats)
  },
})
fireWisp.minFloor = 2
fireWisp.sprite = {
  texture: 'wisp-fire',
  world: 'wisp-fire-mini',
  scale: 1,
  worldScale: 1,
  hover: true,
}
fireWisp.stats = {
  name: 'Fire Wisp',
  hp: 60,
  damage: 6,
  speed: 12,
  magic: 13,
  magicDefense: 6,
  xp: 12,
  weak: ['ice', 'blade'],
  resist: ['fire'],
  guard: 2,
  wards: ['burn'],
  loot: [{ item: 'Elixir', chance: 0.25 }],
  skills: [
    {
      name: 'Ember',
      power: 1.4,
      type: 'magic',
      element: 'fire',
      inflict: { status: 'burn', chance: 0.4 },
    },
  ],
}
