import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { paladinSkills } from '../../skills/paladinSkills.js'

// A holy warrior: strikes with light, heals and shields, and steadies the party
export let Paladin = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Paladin(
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
      'battler-paladin',
      null,
      'Paladin',
      hp || 106,
      damage || 15,
      xp || 0,
      mp || 36,
      maxMp || 36,
      level || 1,
      maxHp || 106
    )
    this.checkSkills()
    this.flipX = true
    this.weaponKind = 'blade'
    this.magic = Paladin.baseStats.magic
    this.speed = Paladin.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Paladin.growth)
    this.checkSkills()
  },
  // the skills of the hero's level
  checkSkills: function () {
    this.skills = paladinSkills.filter((skill) => this.level >= skill.levelReq)
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Paladin.growth = { hp: 11, mp: 6, damage: 5, magic: 2, speed: 1 }
// shown on the party selection screen
Paladin.description = 'Holy warrior'
// always: an aura that steadies the whole party
Paladin.traits = { partyTaken: -0.12 }
Paladin.baseStats = {
  type: 'Paladin',
  hp: 106,
  maxHp: 106,
  mp: 36,
  maxMp: 36,
  xp: 0,
  level: 1,
  damage: 17,
  magic: 6,
  speed: 7,
  skills: paladinSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
