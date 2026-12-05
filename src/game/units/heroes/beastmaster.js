import Phaser from 'phaser'
import { PlayerCharacter } from '../../units.js'
import { beastmasterSkills } from '../../skills/beastmasterSkills.js'

// A hunter with a loyal hound, Ash, who bites after every attack (see pet.js)
export let Beastmaster = new Phaser.Class({
  Extends: PlayerCharacter,
  initialize: function Beastmaster(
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
      'battler-beastmaster',
      null,
      'Beastmaster',
      hp || 96,
      damage || 14,
      xp || 0,
      mp || 36,
      maxMp || 36,
      level || 1,
      maxHp || 96
    )
    this.checkSkills()
    this.flipX = true
    this.weaponKind = 'blade'
    this.magic = Beastmaster.baseStats.magic
    this.speed = Beastmaster.baseStats.speed
  },
  levelUp: function () {
    this.gainLevel(Beastmaster.growth)
    this.checkSkills()
  },
  // the skills of the hero's level
  checkSkills: function () {
    this.skills = beastmasterSkills.filter(
      (skill) => this.level >= skill.levelReq
    )
  },
})
// stats gained per level, also used to recruit heroes at higher levels and upgrade old saves
Beastmaster.growth = { hp: 10, mp: 5, damage: 4, magic: 1, speed: 2 }
// shown on the party selection screen
Beastmaster.description = 'Hunter & hound'
// fights beside a hound (pet.js)
Beastmaster.pet = true
// always: the hound keeps foes off its master
Beastmaster.traits = { taken: -0.08 }
Beastmaster.baseStats = {
  type: 'Beastmaster',
  hp: 104,
  maxHp: 104,
  mp: 36,
  maxMp: 36,
  xp: 0,
  level: 1,
  damage: 16,
  magic: 4,
  speed: 11,
  skills: beastmasterSkills.filter((s) => s.levelReq <= 1),
  equipment: { weapon: null, armor: null, accessory: null },
}
