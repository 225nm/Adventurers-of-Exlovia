import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { druidSkills } from '../../skills/druidSkills.js'
import { skillsIndex } from '../../skills/skillsIndex.js'

// Heals over time with renewing and blooming spells, and turns moonlight and roots on the foes
export let Druid = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Druid(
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
      'battler-druid',
      null,
      'Druid',
      hp || 88,
      damage || 9,
      xp || 0,
      mp || 56,
      maxMp || 56,
      level || 1,
      maxHp || 88
    )
    this.checkSkills()
    this.flipX = true
    this.magic = Druid.baseStats.magic
    this.speed = Druid.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Druid.growth)
    this.checkSkills()
  },
  // AI suggested syntax, checks which skills are available based on level
  checkSkills: function () {
    this.skills = druidSkills.filter((skill) => this.level >= skill.levelReq)
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Druid.growth = { hp: 7, mp: 8, damage: 2, magic: 3, speed: 1 }
// shown on the party selection screen
Druid.description = 'Healing over time'
Druid.baseStats = {
  type: 'Druid',
  hp: 88,
  maxHp: 88,
  mp: 56,
  maxMp: 56,
  xp: 0,
  level: 1,
  damage: 9,
  magic: 8,
  speed: 10,
  skills: druidSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
