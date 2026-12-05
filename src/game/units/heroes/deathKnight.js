import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { deathKnightSkills } from '../../skills/deathKnightSkills.js'

// A dark knight of frost and blood: drinks the life of what it strikes, and pays in blood for its strongest skills
export let DeathKnight = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function DeathKnight(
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
      'battler-death-knight',
      null,
      'Death Knight',
      hp || 110,
      damage || 18,
      xp || 0,
      mp || 26,
      maxMp || 26,
      level || 1,
      maxHp || 110
    )
    this.checkSkills()
    this.flipX = true
    this.weaponKind = 'blade'
    this.magic = DeathKnight.baseStats.magic
    this.speed = DeathKnight.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(DeathKnight.growth)
    this.checkSkills()
  },
  // the skills of the hero's level
  checkSkills: function () {
    this.skills = deathKnightSkills.filter(
      (skill) => this.level >= skill.levelReq
    )
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
DeathKnight.growth = { hp: 11, mp: 4, damage: 4, magic: 1, speed: 1 }
// shown on the party selection screen
DeathKnight.description = 'Dark knight'
// always: heals for part of the damage dealt
DeathKnight.traits = { leech: 0.12 }
DeathKnight.baseStats = {
  type: 'Death Knight',
  hp: 110,
  maxHp: 110,
  mp: 26,
  maxMp: 26,
  xp: 0,
  level: 1,
  damage: 18,
  magic: 5,
  speed: 7,
  skills: deathKnightSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
