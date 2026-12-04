import Phaser from 'phaser'
import { Enemy } from '../../units'
// Elder Dragon: the mightiest boss. Golden scales, and a breath that takes a turn to draw
export let elderDragon = new Phaser.Class({
  Extends: Enemy,
  initialize: function elderDragon(scene, x, y) {
    Enemy.call(this, scene, x, y, elderDragon.sprite, elderDragon.stats)
  },
})
// guards the stairs of a floor instead of roaming, see Progression.bossOf
elderDragon.boss = true
elderDragon.sprite = {
  texture: 'boss-dragon',
  world: 'boss-dragon-map',
  scale: 1,
  worldScale: 1,
}
elderDragon.stats = {
  name: 'Elder Dragon',
  boss: true,
  hp: 544,
  damage: 13,
  speed: 10,
  magic: 13,
  defense: 5,
  magicDefense: 4,
  xp: 180,
  weak: ['ice', 'arrow', 'dark'],
  resist: ['fire', 'light'],
  wards: ['burn', 'stun'],
  guard: 7,
  loot: [
    { item: 'Dragon Heart', chance: 1 },
    { item: 'Ambrosia', chance: 1 },
  ],
  intro: 'The Elder Dragon awakens!',
  rage: 'glows with ancient light!',
  skills: [
    { name: 'Tail Sweep', power: 0.9, type: 'physical', target: 'all' },
    {
      name: 'Rend',
      power: 1.6,
      type: 'physical',
      inflict: { status: 'expose', chance: 0.6 },
    },
    {
      name: 'Golden Breath',
      power: 1.8,
      type: 'magic',
      element: 'light',
      target: 'all',
      charge: 'draws a deep breath...',
    },
    {
      name: 'Ancient Rite',
      type: 'support',
      target: 'self',
      gives: ['power', 'regen'],
      rage: true,
    },
  ],
}
