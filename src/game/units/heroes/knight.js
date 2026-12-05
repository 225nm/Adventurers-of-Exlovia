import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { knightSkills } from '../../skills/knightSkills.js'

// A wall of steel: takes the blows meant for others and holds the line
export let Knight = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Knight(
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
      'battler-knight',
      null,
      'Knight',
      hp || 124,
      damage || 15,
      xp || 0,
      mp || 24,
      maxMp || 24,
      level || 1,
      maxHp || 124
    )
    this.checkSkills()
    this.flipX = true
    this.weaponKind = 'blade'
    this.magic = Knight.baseStats.magic
    this.speed = Knight.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Knight.growth)
    this.checkSkills()
  },
  // the skills of the hero's level
  checkSkills: function () {
    this.skills = knightSkills.filter((skill) => this.level >= skill.levelReq)
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Knight.growth = { hp: 13, mp: 4, damage: 3, magic: 1, speed: 1 }
// shown on the party selection screen
Knight.description = 'Shield tank'
// always: plate armor that takes the edge off every blow
Knight.traits = { taken: -0.15 }
Knight.baseStats = {
  type: 'Knight',
  hp: 124,
  maxHp: 124,
  mp: 24,
  maxMp: 24,
  xp: 0,
  level: 1,
  damage: 15,
  magic: 3,
  speed: 6,
  skills: knightSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
