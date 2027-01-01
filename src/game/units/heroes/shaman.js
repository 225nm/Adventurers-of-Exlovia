import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { shamanSkills } from '../../skills/shamanSkills.js'
import { skillsIndex } from '../../skills/skillsIndex.js'

// Plants totems that heal and help the party on their own, and calls down lightning and frost
export let Shaman = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Shaman(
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
      'battler-shaman',
      null,
      'Shaman',
      hp || 94,
      damage || 10,
      xp || 0,
      mp || 50,
      maxMp || 50,
      level || 1,
      maxHp || 94
    )
    this.checkSkills()
    this.flipX = true
    this.magic = Shaman.baseStats.magic
    this.speed = Shaman.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Shaman.growth)
    this.checkSkills()
  },
  // AI suggested syntax, checks which skills are available based on level
  checkSkills: function () {
    this.skills = shamanSkills.filter((skill) => this.level >= skill.levelReq)
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Shaman.growth = { hp: 8, mp: 8, damage: 2, magic: 3, speed: 1 }
// shown on the party selection screen
Shaman.description = 'Totems & storms'
Shaman.baseStats = {
  type: 'Shaman',
  hp: 94,
  maxHp: 94,
  mp: 56,
  maxMp: 56,
  xp: 0,
  level: 1,
  damage: 10,
  magic: 8,
  speed: 9,
  skills: shamanSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
