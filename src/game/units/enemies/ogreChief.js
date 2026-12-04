import Phaser from 'phaser'
import { Enemy } from '../../units'
// Ogre Chief: the first boss. Hits hard but warns the party, who should brace or break its guard
export let ogreChief = new Phaser.Class({
  Extends: Enemy,
  initialize: function ogreChief(scene, x, y) {
    Enemy.call(this, scene, x, y, ogreChief.sprite, ogreChief.stats)
  },
})
// guards the stairs of a floor instead of roaming, see Progression.bossOf
ogreChief.boss = true
ogreChief.sprite = {
  texture: 'boss-ogre',
  world: 'boss-ogre-map',
  scale: 1,
  worldScale: 1,
  shadow: 66,
}
ogreChief.stats = {
  name: 'Ogre Chief',
  boss: true,
  hp: 660,
  damage: 15,
  speed: 8,
  magic: 9,
  defense: 3,
  magicDefense: 3,
  xp: 90,
  weak: ['arrow', 'fire', 'lightning'],
  resist: ['dark'],
  wards: ['stun'],
  guard: 5,
  loot: [
    { item: "Chief's Belt", chance: 1 },
    { item: 'Hi-Potion', chance: 1 },
  ],
  intro: 'The Ogre Chief blocks the way!',
  rage: 'roars with fury!',
  skills: [
    { name: 'Cleave', power: 0.9, type: 'physical', target: 'all' },
    {
      name: 'Skull Smash',
      power: 2.6,
      type: 'physical',
      charge: 'raises its axe high...',
      inflict: { status: 'stun', chance: 0.5 },
    },
    { name: 'War Cry', type: 'support', target: 'self', gives: ['power'] },
    {
      name: 'Earthsplit',
      power: 1.7,
      type: 'physical',
      target: 'all',
      charge: 'shakes the ground...',
      rage: true,
    },
  ],
}
