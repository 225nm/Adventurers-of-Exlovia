import Phaser from 'phaser'
import { Unit } from './units'

// The Beastmaster's hound. It stands in front of its master in battle and bites the foe its master
// attacked, right after each of the master's attacks (BattleScene.petFollow). Skills with byPet are
// done by the hound instead of the master. It takes no turns of its own and foes never attack it.
// Its strength is a part of its master's attack (power), more with the master's petPower perk
export const PET = { name: 'Ash', texture: 'pet-hound', power: 1.08 }

export var Pet = new Phaser.Class({
  Extends: Unit,

  initialize: function Pet(scene, master) {
    Unit.call(this, scene, 0, 0, PET.texture, null, PET.name, 1, 0)
    this.master = master
    // heroes have MP, which keeps the enemies' HP gauge away
    this.mp = 0
    this.maxMp = 0
    this.flipX = true
    this.weaponKind = 'blade'
    this.shadowWidth = 20
    this.sync()
  },

  // Lies down while its master is down, and gets up with them
  preUpdate: function (time, delta) {
    Unit.prototype.preUpdate.call(this, time, delta)
    if (!this.master.living) this.alpha = 0.35
    else if (this.alpha === 0.35) this.alpha = 1
  },

  // Takes its strength, level and buffs from its master, before every bite
  sync: function () {
    const master = this.master
    const perks = master.perks || {}
    this.damage = Math.round(
      (master.damage + master.attackBonus) *
        PET.power *
        (1 + (perks.petPower || 0))
    )
    this.attackBonus = 0
    this.crit = master.crit
    this.level = master.level
    this.statuses = master.statuses
    this.statusPower = master.statusPower
    this.statusFrom = master.statusFrom
    this.perks = { inflict: perks.inflict || 0 }
    this.weaponInflict = perks.petExpose
      ? { status: 'expose', chance: perks.petExpose }
      : null
    this.living = master.living
  },
})
