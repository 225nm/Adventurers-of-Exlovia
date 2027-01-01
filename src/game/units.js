import Phaser from 'phaser'
import {
  STATUSES,
  WEAK_FACTOR,
  RESIST_FACTOR,
  CRIT_FACTOR,
  CRIT_CHANCE,
  ITEM_GROWTH,
  attackKinds,
  aimSkill,
} from './combat'
import { Icons } from './icons'
import { Fx } from './fx'
// the most hits that count for the Onslaught talent
const MOMENTUM_MAX = 5
// base class for heroes and enemies
export var Unit = new Phaser.Class({
  Extends: Phaser.GameObjects.Sprite,

  initialize: function Unit(
    scene,
    x,
    y,
    texture,
    frame,
    type,
    hp,
    damage,
    maxHp
  ) {
    Phaser.GameObjects.Sprite.call(this, scene, x, y, texture, frame)
    this.type = type
    this.hp = hp
    this.maxHp = maxHp || hp
    this.damage = damage // default damage
    // magic power added to spells, heroes set their own
    this.magic = 0
    // faster units act earlier in each round
    this.speed = 10
    // bonuses from equipment, set by the battle scene for heroes
    this.attackBonus = 0
    this.magicBonus = 0
    this.speedBonus = 0
    this.defense = 0
    this.magicDefense = 0
    // chance of critical hits on top of the usual one, in percent
    this.crit = 0
    this.critChance = CRIT_CHANCE
    // what basic attacks strike with (see KINDS in combat.js), the weapon can add an element and
    // inflict a status
    this.weaponKind = null
    this.weaponElement = null
    this.weaponInflict = null
    // kinds of attack this unit is weak to and resists, and statuses it is immune to
    this.weak = []
    this.resist = []
    this.wards = []
    // kinds the party has tried on this type of enemy, so menus don't give weaknesses away
    this.tested = []
    // weak hits an enemy withstands before it staggers, 0 for units without a guard
    this.guard = 0
    this.maxGuard = 0
    // HP and MP restored every turn by equipment
    this.regen = 0
    this.mpRegen = 0
    // what the hero's talents do (see talents.js), and the change in damage taken they make together
    this.perks = {}
    this.takenPart = 0
    // deadly blows this unit can survive: { left }, shared by the party for a guardian angel
    this.saves = []
    this.survived = false
    // turns left of each status, how strongly each drains (from the talents of whoever caused it) and who
    // caused it
    this.statuses = {}
    this.statusPower = {}
    this.statusFrom = {}
    // what a bloom heals when it opens, by status
    this.statusBurst = {}
    // HP the unit's shield has left
    this.shieldHp = 0
    // a strong attack being prepared for the next turn
    this.charging = null
    // what the battle's feats ask about (see feats.js)
    this.hurt = false
    this.broken = false
    this.cutShort = false
    this.overkill = 0
    // ranged units shoot instead of running up to the target
    this.ranged = false
    this.living = true
    this.menuItem = null

    // HP gauge under enemies, heroes show their HP and MP in the battle's party window
    this.statusBar = scene.add.graphics().setDepth(50)
    // gauges and icons stay crisp, out of the scene's lighting
    Fx.toUi(scene, [this.statusBar])
    // soft shadow on the ground, kept under the unit by preUpdate
    this.shadow = scene.add.ellipse(x, y, 20, 5, 0x0a1a08, 0.4).setDepth(0.5)
    // flying enemies float above their shadow
    this.hovering = false
    this.updateStatusBar()
  },

  // Keeps the shadow under the unit while it moves, blinks and fades. groundY is where its feet
  // stand, set when the battle places it
  preUpdate: function (time, delta) {
    Phaser.GameObjects.Sprite.prototype.preUpdate.call(this, time, delta)
    if (!this.shadow) return
    const width =
      this.shadowWidth ||
      Math.round(this.displayWidth * (this.hovering ? 0.5 : 0.7))
    if (this.shadow.width !== width) {
      this.shadow.setSize(width, Math.max(4, Math.round(width / 5)))
    }
    this.shadow.setPosition(
      this.x,
      this.groundY !== undefined
        ? this.groundY
        : this.y + this.displayHeight / 2
    )
    this.shadow.setVisible(this.visible)
    this.shadow.setAlpha(this.alpha)
  },

  // Flying enemies bob gently up and down
  startHover: function () {
    if (!this.hovering) return
    this.scene.tweens.add({
      targets: this,
      y: this.y - 3,
      duration: 700 + Math.random() * 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  },

  // Redraws the slim HP gauge under an enemy: green, yellow below half, red below a quarter
  updateStatusBar: function () {
    if (!this.statusBar || !this.statusBar.scene) {
      return
    }
    this.statusBar.clear()
    if (this.mp !== undefined) {
      return
    }
    const width = this.gaugeWidth()
    const x = Math.round(this.x - width / 2)
    // just below the unit's feet (or its shadow), whatever its size
    const y = Math.round(
      this.groundY !== undefined
        ? this.groundY + 3
        : this.y + this.displayHeight / 2 + 3
    )
    const ratio = Math.max(0, Math.min(1, this.hp / this.maxHp))
    const [light, deep] =
      ratio > 0.5
        ? [0xd8ffa0, 0x1e7a2a]
        : ratio > 0.25
          ? [0xfff2a0, 0x9a5a10]
          : [0xffc0a0, 0x8a1418]
    const g = this.statusBar
    // a gilded rim around a dark sunken track
    g.fillStyle(0x000000, 0.6).fillRoundedRect(
      x - 1.2,
      y - 1.2,
      width + 2.4,
      4.9,
      2
    )
    g.lineStyle(0.4, 0xd8b868, 0.9).strokeRoundedRect(
      x - 0.8,
      y - 0.8,
      width + 1.6,
      4.1,
      1.6
    )
    g.fillStyle(0x24101c, 1).fillRect(x, y, width, 2.5)
    const fill = width * ratio
    if (fill < 0.5) return
    g.fillGradientStyle(light, light, deep, deep, 1)
    g.fillRect(x, y, fill, 2.5)
    g.fillStyle(0xffffff, 0.5).fillRect(x + 0.3, y + 0.25, fill - 0.6, 0.35)
  },
  gaugeWidth: function () {
    return this.boss ? 70 : 30
  },
  // Beside an enemy's HP gauge: its guard and weaknesses (a question mark until the party has found
  // them) below, and its statuses to the right
  updateBadges: function () {
    ;(this.badges || []).forEach((badge) => badge.destroy())
    this.badges = []
    if (!this.maxGuard || !this.living || !this.scene) return
    const y = this.groundY + 8.6
    const step = Icons.SIZE + 0.6
    const icon = (name, x, iconY) => {
      const image = this.scene.add.image(x, iconY, `icon-${name}`).setDepth(50)
      this.badges.push(image)
      return image
    }
    const found = this.weak.map((kind) =>
      this.tested.includes(kind) ? kind : 'unknown'
    )
    let x = this.x - ((found.length + 1) * step) / 2 + step / 2
    icon('guard', x, y).setScale(1.25)
    this.badges.push(
      this.scene.add
        .gameText(x, y - 0.2, 'pressstart', String(this.guard), 5)
        .setOrigin(0.5)
        .setDepth(50)
    )
    found.forEach((name) => icon(name, (x += step), y))
    // an elite has a red star left of its HP gauge, as on the map
    if (this.elite) {
      icon('burst', this.x - this.gaugeWidth() / 2 - 5, this.groundY + 4.2)
        .setTint(0xff7058)
        .setScale(0.9)
    }
    Icons.ofUnit(this).forEach((name, i) =>
      icon(
        name,
        this.x + this.gaugeWidth() / 2 + 5 + i * step,
        this.groundY + 4.2
      )
    )
    Fx.toUi(this.scene, this.badges)
  },
  // Gives the unit a status, or renews it. Returns whether it took hold. power multiplies what it
  // drains each turn, and extra adds turns
  addStatus: function (name, { power = 1, extra = 0, from = null } = {}) {
    if (!this.living || this.wards.includes(name)) return false
    if (STATUSES[name].bad && this.statuses.grace !== undefined) return false
    // bosses have two turns a round
    this.statuses[name] = (STATUSES[name].turns + extra) * (this.boss ? 2 : 1)
    this.statusPower[name] = power
    this.statusFrom[name] = from
    if (['stagger', 'stun', 'silence'].includes(name)) {
      if (this.charging) this.cutShort = true
      this.charging = null
    }
    if (name === 'stagger') this.broken = true
    return true
  },
  // A barrier that takes this much damage, unless the unit already has a stronger one
  shield: function (amount) {
    if (!this.addStatus('shield')) return
    this.shieldHp = Math.max(this.shieldHp, amount)
  },
  // How many ailments the unit has
  ailments: function () {
    return Object.keys(this.statuses).filter((name) => STATUSES[name].bad)
      .length
  },
  cureStatuses: function () {
    Object.keys(this.statuses).forEach((name) => {
      if (STATUSES[name].bad) delete this.statuses[name]
    })
  },
  // All current statuses' effect on attack, taken or speed, as one factor
  statusFactor: function (effect) {
    return Object.keys(this.statuses).reduce(
      (factor, name) => factor * (STATUSES[name][effect] ?? 1),
      1
    )
  },
  // Runs the unit's statuses at the start of its turn: they count down, hurt or heal. Returns the HP
  // lost and gained, and whether the turn is lost
  startTurn: function () {
    // drained: who caused each drain and how much it took, for those who feed on it
    const result = {
      drain: 0,
      heal: this.regen,
      mp: this.mpRegen,
      skip: false,
      drained: [],
    }
    Object.keys(this.statuses).forEach((name) => {
      this.statuses[name] -= 1
      if (this.statuses[name] < 0) {
        delete this.statuses[name]
        // back on its feet with a fresh guard
        if (name === 'stagger') this.guard = this.maxGuard
        if (name === 'shield') this.shieldHp = 0
        // a bloom opens as it ends
        if (STATUSES[name].burst) {
          result.heal += Math.ceil(this.statusBurst[name] || 0)
        }
        return
      }
      const status = STATUSES[name]
      // bosses have far too much HP to lose a part of it
      const part = this.maxHp * (this.boss ? 0.25 : 1)
      const power = this.statusPower[name] || 1
      if (status.drain) {
        const drain = Math.ceil(part * status.drain * power)
        result.drain += drain
        if (this.statusFrom[name])
          result.drained.push([this.statusFrom[name], drain])
      }
      if (status.heal) result.heal += Math.ceil(part * status.heal)
      if (status.hot) result.heal += Math.ceil(power)
      if (status.skip) result.skip = true
    })
    return result
  },
  // HP and MP gains stop at the maximum, returns the HP gained
  heal: function (hp, mp = 0) {
    const gained = Math.min(hp, this.maxHp - this.hp)
    this.hp += gained
    if (mp) this.mp = Math.min(this.maxMp, this.mp + mp)
    this.updateStatusBar()
    return gained
  },
  // we will use this to notify the menu item when the unit is dead
  setMenuItem: function (item) {
    this.menuItem = item
  },
  // MP a skill costs this unit
  costOf: function (skill) {
    return Math.ceil((skill.mpCost || 0) * (1 + (this.perks.cost || 0)))
  },
  // HP a blood skill (hpCost, a part of max HP) costs this unit
  bloodOf: function (skill) {
    let part =
      ((skill && skill.hpCost) || 0) * (1 + (this.perks.bloodCost || 0))
    return Math.ceil(part * this.maxHp)
  },
  // Whether the unit has the MP and HP for a skill. Blood skills can't take the last of it
  canUse: function (skill) {
    return this.mp >= this.costOf(skill) && this.hp > this.bloodOf(skill)
  },
  // How many times a skill strikes: more than once for skills with hits, and once more with combo
  hitsOf: function (skill) {
    return skill && skill.hits > 1 ? skill.hits + (this.perks.combo || 0) : 1
  },
  // How much stronger each blow of a skill that strikes several times is than the one before it
  rampOf: function (skill) {
    return skill && skill.hits > 1
      ? (skill.ramp || 0) + (this.perks.ramp || 0)
      : 0
  },
  // attack the target unit, skill is left out for basic attacks. Returns the damage actually dealt,
  // and leaves the rest of what happened in lastHit: { crit, weak, resisted, staggered, dodged }
  attack: function (target, skill) {
    this.lastHit = {}
    if (!target.living) {
      return 0
    }
    if (Math.random() < (target.perks.dodge || 0)) {
      this.lastHit.dodged = true
      return 0
    }
    skill = aimSkill(skill, target)
    let type = (skill && skill.type) || 'physical'
    let kinds = attackKinds(this, skill)
    let weak = kinds.some((kind) => target.weak.includes(kind))
    let chance =
      this.critChance + (this.crit + ((skill && skill.crit) || 0)) / 100
    // bombs and other items don't hit critically
    let crit = !(skill && skill.fixed) && Math.random() < chance
    kinds.forEach((kind) => {
      if (!target.tested.includes(kind)) target.tested.push(kind)
    })
    // the guard breaks after the hit, so the extra damage starts with the next one
    let factor =
      this.hitFactor(target, kinds, skill) * (crit ? this.critFactor() : 1)
    let dealt = target.takeDamage(this.rawDamage(skill), type, factor)
    let staggered = false
    if (
      (weak || (skill && skill.pierce)) &&
      target.living &&
      target.guard > 0
    ) {
      let lost =
        ((skill && skill.breaks) || 1) + (weak ? this.perks.weakGuard || 0 : 0)
      target.guard = Math.max(0, target.guard - lost)
      staggered = target.guard === 0 && target.addStatus('stagger')
    }
    this.lastHit = {
      crit,
      weak,
      resisted: !weak && kinds.some((kind) => target.resist.includes(kind)),
      staggered,
    }
    return dealt
  },
  critFactor: function () {
    return CRIT_FACTOR + (this.perks.critDamage || 0)
  },
  // How much the target's weaknesses, resistances and statuses, and this unit's talents, change a hit
  // made of these kinds
  hitFactor: function (target, kinds, skill) {
    let has = (list) => kinds.some((kind) => list.includes(kind))
    let weak = has(target.weak)
    return (
      (weak ? WEAK_FACTOR : has(target.resist) ? RESIST_FACTOR : 1) *
      target.statusFactor('taken') *
      (1 + target.takenPart) *
      (1 + ((skill && skill.perAilment) || 0) * target.ailments()) *
      // Rampage grows with the HP the attacker has lost, Kill Shot with the HP the target has lost
      (1 + ((skill && skill.fury) || 0) * (1 - this.hp / this.maxHp)) *
      (1 + ((skill && target.hp < target.maxHp / 3 && skill.execute) || 0)) *
      (skill && skill.fixed ? 1 : this.perkFactor(target, weak, skill))
    )
  },
  // The extra damage this unit's talents give against the target
  perkFactor: function (target, weak, skill) {
    let perk = (name, active = true) => (active && this.perks[name]) || 0
    let ails = Object.keys(target.statuses).some(
      (name) => STATUSES[name].bad || name === 'stagger'
    )
    return (
      1 +
      perk('damage') +
      perk('lowHp', this.hp < this.maxHp / 2) +
      perk('fullMp', this.mp > this.maxMp / 2) +
      perk('ailing', ails) +
      perk('healthy', target.hp > target.maxHp / 2) +
      perk('weak', weak) +
      perk('wide', skill && skill.target === 'all') +
      perk('execute', target.hp < target.maxHp / 3) +
      perk('frostbite', !!target.statuses.chill) +
      perk('anvil', target.statuses.stagger !== undefined) +
      perk('momentum') * Math.min(MOMENTUM_MAX, this.momentum || 0)
    )
  },
  // Damage before the target's defenses: physical uses attack plus weapon bonus, magic uses magic plus
  // staff bonus. Items deal a fixed amount that grows with the level of whoever throws them
  rawDamage: function (skill) {
    if (skill && skill.fixed) {
      let grown = 1 + ITEM_GROWTH * ((this.level || 1) - 1)
      return Math.round(skill.fixed * grown * (1 + (this.perks.itemPower || 0)))
    }
    let power = (skill ? skill.power : 1) * this.statusFactor('attack')
    let magic = skill && skill.type === 'magic'
    let stat = magic
      ? (this.magic || 0) + this.magicBonus
      : this.damage + this.attackBonus
    // the Knight puts the weight of their armor behind Aegis Slam and the Shield Weight talent
    let armor = magic
      ? 0
      : (this.defense || 0) *
        (((skill && skill.armor) || 0) + (this.perks.armorStrike || 0))
    return Math.round(stat * power + armor)
  },
  // Damage this unit would deal to the target with a skill (or a basic attack), without dealing it.
  // Uses the same formula as attack and takeDamage, so the preview matches a hit that isn't critical
  // (unless the skill always is).
  // Weaknesses the party hasn't found yet are left out
  previewDamage: function (target, skill) {
    // skills the hero's pet does are its hits (see pet.js)
    if (skill && skill.byPet && this.pet) {
      this.pet.sync()
      return this.pet.previewDamage(target, { ...skill, byPet: false })
    }
    skill = aimSkill(skill, target)
    let type = (skill && skill.type) || 'physical'
    let known = attackKinds(this, skill).filter((kind) =>
      target.tested.includes(kind)
    )
    let damage = target.reduceDamage(this.rawDamage(skill), type)
    let crit = skill && skill.crit >= 100 ? this.critFactor() : 1
    let hit = Math.max(
      1,
      Math.round(damage * this.hitFactor(target, known, skill) * crit)
    )
    // blows that grow stronger one after another: the average blow
    let hits = this.hitsOf(skill)
    return Math.round(hit * hits * (1 + (this.rampOf(skill) * (hits - 1)) / 2))
  },
  // armor reduces physical damage and robes reduce magic damage, but a hit always deals at least 1
  reduceDamage: function (damage, type) {
    let reduction = type === 'magic' ? this.magicDefense : this.defense
    return Math.max(1, damage - reduction)
  },
  // factor changes the damage left after defenses (weaknesses, critical hits, statuses)
  takeDamage: function (damage, type = 'physical', factor = 1) {
    damage = Math.max(1, Math.round(this.reduceDamage(damage, type) * factor))
    if (this.perks.mpShield) {
      let shielded = Math.min(
        this.mp * 2,
        Math.floor(damage * this.perks.mpShield)
      )
      this.mp -= Math.ceil(shielded / 2)
      damage -= shielded
    }
    if (this.shieldHp > 0) {
      let absorbed = Math.min(this.shieldHp, damage)
      this.shieldHp -= absorbed
      damage -= absorbed
      if (!this.shieldHp) delete this.statuses.shield
    }
    this.loseHp(damage)
    return damage
  },
  // Loses HP whatever the defenses, and falls at 0
  loseHp: function (damage) {
    this.hp -= damage
    let save = this.hp <= 0 && this.saves.find((s) => s.left > 0)
    if (save) {
      save.left -= 1
      this.hp = Math.ceil(this.maxHp * 0.25)
      this.survived = true
    } else if (this.hp <= 0) {
      this.overkill = -this.hp / this.maxHp
      this.hp = 0
      this.menuItem.unitKilled()
      this.living = false
      this.statuses = {}
      this.shieldHp = 0
      this.charging = null
      this.statusBar.visible = false
      this.visible = false
      this.menuItem = null
    }
    this.updateStatusBar()
  },
  // Leaves the battle alive (a thief running off): out of the fight, but not beaten
  flee: function () {
    this.fled = true
    this.living = false
    if (this.menuItem) this.menuItem.unitKilled()
    this.menuItem = null
    this.statuses = {}
    this.charging = null
    this.statusBar.visible = false
    this.updateBadges()
  },
  // removes unit, its gauge and shadow from screen
  destroy: function () {
    if (this.scene) {
      this.scene.tweens.killTweensOf(this)
    }
    if (this.statusBar) {
      this.statusBar.destroy()
    }
    ;(this.badges || []).forEach((badge) => badge.destroy())
    if (this.shadow) {
      this.shadow.destroy()
    }
    Phaser.GameObjects.Sprite.prototype.destroy.call(this)
  },
})

// Base enemy class, built from an enemy file's sprite and stats data
// sprite: { texture, frame, scale, flipX, hover, shadow }, hover for flying enemies, shadow is the
// width of the ground shadow when the feet are narrower than the sprite
// stats: { name, hp, damage, magic, speed, defense, magicDefense, xp, loot, skills, weak, resist, wards,
// guard, boss }. weak and resist are kinds of attack (see combat.js), guard is how many weak hits it
// takes to stagger the enemy. Bosses act twice a round, and at half their HP they rage, which unlocks
// their skills with rage
// Stats are the floor 1 values, the battle scene scales them for deeper floors
export var Enemy = new Phaser.Class({
  Extends: Unit,

  initialize: function Enemy(scene, x, y, sprite, stats) {
    Unit.call(
      this,
      scene,
      x,
      y,
      sprite.texture,
      sprite.frame,
      stats.name,
      stats.hp,
      stats.damage
    )
    this.setScale(sprite.scale || 1)
    this.flipX = !!sprite.flipX
    this.hovering = !!sprite.hover
    this.shadowWidth = sprite.shadow
    this.magic = stats.magic || 0
    this.speed = stats.speed || 10
    this.defense = stats.defense || 0
    this.magicDefense = stats.magicDefense || 0
    this.xpDrop = stats.xp || 0
    // [{ item, chance }], each entry rolls separately
    this.lootTable = stats.loot || []
    this.skills = stats.skills || []
    this.weak = stats.weak || []
    this.resist = stats.resist || []
    this.wards = stats.wards || []
    this.guard = this.maxGuard = stats.guard || 2
    this.boss = !!stats.boss
    // what it is about to do is shown before it does it (see intents.js), so it never hits harder by luck
    this.critChance = 0
    this.intent = null
    // bosses: shown as the battle starts, and when they grow stronger at half their HP
    this.intro = stats.intro
    this.rage = stats.rage
    // { status, chance } given to those who strike it up close (the Magma Golem)
    this.retaliate = stats.retaliate
    // gold it took from the party, given back if it is beaten (the Cutpurse)
    this.stolen = 0
  },
})
// Base player character class
export var PlayerCharacter = new Phaser.Class({
  Extends: Unit,

  initialize: function PlayerCharacter(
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
    Unit.call(this, scene, x, y, texture, frame, type, hp, damage)

    this.maxMp = maxMp || 0
    this.mp = mp || 0
    this.xp = xp || 0
    this.level = level || 1
    this.maxHp = maxHp || hp
    // full at 100, then the hero can use their signature move (see burstSkills.js)
    this.burst = 0
    // under the feet, not the weapon and cloak reaching out on both sides
    this.shadowWidth = 36

    this.updateStatusBar()
  },
  // Raises the level and adds the hero class's growth ({ hp, mp, damage, magic }) to the stats
  gainLevel: function (growth) {
    this.level += 1
    this.maxHp += growth.hp
    this.hp += growth.hp
    this.maxMp += growth.mp
    this.mp += growth.mp
    this.damage += growth.damage
    this.magic += growth.magic
    this.speed += growth.speed || 0
  },
})
