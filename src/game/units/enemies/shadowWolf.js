import Phaser from 'phaser'
import { Enemy } from '../../units'
// Shadow Wolf: a wolf of the deep woods that howls for its pack, so a slow fight grows
export let shadowWolf = new Phaser.Class({
  Extends: Enemy,
  initialize: function shadowWolf(scene, x, y) {
    Enemy.call(this, scene, x, y, shadowWolf.sprite, shadowWolf.stats)
  },
})
shadowWolf.minFloor = 5
shadowWolf.sprite = {
  texture: 'wolf-shadow',
  world: 'wolf-shadow-mini',
  scale: 1,
  worldScale: 1,
  shadow: 40,
}
shadowWolf.stats = {
  name: 'Shadow Wolf',
  hp: 85,
  damage: 14,
  speed: 16,
  defense: 1,
  magicDefense: 2,
  xp: 22,
  weak: ['light', 'fire'],
  resist: ['dark'],
  guard: 2,
  loot: [
    { item: 'Hi-Potion', chance: 0.2 },
    { item: 'Swift Boots', chance: 0.03 },
  ],
  skills: [
    {
      name: 'Shadow Fang',
      power: 1.5,
      type: 'physical',
      inflict: { status: 'weaken', chance: 0.3 },
    },
    {
      name: 'Call the Pack',
      type: 'support',
      target: 'self',
      summon: 'shadowWolf',
      cry: 'howls, and the pack answers!',
    },
  ],
}
