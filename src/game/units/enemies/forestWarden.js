import Phaser from 'phaser'
import { Enemy } from '../../units'
// Forest Warden: snares and poisons the party, and heals itself, so it must be burned down quickly
export let forestWarden = new Phaser.Class({
  Extends: Enemy,
  initialize: function forestWarden(scene, x, y) {
    Enemy.call(this, scene, x, y, forestWarden.sprite, forestWarden.stats)
  },
})
// guards the stairs of a lair instead of roaming, see run.js
forestWarden.boss = true
forestWarden.sprite = {
  texture: 'boss-warden',
  world: 'boss-warden-map',
  scale: 1,
  worldScale: 1,
}
forestWarden.stats = {
  name: 'Forest Warden',
  boss: true,
  hp: 580,
  damage: 12,
  magic: 12,
  speed: 6,
  defense: 4,
  magicDefense: 4,
  xp: 110,
  weak: ['fire', 'blade'],
  resist: ['ice', 'lightning'],
  wards: ['chill'],
  guard: 6,
  loot: [
    {
      item: 'Heartwood',
      chance: 1,
    },
    {
      item: 'Hi-Elixir',
      chance: 1,
    },
  ],
  intro: 'The Forest Warden rises from the roots!',
  rage: 'blooms in fury!',
  skills: [
    {
      name: 'Root Snare',
      power: 0.8,
      type: 'physical',
      target: 'all',
      inflict: {
        status: 'chill',
        chance: 0.4,
      },
    },
    {
      name: 'Spore Cloud',
      power: 0.7,
      type: 'magic',
      target: 'all',
      inflict: {
        status: 'poison',
        chance: 0.5,
      },
    },
    {
      name: 'Regrowth',
      type: 'support',
      target: 'self',
      healPart: 0.06,
    },
    {
      name: 'Wrath of Wood',
      power: 1.8,
      type: 'physical',
      target: 'all',
      charge: 'gathers the strength of the forest...',
      rage: true,
    },
  ],
}
