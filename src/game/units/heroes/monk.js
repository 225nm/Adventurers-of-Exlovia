import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { monkSkills } from '../../skills/monkSkills.js'

// A swift martial artist: flurries of blows, elemental strikes and a calm that heals
export let Monk = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Monk(
    scene,
    x,
    y,
    texture,
    frame,
    type,
    hp,
    damage,
    xp,
    mp,
    maxMp,
    level,
    maxHp
  ) {
    PlayerCharacter.call(
      this,
      scene,
      x,
      y,
      'battler-monk',
      null,
      'Monk',
      hp || 92,
      damage || 15,
      xp || 0,
      mp || 34,
      maxMp || 34,
      level || 1,
      maxHp || 92
    )
    this.checkSkills()
    this.flipX = true
    this.magic = Monk.baseStats.magic
    this.speed = Monk.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Monk.growth)
    this.checkSkills()
  },
  // the skills of the hero's level
  checkSkills: function () {
    this.skills = monkSkills.filter((skill) => this.level >= skill.levelReq)
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Monk.growth = { hp: 10, mp: 5, damage: 4, magic: 1, speed: 2 }
// shown on the party selection screen
Monk.description = 'Martial artist'
// always: light on the feet
Monk.traits = { dodge: 0.18 }
Monk.baseStats = {
  type: 'Monk',
  hp: 104,
  maxHp: 104,
  mp: 34,
  maxMp: 34,
  xp: 0,
  level: 1,
  damage: 15,
  magic: 4,
  speed: 14,
  skills: monkSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
