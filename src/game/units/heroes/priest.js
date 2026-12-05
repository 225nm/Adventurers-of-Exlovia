import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { priestSkills } from '../../skills/priestSkills.js'
import { skillsIndex } from '../../skills/skillsIndex.js'

// Heals, shields and blesses the party, and strikes foes with holy light
export let Priest = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Priest(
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
      'battler-priest',
      null,
      'Priest',
      hp || 92,
      damage || 10,
      xp || 0,
      mp || 54,
      maxMp || 54,
      level || 1,
      maxHp || 92
    )
    this.checkSkills()
    this.flipX = true
    this.magic = Priest.baseStats.magic
    this.speed = Priest.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Priest.growth)
    this.checkSkills()
  },
  // AI suggested syntax, checks which skills are available based on level
  checkSkills: function () {
    this.skills = priestSkills.filter((skill) => this.level >= skill.levelReq)
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Priest.growth = { hp: 8, mp: 8, damage: 2, magic: 3, speed: 1 }
// shown on the party selection screen
Priest.description = 'Healer'
Priest.baseStats = {
  type: 'Priest',
  hp: 92,
  maxHp: 92,
  mp: 54,
  maxMp: 54,
  xp: 0,
  level: 1,
  damage: 10,
  magic: 8,
  speed: 8,
  skills: priestSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
