import Phaser from 'phaser'
import { Enemy } from '../../units'
// Viper: its bite poisons, and it coils to strike a stunning blow
export let viper = new Phaser.Class({
  Extends: Enemy,
  initialize: function viper(scene, x, y) {
    Enemy.call(this, scene, x, y, viper.sprite, viper.stats)
  },
})
viper.minFloor = 2
viper.sprite = {
  texture: 'viper',
  world: 'viper-mini',
  scale: 1,
  worldScale: 1,
  shadow: 44,
}
viper.stats = {
  name: 'Viper',
  hp: 70,
  damage: 9,
  speed: 11,
  defense: 1,
  magicDefense: 2,
  xp: 12,
  weak: ['ice', 'blade'],
  resist: [],
  wards: ['poison'],
  guard: 2,
  loot: [
    {
      item: 'Antidote',
      chance: 0.35,
    },
    {
      item: 'Venom Fang',
      chance: 0.03,
    },
  ],
  skills: [
    {
      name: 'Poison Fang',
      power: 1.3,
      type: 'physical',
      inflict: {
        status: 'poison',
        chance: 0.6,
      },
    },
    {
      name: 'Coil Strike',
      power: 2,
      type: 'physical',
      charge: 'coils to strike...',
      inflict: {
        status: 'stun',
        chance: 0.3,
      },
    },
  ],
}
