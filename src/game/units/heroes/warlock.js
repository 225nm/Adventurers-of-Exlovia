import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { warlockSkills } from '../../skills/warlockSkills.js'
import { skillsIndex } from '../../skills/skillsIndex.js'

// Curses foes and lets them wither, with dark magic that hurts more over time
export let Warlock = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Warlock(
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
      'battler-warlock',
      null,
      'Warlock',
      hp || 76,
      damage || 7,
      xp || 0,
      mp || 46,
      maxMp || 46,
      level || 1,
      maxHp || 76
    )
    this.checkSkills()
    this.flipX = true
    this.magic = Warlock.baseStats.magic
    this.speed = Warlock.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Warlock.growth)
    this.checkSkills()
  },
  // AI suggested syntax, checks which skills are available based on level
  checkSkills: function () {
    this.skills = warlockSkills.filter((skill) => this.level >= skill.levelReq)
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Warlock.growth = { hp: 6, mp: 7, damage: 2, magic: 3, speed: 1 }
// shown on the party selection screen
Warlock.description = 'Dark magic'
// The Warlock heals for this part of what its poisons and curses drain from foes
Warlock.traits = { ailmentLeech: 0.05 }
Warlock.baseStats = {
  type: 'Warlock',
  hp: 76,
  maxHp: 76,
  mp: 46,
  maxMp: 46,
  xp: 0,
  level: 1,
  damage: 7,
  magic: 9,
  speed: 10,
  skills: warlockSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
