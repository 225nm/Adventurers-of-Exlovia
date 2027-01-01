import Phaser from 'phaser'
import { PlayerCharacter, Enemy, Unit } from '../units'
import { skillsIndex } from '../skills/skillsIndex.js'
import { heroesIndex } from '../units/heroes/heroesIndex.js'
import { enemiesIndex } from '../units/enemies/enemiesIndex.js'
import { saveSystem } from '../save.js'
import { Equipment } from '../equipment.js'
import { BattleAnimations } from '../battleAnimations.js'
import { Music } from '../audio/music.js'
import { Sfx } from '../audio/sfx.js'
import { Progression } from '../progression.js'
import { Loot } from '../loot.js'
import { Ui } from '../ui.js'
import { GameText } from '../text.js'
import { HD } from '../hd.js'
import { Fx } from '../fx'
import { Scenery } from '../fx/scenery'
import {
  STATUSES,
  KINDS,
  BURST,
  attackKinds,
  itemAction,
  aimSkill,
} from '../combat'
import { burstSkills } from '../skills/burstSkills'
import { Talents, arcaneBolt } from '../talents'
import { Run } from '../run'
import { Legacy } from '../legacy'
import { Town, RENOWN } from '../town'
import { Gold } from '../gold'
import { Settings } from '../audio/settings'
import { Pet } from '../pet'
import { Trials } from '../trials'
import { Icons } from '../icons'
import { itemIndex } from '../items/itemIndex'
import { TOTEMS, TOTEM_ROUNDS, TOTEM_SPOTS, MAX_TOTEMS } from '../totems'
import { Intents } from '../intents'
import { Feats } from '../feats'

// Where 1-3 units stand on each side: [x, y of their feet], kept above the menu windows at y 170.
// Units further down the screen are closer and drawn in front, every other one steps forward
const ENEMY_SLOTS = {
  1: [[74, 140]],
  2: [
    [34, 120],
    [108, 156],
  ],
  3: [
    [12, 112],
    [124, 124],
    [64, 158],
  ],
}
// part of their max MP heroes regain after each victory
const WIN_MP = 0.1
// time between the blows of a skill that strikes several times (hits)
const HIT_GAP = 340
// the pause for the totems' pulse before the first turn of a round
const TOTEM_TIME = 900
// how long the pet's bite takes, after its master's action
const BITE_TIME = 650
// hit-stop: how long heavy hits hold the battle still for, in ms, and how slowly it moves meanwhile
const STOP = { crit: 70, stagger: 110, burst: 90, fell: 90, last: 420 }
const STOP_SPEED = 0.06
// what the game over screen calls the ailments that can fell a hero
const FALLS = { poison: 'poison', burn: 'the flames', curse: 'a curse' }
const LAST_SPEED = 0.22
const BOSS_SLOT = [82, 154]
const HERO_SLOTS = {
  1: [[258, 136]],
  2: [
    [240, 118],
    [286, 154],
  ],
  3: [
    [236, 106],
    [286, 132],
    [248, 160],
  ],
}
// Stands a unit on its slot: feet on the ground line (flying enemies a little above it), nearer units
// in front, all below the attack effects
const placeUnit = (unit, [x, feetY]) => {
  unit.x = x
  unit.y = Math.round(feetY - (unit.hovering ? 9 : 0) - unit.displayHeight / 2)
  unit.groundY = feetY - 1
  unit.setDepth(1 + feetY / 1000)
}

// Battle scene where the player fights enemies
export var BattleScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function BattleScene() {
    Phaser.Scene.call(this, { key: 'BattleScene' })
  },
  // Initialize the battle scene, set up event listeners
  create: function () {
    // change the background to green
    this.cameras.main.setBackgroundColor('#1a2a1a')
    // lighting, bloom and grading, set to the floor's mood at the start of each battle
    Fx.look(this)
    // gauges, icons and damage numbers are drawn over it
    Fx.uiCamera(this, [])

    // on wake event we call startBattle too
    this.sys.events.off('wake')
    this.sys.events.on('wake', this.startBattle, this)

    this.startBattle()
  },
  // The floor's light and weather over the battlefield, like on the map but brighter so the fight
  // stays easy to read: cloud shadows on the grass, sun shafts, pollen or fireflies
  createAtmosphere: function () {
    ;(this.atmosphere || []).forEach((thing) => thing.destroy())
    this.atmosphere = []
    const { light, rain } = Run.area(this.registry)
    const mood = Fx.mood(light, rain)
    if (!this.fxLook) return (this.atmosphere = Scenery.battlefield(this, mood))
    const ambient = mood.look.ambient ?? 1
    this.fxLook.settings = {
      ...this.fxLook.settings,
      ...mood.look,
      ambient: ambient + (1 - ambient) * 0.5,
      tiltShift: 0,
    }
    // the backdrop's grass starts below its tree line
    const ground = { x: 0, y: 66, width: HD.VIEW_W, height: 104 }
    const add = (things) => (this.atmosphere = this.atmosphere.concat(things))
    add([Fx.cloudShadows(this, mood.clouds * 0.8, 30, ground)])
    add(Fx.sunRays(this, mood.rays, mood.rayColor, 31, 3))
    if (mood.motes === 'pollen') add([Fx.pollen(this, 32, ground)])
    if (mood.motes === 'fireflies') {
      add(Fx.fireflies(this, 6, 32, mood.fireflyColor, ground))
    }
    // no thunder in battle, the fight has its own sounds
    if (mood.rain) add(Fx.rain(this, 33, ground))
    // the field itself, painted for each time of day and for rain
    add(Scenery.battlefield(this, mood))
    this.atmosphere = this.atmosphere.filter(Boolean)
  },
  // The battle speed from the options: every animation, pause and timer of the battle and its menus
  // runs that much faster (the effects' particles too, see BattleAnimations)
  applySpeed: function (scene = this) {
    const speed = Settings.get().battleSpeed || 1
    scene.battleSpeed = speed
    scene.time.timeScale = speed
    scene.tweens.timeScale = speed
  },
  // Heavy hits hold the battle still for a moment, and the blow that ends it plays out slowly. It is
  // ended here and not by a timer, which would be held still as well
  update: function (time, delta) {
    if (!this.holding) return
    this.holding.left -= delta
    const speed = this.battleSpeed || 1
    const scale = this.holding.left > 0 ? speed * this.holding.speed : speed
    this.time.timeScale = this.tweens.timeScale = scale
    if (this.holding.left <= 0) this.holding = null
  },
  hitStop: function (ms, speed = STOP_SPEED) {
    const left = ms / (this.battleSpeed || 1)
    if (this.holding && this.holding.left > left) return
    this.holding = { left, speed }
  },
  // How a hit feels: the one struck is knocked back, and the heavier the blow the more the screen shakes
  // and the longer it holds
  feelHit: function (attacker, target, dealt, hit, skill) {
    if (hit.dodged) return
    const weight = Math.min(1, dealt / target.maxHp)
    const felled = !target.living
    const last =
      felled &&
      this.enemies.includes(target) &&
      this.enemies.every((enemy) => !enemy.living)
    const strong = weight + (hit.crit ? 0.15 : 0) + (skill ? 0.1 : 0)
    BattleAnimations.recoil(this, target, strong)
    if (strong > 0.15) {
      const shake = Math.min(0.011, 0.002 + strong * 0.012)
      this.cameras.main.shake(100 + strong * 160, shake, true)
    }
    if (last) this.hitStop(STOP.last, LAST_SPEED)
    else {
      const stop = Math.max(
        hit.staggered ? STOP.stagger : 0,
        felled ? STOP.fell : 0,
        hit.crit ? STOP.crit : 0,
        skill && skill.burst ? STOP.burst : 0
      )
      if (stop) this.hitStop(stop)
    }
  },
  // Start the battle, initialize heroes and enemies based on saved data, and set up the turn order
  startBattle: function () {
    // Clear any previous battle data to avoid bugs
    ;(this.fxLights || []).slice().forEach((l) => Fx.removeLight(this, l))
    this.units = []
    this.heroes = []
    this.enemies = []
    this.pets = []
    this.totems = []
    this.index = -1
    this.time.removeAllEvents()
    this.holding = null
    this.applySpeed()
    this.scene.stop('UIScene')
    this.events.off('PlayerSelect')
    this.createAtmosphere()

    // fade in from the black of the world map's transition
    this.cameras.main.fadeIn(400, 0, 0, 0)

    // (scene, x, y, texture, frame, type, hp, damage, xp)
    // saved data
    let partyData = this.registry.get('partyData')
    this.heroes = []
    // what the town's training yard teaches everyone
    const townPerks = Town.perks()

    // populate hero array with save data
    for (let i = 0; i < partyData.length; i++) {
      let hero = new heroesIndex[partyData[i].type](this, 0, 0)
      placeUnit(hero, HERO_SLOTS[partyData.length][i])
      hero.level = partyData[i].level
      hero.maxHp = partyData[i].maxHp || hero.maxHp
      hero.hp = partyData[i].hp
      hero.mp = partyData[i].mp
      hero.xp = partyData[i].xp
      hero.burst = partyData[i].burst || 0
      hero.maxMp = partyData[i].maxMp
      hero.damage = partyData[i].damage
      hero.magic = partyData[i].magic ?? hero.magic
      hero.speed = partyData[i].speed ?? hero.speed
      // equipment bonuses are kept separate from base damage so they are never saved into it
      hero.attackBonus = Equipment.getBonus(partyData[i], 'attack')
      hero.magicBonus = Equipment.getBonus(partyData[i], 'magic')
      hero.speedBonus = Equipment.getBonus(partyData[i], 'speed')
      hero.defense = Equipment.getBonus(partyData[i], 'defense')
      hero.magicDefense = Equipment.getBonus(partyData[i], 'magicDefense')
      hero.crit = Equipment.getBonus(partyData[i], 'crit')
      hero.regen = Equipment.getBonus(partyData[i], 'regen')
      hero.mpRegen = Equipment.getBonus(partyData[i], 'mpRegen')
      hero.resist = Equipment.getTraits(partyData[i], 'resist')
      hero.wards = Equipment.getTraits(partyData[i], 'wards')
      hero.weaponElement = Equipment.getTraits(partyData[i], 'element')[0]
      hero.weaponInflict = Equipment.getTraits(partyData[i], 'inflict')[0]
      hero.perks = Talents.perks(partyData[i])
      Talents.addPerks(hero.perks, townPerks)
      Talents.addPerks(hero.perks, Equipment.getPerks(partyData[i]))
      // what the hero's class always has, like the Knight's armor
      Talents.addPerks(hero.perks, heroesIndex[partyData[i].type].traits || {})
      Run.boons(this.registry).forEach((boon) => {
        Talents.addPerks(hero.perks, boon)
        hero.crit += boon.crit || 0
      })
      // and the run's banes work against them
      Run.banes(this.registry).forEach((bane) =>
        Talents.addPerks(hero.perks, bane)
      )
      if (hero.checkSkills) {
        hero.checkSkills()
      }
      // what foes do to the party is shown before it happens, nothing about it is kept from the player
      hero.tested = Object.keys(KINDS)
      this.heroes.push(hero)
      this.add.existing(hero)
      hero.updateStatusBar()
    }

    this.applyTalents()
    this.heroes
      .filter((hero) => heroesIndex[hero.type].pet)
      .forEach((hero) => this.addPet(hero))

    // array with enemies: the one touched on the map leads, the rest are natives of the area too,
    // all scaled to the current floor
    this.enemies = []
    let floor = this.registry.get('floor') || 1
    let encounter = this.registry.get('encounter')
    let boss = enemiesIndex[encounter] && enemiesIndex[encounter].boss
    let natives = Run.area(this.registry).natives
    let lead = enemiesIndex[encounter]
      ? encounter
      : Progression.pickEnemy(natives)
    let types = boss ? [lead] : Progression.encounter(lead, natives, floor)
    // the number of the elite foe on the map, if it was one
    this.eliteId = boss ? null : (this.registry.get('elite') ?? null)
    this.registry.set('elite', null)
    let enemyAmount = types.length
    Music.play(boss ? 'boss' : 'battle')
    // what the party knows about each type of enemy, kept between battles
    let bestiary = this.registry.get('bestiary') || {}
    this.registry.set('bestiary', bestiary)

    for (let i = 0; i < enemyAmount; i++) {
      let enemy = this.addEnemy(
        types[i],
        boss ? BOSS_SLOT : ENEMY_SLOTS[enemyAmount][i]
      )
      // the foe touched on the map leads, and may be an elite
      if (i === 0 && !boss && this.eliteId !== null) Progression.elite(enemy)
    }
    this.heroes
      .flatMap((hero) => hero.perks.foeStart || [])
      .forEach((name) => this.enemies.forEach((foe) => foe.addStatus(name)))

    // array with both parties, who will attack
    this.units = this.heroes.concat(this.enemies)

    this.index = -1 // currently active unit
    this.turnQueue = [] // units still to act this round, fastest first
    this.round = 0

    this.scene.run('UIScene')
    this.enterUnits()
    if (boss) {
      this.time.delayedCall(700, () =>
        this.events.emit('Message', this.enemies[0].intro)
      )
    }

    // the first turn comes once everyone has taken their place
    this.time.addEvent({
      delay: boss ? 2400 : 950,
      callback: this.nextTurn,
      callbackScope: this,
    })
  },
  // An enemy of this type standing on slot, as strong as this deep in the run makes it
  addEnemy: function (type, slot) {
    let run = Run.of(this.registry)
    let enemy = new enemiesIndex[type](this, 0, 0)
    placeUnit(enemy, slot)
    enemy.startHover()
    let floor = this.registry.get('floor') || 1
    Progression.scaleEnemy(
      enemy,
      floor,
      type,
      Run.kind(this.registry),
      run.part
    )
    // and harder still on a trial
    Trials.toughen(enemy, run)
    let bestiary = this.registry.get('bestiary')
    enemy.tested = bestiary[type] = bestiary[type] || []
    this.add.existing(enemy)
    // wisps and the like light up the field around them
    enemy.glow = Fx.creatureGlow(this, enemy, enemy.texture.key, 1.6)
    this.enemies.push(enemy)
    return enemy
  },
  // Call the Pack: another foe joins the battle. Those standing step to the nearest of the places
  // for three, and the newcomer takes the one left. Only while the battle has had fewer than three
  // foes, so the enemy list never grows past three
  summon: function (caller, skill) {
    let free = [...ENEMY_SLOTS[3]]
    this.enemies
      .filter((enemy) => enemy.living)
      .forEach((enemy) => {
        let away = (slot) =>
          Math.hypot(enemy.x - slot[0], enemy.groundY + 1 - slot[1])
        let slot = free.sort((a, b) => away(a) - away(b)).shift()
        this.stepTo(enemy, slot)
      })
    let enemy = this.addEnemy(skill.summon, free[0])
    this.units.push(enemy)
    this.events.emit('Message', `${caller.type} ${skill.cry}`)
    BattleAnimations.charge(this, caller, skill)
    let x = enemy.x
    enemy.x -= 50
    enemy.alpha = 0
    enemy.statusBar.alpha = 0
    this.tweens.add({
      targets: enemy,
      x,
      alpha: 1,
      duration: 620,
      delay: 300,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (!enemy.scene) return
        enemy.updateStatusBar()
        enemy.updateBadges()
        this.tweens.add({ targets: enemy.statusBar, alpha: 1, duration: 200 })
      },
    })
    this.scene.get('UIScene').remapEnemies()
  },
  // Moves a foe to another place on the field, its feet on slot
  stepTo: function (enemy, [x, feetY]) {
    this.tweens.killTweensOf(enemy)
    let y = Math.round(
      feetY - (enemy.hovering ? 9 : 0) - enemy.displayHeight / 2
    )
    enemy.setDepth(1 + feetY / 1000)
    ;(enemy.badges || []).forEach((badge) => badge.setVisible(false))
    enemy.statusBar.clear()
    this.tweens.add({
      targets: enemy,
      x,
      y,
      groundY: feetY - 1,
      duration: 500,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        if (!enemy.scene) return
        enemy.updateStatusBar()
        enemy.updateBadges()
        enemy.startHover()
      },
    })
  },
  // The thief runs off with what it stole, out of the battle with no XP, gold or loot for it
  flee: function (enemy) {
    this.events.emit(
      'Message',
      `${enemy.type} escapes with ${enemy.stolen} gold!`
    )
    enemy.flee()
    this.tweens.add({
      targets: enemy,
      x: enemy.x - 90,
      alpha: 0,
      duration: 700,
      ease: 'Cubic.easeIn',
      onComplete: () => enemy.scene && enemy.setVisible(false),
    })
  },
  // Pilfer: takes part of the party's gold, then makes ready to run on the thief's next turn
  steal: function (thief, skill) {
    let gold = this.registry.get('gold') || 0
    let taken = Math.min(gold, Math.round(10 + gold * skill.steal))
    if (!taken) return null
    this.registry.set('gold', gold - taken)
    thief.stolen += taken
    thief.gold += taken
    thief.charging = { name: 'Escape', flee: true }
    thief.chargeRound = this.round
    // its marks are drawn once it is back from the lunge
    this.time.delayedCall(900, () => thief.living && thief.updateBadges())
    return `${thief.type} steals ${taken} gold and eyes the way out!`
  },
  // Molten skin: a hero striking the foe up close may catch its status
  retaliate: function (attacker, target, skill, hit) {
    let close = !attacker.ranged && (!skill || skill.type === 'physical')
    let { retaliate } = target
    if (!retaliate || !close || hit.dodged || !attacker.living) return null
    if (!this.heroes.includes(attacker) || Math.random() > retaliate.chance) {
      return null
    }
    if (!attacker.addStatus(retaliate.status)) return null
    attacker.updateBadges()
    return `${attacker.type} ${STATUSES[retaliate.status].verb}!`
  },
  // The Beastmaster's hound stands a little in front of its master, toward the foes (see pet.js)
  addPet: function (master) {
    const pet = new Pet(this, master)
    // in front of its master, or behind them where another hero would hide it
    const hidden = this.heroes.some(
      (hero) =>
        hero.groundY > master.groundY && Math.abs(hero.x - (master.x - 33)) < 30
    )
    placeUnit(pet, [master.x + (hidden ? 36 : -33), master.groundY + 7])
    master.pet = pet
    this.pets.push(pet)
    this.add.existing(pet)
  },
  // Talents that protect the party or work from the start of the battle
  applyTalents: function () {
    let all = (perk) =>
      this.heroes.reduce((sum, hero) => sum + (hero.perks[perk] || 0), 0)
    let angel = { left: all('angel') }
    let partyStart = this.heroes.flatMap((hero) => hero.perks.partyStart || [])
    this.heroes.forEach((hero) => {
      hero.takenPart = (hero.perks.taken || 0) + all('partyTaken')
      hero.mpRegen += Math.ceil((hero.perks.mpTurn || 0) * hero.maxMp)
      hero.regen += Math.ceil((hero.perks.hpTurn || 0) * hero.maxHp)
      hero.burst = Math.max(hero.burst, hero.perks.burstStart || 0)
      hero.saves = [{ left: hero.perks.lastStand || 0 }, angel]
      let { shieldStart } = hero.perks
      if (shieldStart) hero.shield(Math.round(hero.maxHp * shieldStart))
      ;(hero.perks.start || [])
        .concat(partyStart)
        .forEach((name) => hero.addStatus(name))
    })
    this.heroes.forEach((hero) => {
      // the Druid's Evergreen talent: everyone starts with a Renew
      let renew = (hero.perks.evergreen || 0) * (hero.magic + hero.magicBonus)
      if (renew) {
        this.heroes.forEach((ally) =>
          ally.addStatus('renew', { power: Math.round(renew) })
        )
      }
      // the Shaman's Ancestral Ground: totems stand once the party has taken its place
      let kinds = hero.perks.totemStart || []
      if (kinds.length) {
        this.time.delayedCall(800, () =>
          kinds.forEach((kind) => this.plantTotem(hero, kind, false))
        )
      }
    })
  },
  // A totem of this kind for the Shaman, standing in front of the party (see totems.js). It replaces one
  // of the same kind, or the oldest when they have all they can keep. It pulses right away unless
  // pulse is false
  plantTotem: function (shaman, kind, pulse = true) {
    let info = TOTEMS[kind]
    let mine = () => this.totems.filter((totem) => totem.owner === shaman)
    let most = MAX_TOTEMS + (shaman.perks.totemMax || 0)
    let old =
      mine().find((totem) => totem.kind === kind) ||
      (mine().length >= most ? mine()[0] : null)
    if (old) this.removeTotem(old)
    let used = this.totems.map((totem) => totem.spot)
    let spot = TOTEM_SPOTS.findIndex((_, i) => !used.includes(i))
    if (spot < 0) return null
    let [x, feet] = TOTEM_SPOTS[spot]
    let shadow = this.add.ellipse(x, feet, 14, 4, 0x0a1a08, 0.4).setDepth(0.5)
    let image = this.add
      .image(x, feet - 10, `totem-${kind}`)
      .setOrigin(0.5, 1)
      .setDepth(1 + feet / 1000)
      .setAlpha(0)
    this.tweens.add({
      targets: image,
      y: feet,
      alpha: 1,
      duration: 300,
      ease: 'Quad.easeIn',
    })
    let totem = {
      kind,
      info,
      owner: shaman,
      spot,
      image,
      shadow,
      light: Fx.addLight(this, {
        x,
        y: feet - 14,
        radius: 24,
        color: info.glow,
        intensity: 0.45,
      }),
      left: TOTEM_ROUNDS + (shaman.perks.totemRounds || 0),
      // as strong as the Shaman is when it is planted
      magic: shaman.magic + shaman.magicBonus,
      strength: 1 + (shaman.perks.totemPower || 0),
      heal: 1 + (shaman.perks.heal || 0),
    }
    this.totems.push(totem)
    if (pulse) this.time.delayedCall(420, () => this.pulseTotem(totem))
    return totem
  },
  // Every totem pulses, then those whose time is up crumble. Returns whether any pulsed
  pulseTotems: function () {
    if (!this.totems.length) return false
    this.totems.slice().forEach((totem) => {
      this.pulseTotem(totem)
      totem.left -= 1
      if (totem.left <= 0) {
        this.time.delayedCall(TOTEM_TIME - 200, () => this.removeTotem(totem))
      }
    })
    return true
  },
  // What a totem does each time it pulses: heals or restores the party, hardens it, or strikes a foe
  pulseTotem: function (totem) {
    let { info, image } = totem
    if (!image.scene) return
    Fx.pulseLight(this, image.x, image.y - 14, info.glow, 60, 500)
    BattleAnimations.sparks(
      this,
      { x: image.x, y: image.y - 22 },
      'spark-white',
      8,
      -40
    )
    let heroes = this.heroes.filter((hero) => hero.living)
    let strength = totem.magic * totem.strength
    if (info.heal) {
      Sfx.heal()
      let amount = Math.round(info.heal * strength * totem.heal)
      heroes.forEach((hero) => {
        let healed = hero.heal(amount)
        if (healed) BattleAnimations.damageNumber(this, hero, healed, 0x8dff7a)
      })
    }
    if (info.mana) {
      Sfx.heal()
      heroes.forEach((hero) => {
        let before = hero.mp
        hero.heal(0, Math.ceil(hero.maxMp * info.mana * totem.strength))
        let gained = hero.mp - before
        if (gained) BattleAnimations.damageNumber(this, hero, gained, 0x7ac8ff)
      })
    }
    if (info.gives) {
      Sfx.boost()
      heroes.forEach((hero) => hero.addStatus(info.gives))
    }
    let foes = this.enemies.filter((enemy) => enemy.living)
    if (info.power && foes.length) {
      let strike = {
        name: info.name,
        power: info.power * totem.strength,
        type: 'magic',
        element: info.element,
      }
      BattleAnimations.zap(this, Phaser.Utils.Array.GetRandom(foes), (foe) => {
        let dealt = totem.owner.attack(foe, strike)
        let hit = totem.owner.lastHit || {}
        if (!hit.dodged) {
          BattleAnimations.damageNumber(this, foe, dealt, 0xfff070, hit.crit)
        }
        if (!foe.living) this.fell(foe)
        foe.updateBadges()
      })
    }
  },
  // Totemic Call: the Shaman's totems pulse at once and stand their full time again
  // (or, with renew false, only pulse)
  recallTotems: function (shaman, renew = true) {
    this.totems
      .filter((totem) => totem.owner === shaman)
      .forEach((totem) => {
        if (renew) totem.left = TOTEM_ROUNDS + (shaman.perks.totemRounds || 0)
        this.pulseTotem(totem)
      })
  },
  removeTotem: function (totem) {
    if (!this.totems.includes(totem)) return
    this.totems = this.totems.filter((other) => other !== totem)
    Fx.removeLight(this, totem.light)
    let { image, shadow } = totem
    if (!image.scene) return
    this.tweens.add({
      targets: [image, shadow],
      alpha: 0,
      duration: 300,
      onComplete: () => {
        image.destroy()
        shadow.destroy()
      },
    })
  },
  // The opening of a battle: the party runs in from the right and the monsters step out of the haze
  // on the left, one after another, before their HP gauges appear
  enterUnits: function () {
    const enter = (unit, i, dx) => {
      const x = unit.x
      unit.x += dx
      unit.alpha = 0
      if (unit.statusBar) unit.statusBar.alpha = 0
      this.tweens.add({
        targets: unit,
        x,
        alpha: 1,
        duration: 620,
        delay: 120 + i * 110,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          if (!unit.statusBar || !unit.scene) return
          unit.updateStatusBar()
          unit.updateBadges()
          this.tweens.add({ targets: unit.statusBar, alpha: 1, duration: 200 })
        },
      })
    }
    this.heroes.forEach((hero, i) => enter(hero, i, 70))
    this.pets.forEach((pet) => enter(pet, this.heroes.indexOf(pet.master), 70))
    this.enemies.forEach((enemy, i) => enter(enemy, i, -50))
  },
  // Schedules the next turn, once the current action has played out
  endTurn: function (delay) {
    this.time.addEvent({
      delay,
      callback: this.nextTurn,
      callbackScope: this,
    })
  },
  // Checks whether the battle is over, then starts the turn of the next unit in line
  nextTurn: function () {
    // if we have victory or game over
    if (this.checkEndBattle()) {
      let defeat = this.heroes.every((hero) => !hero.living)
      this.endBattle()
      if (defeat) {
        this.gameOver()
      }
      return
    }
    this.units.forEach((unit) => (unit.acting = false))
    // next unit in speed order, a new round starts when everyone has acted
    let unit
    do {
      if (this.turnQueue.length === 0) {
        this.turnQueue = this.turnOrder()
        this.round++
        // the Shaman's totems pulse as every round begins, and a pact's lightning comes down
        const pulsed = this.pulseTotems()
        if (this.thundersnow() || pulsed) {
          this.time.delayedCall(TOTEM_TIME, () => this.nextTurn())
          return
        }
      }
      unit = this.turnQueue.shift()
    } while (!unit.living)
    // currently active unit
    this.index = this.units.indexOf(unit)
    unit.acting = true
    // poison, stuns and the like come first
    let turn = unit.startTurn()
    if (this.freezesInFear(unit)) turn.skip = 'fear'
    let shown = this.showTurnStart(unit, turn)
    if (!unit.living || turn.skip) {
      this.endTurn(1100)
    } else if (shown) {
      this.time.delayedCall(550, () => this.takeTurn(unit))
    } else {
      this.takeTurn(unit)
    }
  },
  // Applies what the unit's statuses did at the start of its turn, returns whether there was anything
  // to see
  showTurnStart: function (unit, { drain, heal, mp, skip, drained = [] }) {
    if (skip) {
      let name = unit.statuses.stagger !== undefined ? 'stagger' : 'stun'
      let verb = skip === 'fear' ? 'freezes in fear' : STATUSES[name].verb
      this.events.emit('Message', `${unit.type} ${verb}!`)
    }
    let healed = heal || mp ? unit.heal(heal, mp) : 0
    if (healed) BattleAnimations.damageNumber(this, unit, healed, 0x8dff7a)
    if (drain) {
      const ailment = Object.keys(unit.statuses).find(
        (name) => STATUSES[name].drain
      )
      unit.loseHp(drain)
      unit.hurt = true
      this.noteFall(unit, FALLS[ailment] || 'their wounds')
      BattleAnimations.damageNumber(this, unit, drain, 0xd08cff)
      Sfx.hit()
      if (!unit.living) this.fell(unit)
      else BattleAnimations.flash(this, unit)
      this.showSurvival(unit)
      // the Warlock drinks part of what its poisons and curses take
      drained.forEach(([source, amount]) => {
        let part = source.living && source.perks && source.perks.ailmentLeech
        let drunk = part ? source.heal(Math.ceil(amount * part)) : 0
        if (drunk) BattleAnimations.damageNumber(this, source, drunk, 0x8dff7a)
      })
    }
    unit.updateBadges()
    return !!(drain || healed)
  },
  // Heroes wait for the player's choice, enemies act on their own
  takeTurn: function (unit) {
    if (this.heroes.includes(unit)) {
      this.events.emit('PlayerSelect', this.index)
    } else {
      this.enemyTurn(unit)
    }
  },
  // The foe does what its plate said it would (see intents.js)
  enemyTurn: function (enemy) {
    if (Intents.rages(enemy)) {
      this.enrage(enemy)
      return
    }
    let { skill } = Intents.of(this, enemy)
    let { hero, covered } = Intents.target(this, enemy)
    enemy.intent = null
    // strong attacks are prepared a turn ahead, so the party can brace or break the enemy's guard
    if (skill && skill.charge && enemy.charging !== skill) {
      enemy.charging = skill
      enemy.chargeRound = this.round
      enemy.updateBadges()
      BattleAnimations.charge(this, enemy, skill)
      this.events.emit('Message', `${enemy.type} ${skill.charge}`)
      this.endTurn(1700)
      return
    }
    if (skill && skill === enemy.charging) {
      enemy.charging = null
      enemy.updateBadges()
    }
    if (skill && skill.flee) {
      this.flee(enemy)
      this.endTurn(1500)
      return
    }
    if (skill && skill.summon) {
      this.summon(enemy, skill)
      this.endTurn(1900)
      return
    }
    let heroes = this.heroes.filter((hero) => hero.living)
    let targets
    if (skill && skill.type === 'support') {
      targets = this.enemySupportTargets(enemy, skill)
    } else if (skill && skill.target === 'all') {
      targets = heroes
    } else {
      targets = [hero]
      // a knight steps in front of the hero they cover
      if (covered) BattleAnimations.callout(this, hero, { covered: true })
    }
    this.performAction(enemy, targets, skill)
    this.endTurn(2000)
  },
  // A boss at half its HP shakes off its ailments, stands firm again and unlocks its strongest skills
  enrage: function (boss) {
    this.events.emit('Message', `${boss.type} ${boss.rage}`)
    boss.rage = null
    boss.enraged = true
    boss.cureStatuses()
    boss.guard = boss.maxGuard
    boss.addStatus('power')
    boss.updateBadges()
    BattleAnimations.charge(this, boss, { element: 'fire' })
    this.cameras.main.shake(500, 0.006)
    this.endTurn(1700)
  },
  // The skill an enemy plans for its next turn, null for a basic attack
  chooseEnemySkill: function (enemy) {
    if (Intents.silenced(enemy)) return null
    if (enemy.charging) return Intents.dueCharge(this, enemy)
    const cunning = Trials.mods(Run.of(this.registry)).foeSkill || 0
    if (Math.random() > (enemy.boss ? 0.6 : 0.35) + cunning) return null
    let usable = enemy.skills.filter(
      (skill) =>
        (!skill.rage || enemy.enraged) &&
        (skill.summon
          ? this.enemies.length < 3
          : skill.type !== 'support' ||
            this.enemySupportTargets(enemy, skill).length > 0)
    )
    return usable.length ? Phaser.Utils.Array.GetRandom(usable) : null
  },
  // Enemies that need a support skill: the most wounded one for healing, those without its status
  enemySupportTargets: function (enemy, skill) {
    let allies = this.enemies.filter((e) => e.living)
    if (skill.target === 'self') allies = [enemy]
    if (skill.gives) {
      return allies.filter((e) => e.statuses[skill.gives[0]] === undefined)
    }
    return allies
      .filter((e) => e.hp < e.maxHp * 0.6)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)
      .slice(0, 1)
  },
  // Order for a round: fastest first, with a small random roll so similar speeds can swap places
  turnOrder: function () {
    return (
      this.units
        .filter((unit) => unit.living)
        // bosses act twice, the second time towards the end of the round
        .flatMap((unit) =>
          unit.boss
            ? [
                [unit, 1],
                [unit, 0.4],
              ]
            : [[unit, 1]]
        )
        .map(([unit, part]) => ({
          unit,
          roll:
            (unit.speed + unit.speedBonus) * unit.statusFactor('speed') * part +
            Math.random() * 3,
        }))
        .sort((a, b) => b.roll - a.roll)
        .map((entry) => entry.unit)
    )
  },
  // check for game over or victory
  checkEndBattle: function () {
    var victory = true
    // if all enemies are dead we have victory
    for (var i = 0; i < this.enemies.length; i++) {
      if (this.enemies[i].living) victory = false
    }
    var gameOver = true
    // if all heroes are dead we have game over
    for (i = 0; i < this.heroes.length; i++) {
      if (this.heroes[i].living) gameOver = false
    }
    if (victory) {
      this.endBattleVictory()
      return true
    }
    return gameOver
  },
  // The hero's skill or the party's item with this name, as a skill. Null for a basic attack, unless a
  // talent makes a spell of it
  findAction: function (hero, name) {
    if (name === 'attack') return hero.perks.arcane ? arcaneBolt : null
    let burst = burstSkills[hero.type]
    if (burst && burst.name === name) return burst
    return (
      hero.skills.find((s) => s.name === name) ||
      (itemIndex[name] ? itemAction(itemIndex[name]) : null)
    )
  },
  // Everyone an action of the party hits. index is the enemy or hero the player picked
  targetsOf: function (hero, skill, index) {
    let living = (units) => units.filter((unit) => unit.living)
    switch (skill && skill.target) {
      case 'all':
        return living(this.enemies)
      case 'party':
        return living(this.heroes)
      case 'self':
        return [hero]
      case 'ally':
      case 'fallen':
        return [this.heroes[index]]
      default:
        return [this.enemies[index]]
    }
  },
  // when the player has chosen what the hero does and to whom: action is attack, defend or the name of
  // a skill or item
  receivePlayerSelection: function (action, target) {
    this.time.removeAllEvents()
    let attacker = this.units[this.index]

    if (action === 'defend') {
      attacker.addStatus('defend')
      ;(attacker.perks.defends || []).forEach((name) =>
        attacker.addStatus(name)
      )
      // a moment to catch one's breath
      let mp = Math.min(
        2 + Math.round(attacker.maxMp * 0.06),
        attacker.maxMp - attacker.mp
      )
      // and the Warrior gets their wind back while bracing
      let { defendHeal, defendCure, defendBurst } = attacker.perks
      if (defendCure) attacker.cureStatuses()
      if (defendBurst) this.gainBurst(attacker, defendBurst)
      let hp = attacker.heal(
        Math.ceil(attacker.maxHp * ((defendHeal || 0) + (defendCure || 0))),
        mp
      )
      if (hp) BattleAnimations.damageNumber(this, attacker, hp, 0x8dff7a)
      BattleAnimations.guard(this, attacker)
      let gained = [hp && `${hp} HP`, mp && `${mp} MP`].filter(Boolean)
      this.events.emit(
        'Message',
        `${attacker.type} defends${gained.length ? ` and recovers ${gained.join(' and ')}` : ''}`
      )
      this.endTurn(900)
      return
    }

    let skill = this.findAction(attacker, action)
    if (skill && !attacker.canUse(skill)) {
      this.events.emit('noMana', attacker.mp >= attacker.costOf(skill))
      return
    }
    if (skill && skill.burst) {
      let { burstKeep, burstGives } = attacker.perks
      attacker.burst = burstKeep || 0
      ;(burstGives || []).forEach((name) =>
        this.heroes.forEach((hero) => hero.addStatus(name))
      )
      this.events.emit('Message', `${attacker.type} unleashes ${skill.name}!`)
      BattleAnimations.burstIntro(this, attacker, skill, () => {
        let targets = this.targetsOf(attacker, skill, target)
        this.burstPacts(attacker)
        this.performAction(attacker, targets, skill)
      })
      this.endTurn(2200 + (attacker.hitsOf(skill) - 1) * HIT_GAP)
      return
    }
    if (skill && itemIndex[action]) {
      if (Math.random() < (attacker.perks.keepItem || 0)) {
        BattleAnimations.callout(this, attacker, { kept: true })
      } else {
        this.game.inventory.removeItem(action, 1)
      }
    } else if (skill) {
      // Deduct mana before the animation, the attacker's bars must not redraw mid-dash
      attacker.mp -= attacker.costOf(skill)
      this.payBlood(attacker, skill)
      attacker.updateStatusBar()
    }
    let targets = this.targetsOf(attacker, skill, target)
    this.performAction(attacker, targets, skill)
    let blows = (attacker.hitsOf(skill) - 1) * HIT_GAP
    this.endTurn(1300 + blows + this.petFollow(attacker, targets, skill, blows))
  },
  // Blood skills cost HP, which never takes the last of it
  payBlood: function (hero, skill) {
    let blood = Math.min(hero.bloodOf(skill), hero.hp - 1)
    if (blood <= 0) return
    hero.hp -= blood
    BattleAnimations.damageNumber(this, hero, blood, 0xff7a7a)
  },
  // After its master attacks, the pet bites the same foe (another if that one fell), and sometimes
  // twice. Returns how much longer the turn takes
  petFollow: function (master, targets, skill, after) {
    let pet = master.pet
    let support = skill && (skill.type === 'support' || skill.byPet)
    if (!pet || support || (skill && itemIndex[skill.name])) return 0
    let bites = Math.random() < (master.perks.petTwice || 0) ? 2 : 1
    for (let i = 0; i < bites; i++) {
      BattleAnimations.later(this, 600 + after + i * BITE_TIME, () =>
        this.petBite(pet, targets[0])
      )
    }
    return bites * BITE_TIME
  },
  petBite: function (pet, target) {
    let foes = this.enemies.filter((enemy) => enemy.living)
    if (!pet.master.living || !foes.length) return
    let foe = target && target.living && foes.includes(target) ? target : null
    pet.sync()
    this.performAction(pet, [foe || Phaser.Utils.Array.GetRandom(foes)], null)
  },
  // Yellow numbers on the targets showing the damage the attacker's skill (null = basic attack) would deal
  showDamagePreview: function (attacker, skill, targets) {
    this.clearDamagePreview()
    if (skill && skill.type === 'support') return
    this.previewLabels = targets
      .filter((target) => target.living)
      .map((target) =>
        this.add
          .colorText(
            target.x,
            target.y,
            `${attacker.previewDamage(target, skill)}`,
            '#f8ff38',
            11
          )
          .setDepth(100)
      )
    Fx.toUi(this, this.previewLabels)
  },
  clearDamagePreview: function () {
    ;(this.previewLabels || []).forEach((label) => label.destroy())
    this.previewLabels = []
    this.setTargetBlink(null)
  },
  // The enemy being targeted pulses gently so it's clear who will be hit, null stops it. With WebGL it
  // gets a glowing outline, under Canvas it blinks
  setTargetBlink: function (target) {
    if (this.targetBlink) {
      if (this.targetBlink.tween) this.targetBlink.tween.stop()
      if (this.targetBlink.removeGlow) this.targetBlink.removeGlow()
      this.targetBlink.target.alpha = 1
      this.targetBlink = null
    }
    if (!target || !target.living) return
    const removeGlow = Fx.pulseGlow(this, target)
    if (removeGlow) {
      this.targetBlink = { target, removeGlow }
      return
    }
    this.targetBlink = {
      target,
      tween: this.tweens.add({
        targets: target,
        alpha: 0.45,
        duration: 220,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1,
      }),
    }
  },
  // Plays the attack animation and deals damage to each target when the hit lands, skill is null for basic attacks
  performAction: function (attacker, targets, skill) {
    this.clearDamagePreview()
    if (skill && skill.type === 'support') {
      this.performSupport(attacker, targets, skill)
      return
    }
    // the hero's pet does this one
    if (skill && skill.byPet && attacker.pet) {
      attacker.pet.sync()
      attacker = attacker.pet
    }
    // Spectrum takes the element of its target's weakness, for its look as well
    if (targets.length === 1) skill = aimSkill(skill, targets[0])
    // skills that strike several times: one blow after another, moving on to another foe when the
    // one struck falls. Each blow at a random foe with scatter, and stronger than the last with ramp
    let hits = attacker.hitsOf(skill)
    if (hits > 1) {
      // the message keeps a running count of the blows and their damage
      let blow = { ...skill, hits: 1, tally: { hits: 0, damage: 0 } }
      let ramp = attacker.rampOf(skill)
      for (let i = 0; i < hits; i++) {
        let power = skill.power * (1 + ramp * i)
        BattleAnimations.later(this, i * HIT_GAP, () => {
          let foes = this.enemies.filter((enemy) => enemy.living)
          let alive = targets.filter((target) => target.living)
          if (skill.scatter && foes.length) {
            alive = [Phaser.Utils.Array.GetRandom(foes)]
          } else if (!alive.length && skill.target !== 'all' && foes.length) {
            alive = [Phaser.Utils.Array.GetRandom(foes)]
          }
          if (alive.length && attacker.living) {
            this.performAction(attacker, alive, { ...blow, power })
          }
        })
      }
      return
    }
    let color = BattleAnimations.colorFor(skill)
    let results = []
    // statuses and broken guards, shown on the message's second line
    let notes = []

    BattleAnimations.play(this, attacker, targets, skill, (target) => {
      let ailments = Object.keys(target.statuses).filter(
        (name) => STATUSES[name].bad
      )
      let dealt = attacker.attack(target, skill)
      let hit = attacker.lastHit || {}
      if (!hit.dodged) {
        let weight = dealt / target.maxHp
        BattleAnimations.damageNumber(
          this,
          target,
          dealt,
          color,
          hit.crit,
          weight
        )
      }
      BattleAnimations.callout(this, target, hit)
      this.feelHit(attacker, target, dealt, hit, skill)
      if (this.heroes.includes(target) && dealt && !hit.dodged) {
        target.hurt = true
        this.noteFall(
          target,
          `the ${attacker.type}'s ${skill ? skill.name : 'attack'}`
        )
      }
      this.showSurvival(target)
      this.leech(attacker, skill, dealt)
      if (!target.living) {
        this.fell(target)
        let note = this.spreadAilments(attacker, ailments)
        if (note) notes.push(note)
      } else if (!hit.dodged) {
        if (hit.staggered) notes.push(`${target.type} is staggered!`)
        let note = this.inflictStatus(attacker, target, skill)
        if (note) notes.push(note)
        if (skill && skill.spreads) {
          note = this.spreadFrom(attacker, target)
          if (note) notes.push(note)
        }
        if (skill && skill.steal && attacker.living) {
          note = this.steal(attacker, skill)
          if (note) notes.push(note)
        }
      }
      let burned = this.retaliate(attacker, target, skill, hit)
      if (burned) notes.push(burned)
      this.hitPacts(attacker, target, dealt, hit, skill)
      if (skill && skill.atone) this.atone(attacker, dealt * skill.atone)
      target.updateBadges()
      this.fillBurst(attacker, target, dealt, hit, skill, targets.length)
      this.talentsAfterHit(attacker, target, hit, skill, !results.length)
      results.push(dealt)
      // report once every target has been hit
      if (results.length === targets.length) {
        // Holy Charge: the attacker gains statuses once the blow has landed
        ;((skill && skill.selfGives) || []).forEach((name) =>
          attacker.addStatus(name)
        )
        if (skill && skill.selfGives) attacker.updateBadges()
        // Spirit Storm: the Shaman's totems pulse along with it
        if (skill && skill.pulse) this.recallTotems(attacker, false)
        this.reportAction(attacker, targets, skill, results, notes)
      }
    })
  },
  // Remembers what felled a hero, for the game over screen
  noteFall: function (unit, cause) {
    if (!unit.living && this.heroes.includes(unit)) {
      this.registry.set('fellTo', cause)
    }
  },
  // Skills and talents that heal the attacker for part of the damage dealt
  leech: function (attacker, skill, dealt) {
    let part = ((skill && skill.leech) || 0) + (attacker.perks.leech || 0)
    if (!part || !dealt || !attacker.living || (skill && skill.fixed)) return
    let healed = attacker.heal(Math.ceil(dealt * part))
    if (healed) BattleAnimations.damageNumber(this, attacker, healed, 0x8dff7a)
  },
  // With the Contagion talent, the ailments of a felled foe pass on to another. Returns what to tell
  // the player
  spreadAilments: function (attacker, ailments) {
    let foes = this.enemies.filter((enemy) => enemy.living)
    if (!attacker.perks.spread || !ailments.length || !foes.length) return null
    let foe = Phaser.Utils.Array.GetRandom(foes)
    ailments.forEach((name) => foe.addStatus(name, this.statusBoost(attacker)))
    foe.updateBadges()
    return `The ailments spread to ${foe.type}!`
  },
  // Epidemic: the target's ailments pass to every other foe. Returns what to tell the player
  spreadFrom: function (attacker, target) {
    let ailments = Object.keys(target.statuses).filter(
      (name) => STATUSES[name].bad
    )
    let others = this.enemies.filter((foe) => foe.living && foe !== target)
    if (!ailments.length || !others.length) return null
    others.forEach((foe) => {
      ailments.forEach((name) =>
        foe.addStatus(name, this.statusBoost(attacker))
      )
      foe.updateBadges()
    })
    return 'The ailments spread to every foe!'
  },
  // Atonement: the most hurt ally is healed for part of the damage dealt
  atone: function (attacker, amount) {
    let hurt = this.heroes
      .filter((hero) => hero.living && hero.hp < hero.maxHp)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]
    if (!hurt || !attacker.living) return
    let healed = hurt.heal(Math.ceil(amount * (1 + (attacker.perks.heal || 0))))
    if (healed) BattleAnimations.damageNumber(this, hurt, healed, 0x8dff7a)
  },
  // How the attacker's talents make the statuses they cause stronger and longer
  statusBoost: function (attacker) {
    let { drainPower, lasting } = attacker.perks
    return { power: 1 + (drainPower || 0), extra: lasting || 0, from: attacker }
  },
  // Heroes' Burst gauges fill as they land hits and take them. An attack on several foes counts as one
  fillBurst: function (attacker, target, dealt, hit, skill, targets) {
    if (!(skill && (skill.burst || skill.fixed))) {
      let gain = (BURST.hit + (hit.weak ? BURST.weak : 0)) / targets
      this.gainBurst(attacker, gain + (hit.staggered ? BURST.stagger : 0))
    }
    this.gainBurst(target, (BURST.hurt * dealt) / target.maxHp)
  },
  gainBurst: function (hero, gain) {
    // what a pet does fills its master's gauge
    if (hero.master) hero = hero.master
    if (hero.burst === undefined || hero.burst >= 100 || !hero.living) return
    gain *= 1 + (hero.perks.burstGain || 0)
    hero.burst = Math.min(100, hero.burst + gain)
    if (hero.burst === 100) {
      Sfx.boost()
      BattleAnimations.callout(this, hero, { ready: true })
    }
  },
  showSurvival: function (unit) {
    if (!unit.survived) return
    unit.survived = false
    BattleAnimations.callout(this, unit, { survived: true })
  },
  // Talents that answer a hit: HP and MP gained, another turn, and striking back at whoever came close.
  // first is whether this is the first foe the attack hits
  talentsAfterHit: function (attacker, target, hit, skill, first) {
    let { weakMp, followUp, again, critBurst, killHeal, killMp, momentum } =
      attacker.perks
    // the Warrior's Onslaught talent: every attack that lands makes the next ones stronger
    if (momentum && first && !hit.dodged) {
      attacker.momentum = (attacker.momentum || 0) + 1
    }
    if (killHeal && !target.living) {
      let healed = attacker.heal(Math.ceil(attacker.maxHp * killHeal))
      if (healed)
        BattleAnimations.damageNumber(this, attacker, healed, 0x8dff7a)
    }
    if (killMp && !target.living) {
      attacker.heal(0, Math.ceil(attacker.maxMp * killMp))
    }
    if (hit.weak && weakMp) {
      attacker.heal(0, Math.ceil(attacker.maxMp * weakMp))
    }
    if (hit.crit && critBurst) this.gainBurst(attacker, critBurst)
    let extra =
      (hit.staggered && followUp) || (first && Math.random() < (again || 0))
    // once a round at most, and not for thrown items
    if (
      extra &&
      attacker.extraRound !== this.round &&
      this.enemies.some((enemy) => enemy.living) &&
      !(skill && skill.fixed)
    ) {
      attacker.extraRound = this.round
      this.turnQueue.unshift(attacker)
      BattleAnimations.callout(this, attacker, { again: true })
    }
    let close = !attacker.ranged && (!skill || skill.type === 'physical')
    let single = !skill || skill.target !== 'all'
    let countered = !hit.dodged && Math.random() < (target.perks.counter || 0)
    if (close && single && countered && this.enemies.includes(attacker)) {
      BattleAnimations.later(this, 650, () => {
        if (target.living && attacker.living) {
          this.performAction(target, [attacker], null)
        }
      })
    }
  },
  // Rolls for the status an attack can leave behind, returns what to tell the player if it took hold
  inflictStatus: function (attacker, target, skill) {
    let inflict = skill ? skill.inflict : attacker.weaponInflict
    if (!inflict && attacker.perks.venom && !(skill && skill.fixed)) {
      inflict = { status: 'poison', chance: attacker.perks.venom }
    }
    // the Priest's holy fire
    if (!inflict && attacker.perks.scorch && !(skill && skill.fixed)) {
      inflict = { status: 'burn', chance: attacker.perks.scorch }
    }
    let chance = inflict && inflict.chance + (attacker.perks.inflict || 0)
    if (!inflict || Math.random() > chance) return null
    if (!this.afflict(target, inflict.status, this.statusBoost(attacker))) {
      return null
    }
    return `${target.type} ${STATUSES[inflict.status].verb}!`
  },
  // ---- pacts (see boons.js): every hero has their perks, and most work for the party as a whole ----
  pact: function (perk) {
    return (this.heroes[0] && this.heroes[0].perks[perk]) || 0
  },
  // A unit has fallen. A foe's fall burns the others with Funeral Pyre, and restores the party with
  // Circle of Life
  fell: function (unit) {
    BattleAnimations.death(this, unit)
    if (!this.enemies.includes(unit)) return
    let harvest = this.pact('harvest')
    if (harvest) {
      this.heroes
        .filter((hero) => hero.living)
        .forEach((hero) => {
          let healed = hero.heal(
            Math.ceil(hero.maxHp * harvest),
            Math.ceil(hero.maxMp * harvest)
          )
          if (healed) {
            BattleAnimations.damageNumber(this, hero, healed, 0x8dff7a)
          }
        })
    }
    let pyre = this.pact('pyre')
    if (pyre) {
      this.enemies
        .filter((foe) => foe.living)
        .forEach((foe) => this.scorch(foe, unit.maxHp * pyre, 300))
    }
  },
  // Takes HP from a foe after a moment, whatever its defenses
  scorch: function (foe, amount, delay = 250, color = 0xff9a4a) {
    BattleAnimations.later(this, delay, () => {
      if (!foe.living || !foe.scene) return
      let lost = Math.max(1, Math.round(amount))
      foe.loseHp(lost)
      BattleAnimations.damageNumber(this, foe, lost, color)
      BattleAnimations.burst(this, foe, color)
      if (foe.living) BattleAnimations.flash(this, foe)
      else this.fell(foe)
      foe.updateBadges()
    })
  },
  // Gives a unit an ailment. With Thermal Shock, fire and frost meeting on a foe burst. Returns whether
  // it took hold
  afflict: function (unit, status, boost) {
    if (!unit.addStatus(status, boost)) return false
    let shock = this.pact('shock')
    let other = { burn: 'chill', chill: 'burn' }[status]
    if (
      shock &&
      other &&
      unit.statuses[other] !== undefined &&
      this.enemies.includes(unit)
    ) {
      delete unit.statuses[other]
      this.scorch(unit, unit.maxHp * shock * (unit.boss ? 0.25 : 1))
    }
    unit.updateBadges()
    return true
  },
  // A bolt of lightning from this hero, as strong as the better of their attack and magic
  bolt: function (hero, foe, power, after = () => {}) {
    let magic = hero.magic + hero.magicBonus >= hero.damage + hero.attackBonus
    let skill = {
      name: 'Lightning',
      type: magic ? 'magic' : 'physical',
      element: 'lightning',
      power,
    }
    BattleAnimations.zap(this, foe, () => {
      if (!foe.living) return
      let dealt = hero.attack(foe, skill)
      let hit = hero.lastHit || {}
      BattleAnimations.damageNumber(this, foe, dealt, 0xfff070, hit.crit)
      BattleAnimations.callout(this, foe, hit)
      if (!foe.living) this.fell(foe)
      else after(foe)
      foe.updateBadges()
    })
  },
  // Thundersnow: lightning from the strongest hero as every round begins. Returns whether it came
  thundersnow: function () {
    let power = this.pact('thundersnow')
    let foes = this.enemies.filter((enemy) => enemy.living)
    if (!power || !foes.length) return false
    let might = (hero) =>
      Math.max(hero.magic + hero.magicBonus, hero.damage + hero.attackBonus)
    let hero = this.heroes
      .filter((h) => h.living)
      .sort((a, b) => might(b) - might(a))[0]
    this.bolt(hero, Phaser.Utils.Array.GetRandom(foes), power, (foe) =>
      this.afflict(foe, 'chill')
    )
    return true
  },
  // Frozen Fear: a chilled foe may lose its turn, a boss more rarely
  freezesInFear: function (unit) {
    if (!unit.living || unit.statuses.chill === undefined) return false
    if (!this.enemies.includes(unit)) return false
    return Math.random() < this.pact('dread') * (unit.boss ? 0.4 : 1)
  },
  // Wildfire and Summer Storm: what every Burst move brings
  burstPacts: function (hero) {
    let heal = this.pact('burstHeal')
    if (heal) {
      this.heroes
        .filter((ally) => ally.living)
        .forEach((ally) => {
          let healed = ally.heal(Math.ceil(ally.maxHp * heal))
          if (healed) {
            BattleAnimations.damageNumber(this, ally, healed, 0x8dff7a)
          }
        })
    }
    if (this.pact('burstBurn')) {
      this.enemies
        .filter((foe) => foe.living)
        .forEach((foe) => this.afflict(foe, 'burn', this.statusBoost(hero)))
    }
  },
  // What the pacts do when a blow lands: Barbed Mail, Rime Armor and Chain Lightning
  hitPacts: function (attacker, target, dealt, hit, skill) {
    if (hit.dodged) return
    if (this.enemies.includes(attacker) && this.heroes.includes(target)) {
      let reflect = this.pact('reflect')
      if (reflect && dealt)
        this.scorch(attacker, dealt * reflect, 420, 0xd8b0ff)
      if (this.pact('rime') && target.statuses.defend !== undefined) {
        this.afflict(attacker, 'chill')
        this.afflict(attacker, 'weaken')
      }
    }
    let chain = this.pact('chain')
    if (chain && hit.staggered) {
      let hero = attacker.master || attacker
      BattleAnimations.later(this, 200, () =>
        this.enemies
          .filter((foe) => foe.living && foe !== target)
          .forEach((foe) => this.bolt(hero, foe, chain))
      )
    }
  },
  // Healing, boosts and revivals: the light reaches each target, then they take effect
  performSupport: function (user, targets, skill) {
    BattleAnimations.support(this, user, targets, skill, (target) => {
      if (skill.totem) this.plantTotem(user, skill.totem)
      if (skill.recall) this.recallTotems(user)
      if (skill.revive && !target.living) this.revive(target, skill.revive)
      let part = (share, max) => Math.ceil((share || 0) * max)
      let hp =
        (skill.healValue || 0) +
        part(skill.healPart, target.maxHp) +
        Math.round((skill.heal || 0) * (user.magic + user.magicBonus))
      let mp = (skill.manaValue || 0) + part(skill.manaPart, target.maxMp || 0)
      let { itemPower, heal } = user.perks
      let stronger = 1 + ((itemIndex[skill.name] ? itemPower : heal) || 0)
      hp = Math.round(hp * stronger)
      mp = Math.round(mp * stronger)
      // Swiftmend: what is left of a heal over time, all at once
      if (skill.swiftmend) {
        let name = ['bloom', 'renew'].find(
          (status) => target.statuses[status] !== undefined
        )
        if (name) {
          let left = (target.statuses[name] + 1) * target.statusPower[name]
          left += STATUSES[name].burst ? target.statusBurst[name] || 0 : 0
          hp += Math.round(left * skill.swiftmend)
          delete target.statuses[name]
        }
      }
      let before = target.mp
      let healed = target.heal(hp, mp)
      let gained = target.mp - before
      // shields: from the skill, and from healing beyond full HP with the Overflow talent
      let { shieldPower, overflow, lasting, blessBurst } = user.perks
      let shield = Math.round(
        ((skill.shield || 0) * (user.magic + user.magicBonus) +
          (skill.shieldPart || 0) * user.maxHp) *
          (1 + (shieldPower || 0)) +
          (hp - healed) * (overflow || 0)
      )
      if (healed) {
        BattleAnimations.damageNumber(this, target, healed, 0x8dff7a)
      } else if (gained) {
        BattleAnimations.damageNumber(this, target, gained, 0x7ac8ff)
      } else if (shield > 0) {
        BattleAnimations.damageNumber(this, target, shield, 0xbfe4ff)
      }
      if (skill.cures) target.cureStatuses()
      if (skill.burstFill) this.gainBurst(target, skill.burstFill)
      if (shield > 0) target.shield(shield)
      ;(skill.gives || []).forEach((name) =>
        target.addStatus(name, { extra: lasting || 0 })
      )
      if (skill.hot) this.healOverTime(user, target, skill.hot)
      if (skill.cover && target !== user && target.addStatus('cover')) {
        target.coveredBy = user
      }
      if (skill.gives && blessBurst && target !== user) {
        this.gainBurst(target, blessBurst)
      }
      target.updateBadges()
    })
    if (!itemIndex[skill.name] && !skill.burst) {
      this.gainBurst(user, BURST.support)
    }
    this.events.emit('Message', `${user.type} uses ${skill.name}!`)
  },
  // The Druid's Renew and Bloom: healing every turn for a few turns, from the Druid's magic
  healOverTime: function (user, target, { status, power }) {
    let { heal, hotPower, bloomPower, hotCure, lasting } = user.perks
    let amount = Math.round(
      power *
        (user.magic + user.magicBonus) *
        (1 + (heal || 0) + (hotPower || 0))
    )
    if (hotCure) target.cureStatuses()
    if (!target.addStatus(status, { power: amount, extra: lasting || 0 }))
      return
    let burst = STATUSES[status].burst || 0
    target.statusBurst[status] = amount * burst * (1 + (bloomPower || 0))
  },
  // A fallen hero gets back up with part of their HP
  revive: function (hero, part) {
    hero.living = true
    hero.hp = Math.ceil(hero.maxHp * part)
    hero.setVisible(true).setAlpha(1).setScale(hero.scaleX)
    this.events.emit('Revived', this.heroes.indexOf(hero))
  },
  // Shows the battle message for a finished action
  reportAction: function (attacker, targets, skill, results, notes = []) {
    let message
    if (targets.length === 1 && (attacker.lastHit || {}).dodged) {
      message = `${targets[0].type} dodges ${attacker.type}'s attack!`
    } else if (!skill) {
      message = `${attacker.type} attacks ${targets[0].type} for ${results[0]} damage`
    } else if (skill.target === 'all') {
      // damage differs per target because of defenses, so no number here
      let side = this.heroes.includes(attacker) ? 'enemies' : 'heroes'
      message = `${attacker.type} uses ${skill.name} on all ${side}!`
    } else if (skill.tally && skill.tally.hits++ > 0) {
      let tally = skill.tally
      tally.damage += results[0]
      message = `${attacker.type} uses ${skill.name}: ${tally.hits} hits, ${tally.damage} damage!`
    } else {
      if (skill.tally) skill.tally.damage = results[0]
      message = `${attacker.type} uses ${skill.name}: ${results[0]} damage!`
    }
    // as many notes as fit on the second line
    let second = notes.slice(0, 2).join(' ')
    if (second.length > 46) second = notes[0]
    if (second) message += `\n${second}`
    this.events.emit('Message', message)
  },
  // End battle, clean up data
  endBattle: function () {
    // clear state, remove sprites
    this.time.removeAllEvents()
    this.clearDamagePreview()
    this.heroes.length = 0
    this.enemies.length = 0
    for (var i = 0; i < this.units.length; i++) {
      this.units[i].destroy()
    }
    ;(this.pets || []).forEach((pet) => pet.destroy())
    this.pets = []
    ;(this.totems || []).forEach((totem) => {
      totem.image.destroy()
      totem.shadow.destroy()
    })
    this.totems = []
    // clear arrays
    this.heroes = []
    this.enemies = []
    this.units = []
    // sleep the UI
    this.scene.stop('UIScene')
  },

  // Handle victory, give xp and loot and show victory scene
  endBattleVictory: function () {
    let totalXp = 0
    // opens the stairs it guarded
    let ending = false
    const run = Run.of(this.registry)
    if (this.enemies.some((enemy) => enemy.boss)) {
      const type = run.area.boss
      ending = Run.beatBoss(this.registry)
      Town.earn(this.registry, RENOWN.boss * Math.min(run.part, 3))
      this.earn((legacy) => {
        legacy.bosses += 1
        if (type && !legacy.beatenTypes.includes(type)) {
          legacy.beatenTypes.push(type)
        }
        if (ending) {
          legacy.wins += 1
          // every hero in the party shares the glory
          this.heroes.forEach((hero) => {
            legacy.classWins[hero.type] = (legacy.classWins[hero.type] || 0) + 1
          })
        }
      })
      // slaying the dragon on a trial opens the next one
      if (ending) this.registry.set('trialOpened', Trials.clear(run))
    }
    let totalLoot = []
    // those who ran off give nothing
    let beaten = this.enemies.filter((enemy) => !enemy.fled)
    // add enemies xp and loot to totals, every loot table entry has its own drop chance
    for (let i = 0; i < beaten.length; i++) {
      let enemy = beaten[i]
      totalXp += enemy.xpDrop
      totalLoot.push(...Loot.rollDrops(enemy))
    }
    // a beaten elite leaves a boon to choose on the map, and gear with the armory's Trophy Hunters
    if (this.eliteId !== null && beaten.some((enemy) => enemy.elite)) {
      this.registry.set('eliteSpoils', this.eliteId)
      Legacy.count('elites')
      let floor = this.registry.get('floor') || 1
      for (let i = 0; i < Town.rank('trophies'); i++) {
        totalLoot.push(Loot.rollGear(floor + 2))
      }
    }
    if (this.game.inventory) {
      totalLoot.forEach((drop) => this.game.inventory.addItem(drop, 1))
    }
    // the town's study hall teaches heroes to learn more from each battle
    totalXp = Math.round(totalXp * Town.xpFactor())
    for (let i = 0; i < this.heroes.length; i++) {
      this.heroes[i].xp += totalXp
    }
    Town.earn(this.registry, RENOWN.battle)

    let gold = Gold.reward(beaten, this.heroes)
    // and more for a battle won well
    const feats = Feats.earned(this)
    gold *= (1 + (Trials.mods(run).gold || 0)) * (1 + Feats.gold(feats))
    gold = Math.round(gold)
    this.registry.set('gold', (this.registry.get('gold') || 0) + gold)
    // counted for the bounties on the town's notice board
    Legacy.record((legacy) => {
      legacy.stats.foes = (legacy.stats.foes || 0) + beaten.length
      legacy.stats.gold = (legacy.stats.gold || 0) + gold
    })
    this.registry.set('wins', (this.registry.get('wins') || 0) + 1)

    const lootData = {
      xp: totalXp,
      gold,
      ending,
      loot: totalLoot,
      feats: feats.map(({ name }) => name),
      featGold: Feats.gold(feats),
      levelUps: this.saveHeroData() || [],
    }
    Music.play('victory')
    this.scene.sleep('UIScene')
    this.scene.pause()
    this.scene.launch('VictoryScene', lootData)
  },
  // Every hero has fallen, the run ends at the game over screen
  // Keepsakes earned for later runs are announced at the next camp, or when the run is over
  earn: function (change) {
    let earned = this.registry.get('earned') || []
    this.registry.set('earned', earned.concat(Legacy.record(change)))
  },
  // The run is over, so its save goes too
  gameOver: function () {
    saveSystem.deleteSave()
    this.earn((legacy) => (legacy.runs += 1))
    Music.stop()
    this.scene.stop('UIScene')
    this.cameras.main.fadeOut(800, 0, 0, 0)
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.launch('GameOverScene')
      this.scene.pause()
    })
  },
  // Save hero data after battle to preserve progress, returns the heroes that leveled up
  saveHeroData: function () {
    let partyData = this.registry.get('partyData')
    let levelUps = []
    for (let i = 0; i < partyData.length; i++) {
      let hero = this.heroes[i]
      let xpReq = Progression.xpToNext(hero.level)
      let startLevel = hero.level

      while (hero.xp >= xpReq) {
        hero.xp -= xpReq
        hero.levelUp()
        xpReq = Progression.xpToNext(hero.level)
      }
      if (hero.level > startLevel) {
        levelUps.push({
          type: hero.type,
          level: hero.level,
          talent:
            Talents.points(hero.level) > Talents.points(startLevel) &&
            Talents.left({ ...partyData[i], level: hero.level }) > 0,
        })
      }

      // heroes knocked out during a won battle get back up with 1 HP
      partyData[i].hp = Math.max(hero.hp, 1)
      partyData[i].maxHp = hero.maxHp
      // a won battle gives everyone a moment to gather their strength
      partyData[i].mp = Math.min(
        hero.maxMp,
        hero.mp + Math.ceil(hero.maxMp * WIN_MP)
      )
      partyData[i].maxMp = hero.maxMp
      partyData[i].level = hero.level
      partyData[i].damage = hero.damage
      partyData[i].magic = hero.magic
      partyData[i].speed = hero.speed
      partyData[i].xp = hero.xp
      partyData[i].burst = hero.burst
      partyData[i].skills = hero.skills
    }
    this.registry.set('partyData', partyData)
    saveSystem.saveGame(this.registry)
    return levelUps
  },
})

// ----------------------------------- MENUS ---------------------------------------
// Low windows along the bottom of the wide screen: enemy names on the left (the command list opens
// over them), the party's HP and MP on the right, and the skill list rising over both while a skill
// is picked. They reach into the wide screen's margins, so the battlefield keeps most of the screen
const UI_TOP = 170
const UI_H = 68
// the screen's left edge in layout units is -HD.OFFSET_X, the windows keep a small margin from it
const LEFT_X = 6 - Math.round(HD.OFFSET_X)
const LEFT_W = 134
const PARTY_X = LEFT_X + LEFT_W + 3
const PARTY_W = 320 + Math.round(HD.OFFSET_X) - 6 - PARTY_X
const TEXT_Y = UI_TOP + 14
const HERO_ROW = 18
// columns of the party window: right edges of the HP and MP numbers, with gauges under them
const HP_RIGHT = 258
const HP_W = 78
const MP_RIGHT = 350
const MP_W = 62
// the Burst gauge, under the name
const BURST_W = 40
// the skill list's window
const SKILLS_H = 86
const SKILLS_TOP = 238 - SKILLS_H
// rows the list shows at once, the rest scrolls
const LIST_ROWS = 6
const LIST_ROW = 12
// right edge of the MP costs and item counts, from the list's left edge
const LIST_RIGHT = 150
// what the battle menus call each kind of target
const TARGET_NAMES = {
  all: 'All foes',
  party: 'Whole party',
  self: 'Self',
  ally: 'One ally',
  fallen: 'Fallen ally',
}

// Base menu item class
var MenuItem = new Phaser.Class({
  Extends: GameText,

  initialize: function MenuItem(x, y, text, scene) {
    GameText.call(this, scene, x, y, text, 8)

    this.setOrigin(0, 0.5)
    // greyed out: a skill the hero can't afford, a fallen hero
    this.disabled = false
  },

  select: function () {
    this.setFont('pressstarty')
  },

  deselect: function () {
    this.setFont(this.disabled ? 'pressstartg' : 'pressstart')
  },

  setDisabled: function (disabled) {
    this.disabled = disabled
    if (this.font !== 'pressstarty') this.deselect()
  },

  unitKilled: function () {
    this.active = false
    this.visible = false
  },
})

// Base menu class
var Menu = new Phaser.Class({
  Extends: Phaser.GameObjects.Container,

  initialize: function Menu(x, y, scene, spacing) {
    Phaser.GameObjects.Container.call(this, scene, x, y)
    this.menuItems = []
    this.menuItemIndex = 0
    this.x = x
    this.y = y
    // pixels between rows
    this.spacing = spacing || 15
    this.selected = false
  },
  addMenuItem: function (unit) {
    var menuItem = new MenuItem(
      0,
      this.menuItems.length * this.spacing,
      unit,
      this.scene
    )
    this.menuItems.push(menuItem)
    this.add(menuItem)
    return menuItem
  },
  moveSelectionUp: function () {
    this.menuItems[this.menuItemIndex].deselect()
    do {
      this.menuItemIndex--
      if (this.menuItemIndex < 0) this.menuItemIndex = this.menuItems.length - 1
    } while (!this.menuItems[this.menuItemIndex].active)
    this.menuItems[this.menuItemIndex].select()
  },
  moveSelectionDown: function () {
    this.menuItems[this.menuItemIndex].deselect()
    do {
      this.menuItemIndex++
      if (this.menuItemIndex >= this.menuItems.length) this.menuItemIndex = 0
    } while (!this.menuItems[this.menuItemIndex].active)
    this.menuItems[this.menuItemIndex].select()
  },
  select: function (index) {
    if (!index) index = 0
    this.menuItems[this.menuItemIndex].deselect()
    this.menuItemIndex = index
    while (!this.menuItems[this.menuItemIndex].active) {
      this.menuItemIndex++
      if (this.menuItemIndex >= this.menuItems.length) this.menuItemIndex = 0
      if (this.menuItemIndex == index) return
    }
    this.menuItems[this.menuItemIndex].select()
    this.selected = true
  },
  deselect: function () {
    this.menuItems[this.menuItemIndex].deselect()
    this.menuItemIndex = 0
    this.selected = false
  },
  confirm: function () {},
  clear: function () {
    for (var i = 0; i < this.menuItems.length; i++) {
      this.menuItems[i].destroy()
    }
    this.menuItems.length = 0
    this.menuItemIndex = 0
  },
  remap: function (units) {
    this.clear()
    for (var i = 0; i < units.length; i++) {
      var unit = units[i]
      var item = this.addMenuItem(unit.type)
      // long names (Death Knight) shrink to end before the HP gauge
      var room = this.nameRoom || Infinity
      if (item.width > room) {
        item.setFontSize(`${(8 * 1.35 * room) / item.width}px`)
      }
      unit.setMenuItem(item)
    }
    this.menuItemIndex = 0
  },
})
// List of skills or items to pick from, inherits from base Menu class. Its window covers the whole bottom
// of the screen, with details of the highlighted entry on the right. Long lists scroll
let ListMenu = new Phaser.Class({
  Extends: Menu,
  initialize: function ListMenu(x, y, scene) {
    Menu.call(this, x, y, scene, LIST_ROW)
    this.top = 0
    this.add(
      Ui.window(
        scene,
        LEFT_X - x,
        SKILLS_TOP - y,
        PARTY_X + PARTY_W - LEFT_X,
        SKILLS_H
      )
    )
    // small arrows where the list goes on
    this.arrows = [
      scene.add.triangle(LIST_RIGHT + 12, 2, 0, 4, 3, 0, 6, 4, 0xffe27a),
      scene.add.triangle(LIST_RIGHT + 12, 60, 0, 0, 3, 4, 6, 0, 0xffe27a),
    ]
    this.add(this.arrows)
    this.infoLines = [
      'pressstarty',
      'pressstartb',
      'pressstart',
      'pressstartg',
    ].map((font, i) => {
      let line = scene.add
        .gameText(214 - x, 4 + i * 15, font, '', 8)
        .setOrigin(0, 0.5)
      this.add(line)
      return line
    })
  },
  // entries: [{ name, detail, disabled }], detail is the MP cost or how many there are
  remapList: function (entries) {
    this.menuItems.forEach((item) => item.detail.destroy())
    this.clear()
    entries.forEach(({ name, detail, disabled, gold }) => {
      let item = this.addMenuItem(name)
      item.actionName = name
      item.detail = this.scene.add
        .gameText(
          LIST_RIGHT,
          0,
          gold ? 'pressstarty' : disabled ? 'pressstartg' : 'pressstartb',
          detail,
          8
        )
        .setOrigin(1, 0.5)
      this.add(item.detail)
      item.setDisabled(disabled)
    })
    this.top = 0
    this.scrollToSelection()
  },
  scrollToSelection: function () {
    let last = Math.max(0, this.menuItems.length - LIST_ROWS)
    this.top = Math.min(this.top, last, this.menuItemIndex)
    this.top = Math.max(this.top, this.menuItemIndex - LIST_ROWS + 1)
    this.menuItems.forEach((item, i) => {
      let row = i - this.top
      let shown = row >= 0 && row < LIST_ROWS
      item.setVisible(shown).y = row * LIST_ROW
      item.detail.setVisible(shown).y = row * LIST_ROW
    })
    this.arrows[0].visible = this.top > 0
    this.arrows[1].visible = this.top < last
  },
  select: function (index) {
    Menu.prototype.select.call(this, index)
    this.scrollToSelection()
  },
  moveSelectionUp: function () {
    Menu.prototype.moveSelectionUp.call(this)
    this.scrollToSelection()
  },
  moveSelectionDown: function () {
    Menu.prototype.moveSelectionDown.call(this)
    this.scrollToSelection()
  },

  confirm: function () {
    let item = this.menuItems[this.menuItemIndex]
    this.scene.events.emit('ListSelected', item.actionName)
  },

  showInfo: function (hero, skill) {
    this.infoLines[0].setText(hero.type)
    this.infoLines[1].setText(`MP ${hero.mp}/${hero.maxMp}`)
    this.infoLines[2].setText(TARGET_NAMES[skill.target] || 'One foe')
    let kinds = attackKinds(hero, skill).map((kind) => KINDS[kind])
    this.infoLines[3].setText(
      skill.burst
        ? 'Burst'
        : skill.type === 'support'
          ? 'Support'
          : kinds.join(', ') || 'Physical'
    )
  },
})
// Menu for selecting heroes, inherits from base Menu class. Shows the party in the party window,
// where a fallen hero stays, greyed out
var HeroesMenu = new Phaser.Class({
  Extends: Menu,

  initialize: function HeroesMenu(x, y, scene) {
    Menu.call(this, x, y, scene, HERO_ROW)
  },
  remap: function (units) {
    Menu.prototype.remap.call(this, units)
    this.menuItems.forEach((item) => {
      item.unitKilled = function () {
        this.active = false
        this.setDisabled(true)
      }
    })
  },
  // Which heroes can be picked: those standing, or only the fallen ones for a revival
  allow: function (heroes, fallen) {
    heroes.forEach((hero, i) => {
      this.menuItems[i].active = fallen ? !hero.living : hero.living
    })
  },
  confirm: function () {
    this.scene.events.emit('Ally', this.menuItemIndex)
  },
})
// Menu for selecting actions, inherits from base Menu class. Its window opens over the enemy list
var ActionsMenu = new Phaser.Class({
  Extends: Menu,

  initialize: function ActionsMenu(x, y, scene) {
    Menu.call(this, x, y - 1, scene, 14)
    this.add(Ui.window(scene, LEFT_X - x, UI_TOP - y + 1, LEFT_W, UI_H))
    ;['Attack', 'Skills', 'Items', 'Defend'].forEach((name) =>
      this.addMenuItem(name)
    )
    // a star beside Skills when the hero's Burst is ready
    this.burstStar = scene.add.image(36, 14, 'icon-burst').setScale(1.3)
    this.add(this.burstStar)
  },
  confirm: function () {
    this.scene.events.emit(
      ['SelectedAction', 'SelectedSkills', 'SelectedItems', 'SelectedDefend'][
        this.menuItemIndex
      ]
    )
  },
})
// Menu for selecting enemies, inherits from base Menu class
var EnemiesMenu = new Phaser.Class({
  Extends: Menu,

  initialize: function EnemiesMenu(x, y, scene) {
    Menu.call(this, x, y, scene)
  },
  confirm: function () {
    this.scene.events.emit('Enemy', this.menuItemIndex)
  },
})

// HP and MP of each hero beside their name in the party window, with gauges under the numbers.
// Low HP turns yellow and a fallen hero's red
var PartyStatus = new Phaser.Class({
  Extends: Phaser.GameObjects.Container,

  initialize: function PartyStatus(scene) {
    Phaser.GameObjects.Container.call(this, scene, 0, 0)
    // a soft gold band behind the hero whose turn it is
    this.turnBand = scene.add
      .image(PARTY_X + 4, 0, 'ui-rowglow')
      .setOrigin(0, 0.5)
      .setDisplaySize(PARTY_W - 8, HERO_ROW - 2)
      .setVisible(false)
    this.gauges = scene.add.graphics()
    // the HP the foes' next turns will take, pulsing over the gauges
    this.threat = scene.add.graphics()
    this.add([this.turnBand, this.gauges, this.threat])
    this.rows = []
  },
  remap: function (heroes) {
    this.rows.forEach((row) => row.texts.forEach((text) => text.destroy()))
    this.rows = heroes.map((hero, i) => {
      let y = TEXT_Y + i * HERO_ROW
      let hp = this.scene.add
        .gameText(HP_RIGHT, y - 1, 'pressstart', '', 8)
        .setOrigin(1, 0.5)
      let mp = this.scene.add
        .gameText(MP_RIGHT, y - 1, 'pressstart', '', 8)
        .setOrigin(1, 0.5)
      // small labels at the start of each gauge
      let hpLabel = this.scene.add
        .gameText(HP_RIGHT - HP_W, y - 0.5, 'pressstarty', 'HP', 5.5)
        .setOrigin(0, 0.5)
      let mpLabel = this.scene.add
        .gameText(MP_RIGHT - MP_W, y - 0.5, 'pressstartb', 'MP', 5.5)
        .setOrigin(0, 0.5)
      // how much the foes' next turns take stands in place of the HP label
      let loss = this.scene.add
        .gameText(HP_RIGHT - HP_W, y - 0.5, 'pressstartr', '', 7)
        .setOrigin(0, 0.5)
      let texts = [hp, mp, hpLabel, mpLabel, loss]
      this.add(texts)
      return { hero, hp, mp, hpLabel, loss, y, texts }
    })
    this.refresh(true)
  },
  // Called every frame, only redraws when a number has changed
  refresh: function (force, turn = -1, battle = null) {
    this.threat.alpha = 0.55 + 0.45 * Math.sin(this.scene.time.now / 170)
    let losses = this.rows.map(({ hero }) =>
      battle ? Intents.incoming(battle, hero) : 0
    )
    let state =
      this.rows
        .map(
          ({ hero }, i) =>
            `${hero.hp}/${hero.mp}/${hero.burst}/${losses[i]}/${Icons.ofUnit(hero)}`
        )
        .join() + turn
    if (!force && state === this.state)
      return // statuses beside the Burst gauge, under the name's end
    ;(this.icons || []).forEach((icon) => icon.destroy())
    this.icons = this.rows.flatMap((row) =>
      Icons.ofUnit(row.hero)
        .slice(0, 3)
        .map((name, i) =>
          this.scene.add.image(162 + i * 6.4, row.y + 7.5, `icon-${name}`)
        )
    )
    this.add(this.icons)
    let active = this.rows[turn]
    this.turnBand.setVisible(!!active)
    if (active) this.turnBand.y = active.y + 2
    this.state = state
    this.gauges.clear()
    this.threat.clear()
    this.rows.forEach((row, i) => {
      let hero = row.hero
      let loss = Math.min(losses[i], hero.hp)
      let deadly = loss >= hero.hp
      row.hpLabel.setVisible(!loss)
      row.loss.setText(loss ? `-${losses[i]}` : '')
      row.loss.setFont(deadly ? 'pressstartr' : 'pressstarty')
      if (loss) {
        let part = HP_W / hero.maxHp
        this.threat
          .fillStyle(deadly ? 0xff2020 : 0xfff0d0, 1)
          .fillRect(
            HP_RIGHT - HP_W + (hero.hp - loss) * part,
            row.y + 6,
            loss * part,
            2.5
          )
      }
      row.hp.setText(`${hero.hp}/${hero.maxHp}`)
      row.hp.setFont(
        hero.hp <= 0
          ? 'pressstartr'
          : hero.hp < hero.maxHp / 4
            ? 'pressstarty'
            : 'pressstart'
      )
      row.mp.setText(`${hero.mp}/${hero.maxMp}`)
      let hpRatio = hero.hp / hero.maxHp
      this.gauge(
        HP_RIGHT - HP_W,
        row.y + 6,
        HP_W,
        hpRatio,
        hpRatio > 0.5
          ? [0xd8ffa0, 0x58c840, 0x1e7a2a]
          : hpRatio > 0.25
            ? [0xfff2a0, 0xf0b828, 0x9a5a10]
            : [0xffc0a0, 0xe84830, 0x8a1418]
      )
      this.gauge(
        MP_RIGHT - MP_W,
        row.y + 6,
        MP_W,
        hero.mp / hero.maxMp,
        [0xd0f0ff, 0x48a0f8, 0x1a3cae]
      )
      this.gauge(
        PARTY_X + 25,
        row.y + 6,
        BURST_W,
        hero.burst / 100,
        hero.burst >= 100
          ? [0xffffe0, 0xffe27a, 0xf0a020]
          : [0xf0b860, 0xc07820, 0x7a3c10]
      )
    })
  },
  // A slim gauge: a dark sunken track, the fill shaded from a bright top edge to a deep bottom, and
  // a glint along its top
  gauge: function (x, y, width, ratio, [light, base, deep]) {
    let fill = width * Math.max(0, Math.min(1, ratio))
    let g = this.gauges
    g.fillStyle(0x000000, 0.55).fillRoundedRect(
      x - 0.6,
      y - 0.6,
      width + 1.2,
      3.7,
      1.4
    )
    g.fillStyle(0x10142e, 1).fillRoundedRect(x, y, width, 2.5, 1)
    if (fill < 0.5) return
    g.fillGradientStyle(light, light, deep, deep, 1)
    g.fillRect(x, y, fill, 2.5)
    g.fillStyle(base, 0.6).fillRect(x, y + 0.9, fill, 0.8)
    g.fillStyle(0xffffff, 0.55).fillRect(
      x + 0.4,
      y + 0.25,
      Math.max(0, fill - 0.8),
      0.35
    )
  },
})

// The units still to act this round, at the left edge of the screen: the one acting on top
const ORDER_X = LEFT_X + 1
const ORDER_W = 25
const ORDER_H = 17
// where the head is across a monster's sprite, for its picture here
const HEADS = { 'dragon-orange': 0.8, 'dragon-blue': 0.8, 'boss-dragon': 0.8 }
// The head and shoulders of a unit's small map sprite, w by h with its top left corner at x, y
const portrait = function (scene, unit, hero, x, y, w, h) {
  let key = unit.texture.key
  let image = scene.add
    .image(0, 0, hero ? key.replace('battler', 'map') : `${key}-mini`)
    .setOrigin(0, 0)
  let left = Phaser.Math.Clamp(
    image.width * (HEADS[key] || (hero ? 0.5 : 0.62)) - w / 2,
    Math.min(0, (image.width - w) / 2),
    Math.max(0, image.width - w)
  )
  let top = Math.min(0, image.height - h)
  return image
    .setCrop(Math.max(0, left), 0, w, h)
    .setPosition(x - left, y - top)
}
var TurnOrder = new Phaser.Class({
  Extends: Phaser.GameObjects.Container,

  initialize: function TurnOrder(scene) {
    Phaser.GameObjects.Container.call(this, scene, 0, 0)
  },
  refresh: function (battle) {
    let acting = battle.units[battle.index]
    let units = [acting, ...(battle.turnQueue || [])].filter(
      (unit) => unit && unit.living
    )
    let state = units.map((unit) => battle.units.indexOf(unit)).join()
    if (state === this.state) return
    this.state = state
    this.removeAll(true)
    units.forEach((unit, i) => this.addUnit(battle, unit, i))
  },
  addUnit: function (battle, unit, i) {
    let hero = battle.heroes.includes(unit)
    let y = 6 + i * (ORDER_H + 2)
    let plate = this.scene.add.graphics()
    plate
      .fillStyle(hero ? 0x16265e : 0x4a1424, 0.78)
      .fillRoundedRect(ORDER_X, y, ORDER_W, ORDER_H, 2)
    plate
      .lineStyle(i ? 0.4 : 0.9, i ? 0xc9a65a : 0xffe27a, i ? 0.7 : 1)
      .strokeRoundedRect(ORDER_X, y, ORDER_W, ORDER_H, 2)
    let image = portrait(
      this.scene,
      unit,
      hero,
      ORDER_X + 1,
      y + 1,
      ORDER_W - 2,
      ORDER_H - 2
    )
    this.add([plate, image])
  },
})

// What each foe does next, on a small plate over its head: what it strikes with, for how much damage,
// and the hero it is after (see intents.js). Kept below the message window
const PLATE_H = 11
const PLATE_TOP = 43
// plate and rim colors by tone
const TONES = {
  attack: [0x3a1626, 0xd88a6a],
  danger: [0x7a1018, 0xffc060],
  ready: [0x4a2c0c, 0xffb84a],
  support: [0x143a24, 0x8dd88a],
  lost: [0x2c3350, 0xffe27a],
}
var IntentPlates = new Phaser.Class({
  Extends: Phaser.GameObjects.Container,

  initialize: function IntentPlates(scene) {
    Phaser.GameObjects.Container.call(this, scene, 0, 0)
    this.plates = new Map()
    this.fade = 1
  },
  // Called every frame: a plate is only made again when what it shows has changed. They step back while
  // an action plays out, and are there in full when the player chooses
  refresh: function (battle, time, choosing) {
    this.fade = Phaser.Math.Linear(this.fade, choosing ? 1 : 0.3, 0.12)
    let shown = battle.round
      ? battle.enemies.filter((foe) => foe.living && !foe.acting && foe.scene)
      : []
    for (let [foe, { plate }] of this.plates) {
      if (shown.includes(foe)) continue
      plate.destroy()
      this.plates.delete(foe)
    }
    shown.forEach((foe) => {
      let intent = Intents.show(battle, foe)
      let heroes = (intent.heroes || []).map((h) => battle.heroes.indexOf(h))
      let state = [intent.icons, intent.amount, heroes, intent.tone].join('/')
      let known = this.plates.get(foe)
      if (!known || known.state !== state) {
        if (known) known.plate.destroy()
        let plate = this.makePlate(intent)
        this.plates.set(foe, { plate, state })
        // new plans pop in
        this.scene.tweens.add({
          targets: plate,
          scale: { from: known ? 1.15 : 0.5, to: 1 },
          duration: 180,
          ease: 'Back.easeOut',
        })
      }
      let { plate } = this.plates.get(foe)
      let top = foe.groundY - foe.displayHeight - (foe.hovering ? 9 : 0)
      plate.setPosition(foe.x, Math.max(PLATE_TOP, top - PLATE_H / 2 - 1))
      plate.setAlpha(
        foe.alpha *
          this.fade *
          (intent.tone === 'danger' ? 0.8 + 0.2 * Math.sin(time / 130) : 1)
      )
    })
  },
  makePlate: function ({ icons, amount, heroes = [], all, tone }) {
    let [fill, rim] = TONES[tone]
    let [parts, extras] = [icons.slice(0, 1), icons.slice(1)].map((names) =>
      names.map((name) => [
        this.scene.add.image(0, 0, `icon-${name}`).setScale(1.2),
        Icons.SIZE * 1.2,
      ])
    )
    if (amount) {
      let text = this.scene.add
        .gameText(
          0,
          0,
          tone === 'danger' ? 'pressstarty' : 'pressstart',
          String(amount),
          8
        )
        .setOrigin(0.5)
      parts.push([text, text.width - 1])
    }
    // what else it brings comes after the damage
    parts.push(...extras)
    if (all) {
      let text = this.scene.add
        .gameText(0, 0, 'pressstarty', 'ALL', 6)
        .setOrigin(0.5)
      parts.push([text, text.width - 1])
    } else if (heroes[0]) {
      parts.push([null, 10])
    }
    let gap = 1.2
    let width = parts.reduce((sum, [, w]) => sum + w + gap, 3.4 - gap)
    let back = this.scene.add.graphics()
    let box = [-width / 2, -PLATE_H / 2, width, PLATE_H, 2.4]
    back.fillStyle(fill, 0.86).fillRoundedRect(...box)
    back.lineStyle(0.5, rim, 0.95).strokeRoundedRect(...box)
    // points down at the foe
    back
      .fillStyle(rim, 0.95)
      .fillTriangle(-2, PLATE_H / 2, 2, PLATE_H / 2, 0, PLATE_H / 2 + 2)
    let x = -width / 2 + 1.7
    let things = parts.map(([thing, w]) => {
      let at = x
      x += w + gap
      if (thing) return thing.setX(at + w / 2)
      return portrait(this.scene, heroes[0], true, at, -4.5, w, 9)
    })
    let plate = this.scene.add.container(0, 0, [back, ...things])
    this.add(plate)
    return plate
  },
})

// ------------------------------ UI SCENE ----------------------------
// UI scene to handle menus and player input during battle
export var UIScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function UIScene() {
    Phaser.Scene.call(this, { key: 'UIScene' })
  },

  create: function () {
    // the enemy and party windows are always open, the others open over them
    Ui.window(this, LEFT_X, UI_TOP, LEFT_W, UI_H)
    Ui.window(this, PARTY_X, UI_TOP, PARTY_W, UI_H)

    this.menus = this.add.container()

    this.enemiesMenu = new EnemiesMenu(LEFT_X + 22, TEXT_Y, this)
    this.heroesMenu = new HeroesMenu(PARTY_X + 22, TEXT_Y - 1.6, this)
    this.heroesMenu.nameRoom = HP_RIGHT - HP_W - PARTY_X - 24
    this.partyStatus = new PartyStatus(this)
    this.actionsMenu = new ActionsMenu(LEFT_X + 22, TEXT_Y, this)
    this.skillsMenu = new ListMenu(LEFT_X + 22, SKILLS_TOP + 13, this)
    // the hero whose turn it is, while the player picks their action
    this.turnHero = -1
    this.turnOrder = new TurnOrder(this)
    this.intents = new IntentPlates(this)
    // the last target and each hero's last command and skill are where the cursor starts
    this.memory = { heroes: (this.memory || {}).heroes || {}, target: 0 }
    // the command list opens when a hero's turn comes
    this.actionsMenu.visible = false
    this.skillsMenu.visible = false

    this.currentMenu = this.actionsMenu

    this.menus.add([
      this.intents,
      this.enemiesMenu,
      this.heroesMenu,
      this.partyStatus,
      this.actionsMenu,
      this.skillsMenu,
      this.turnOrder,
    ])
    // hand cursor beside the highlighted entry of the menu in use
    this.pointer = Ui.pointer(this).setVisible(false)
    // a gold crystal turning above the hero whose turn it is
    this.turnMarker = this.add
      .image(0, 0, 'ui-marker')
      .setOrigin(0.5, 1)
      .setVisible(false)
    this.tweens.add({
      targets: this.turnMarker,
      scaleX: { from: 1, to: 0.3 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.battleScene = this.scene.get('BattleScene')

    this.input.keyboard.off('keydown')
    this.input.keyboard.on('keydown', this.onKeyInput, this)

    this.battleScene.events.off('PlayerSelect')
    this.battleScene.events.on('PlayerSelect', this.onPlayerSelect, this)

    this.events.off('SelectedAction')
    this.events.on('SelectedAction', this.onSelectedAction, this)
    this.events.off('SelectedSkills')
    this.events.on('SelectedSkills', this.onSelectedSkills, this)
    this.events.off('SelectedItems')
    this.events.on('SelectedItems', this.onSelectedItems, this)
    this.events.off('SelectedDefend')
    this.events.on('SelectedDefend', () => this.act('defend'), this)
    this.events.off('ListSelected')
    this.events.on('ListSelected', this.onListSelected, this)
    this.events.off('Ally')
    this.events.on('Ally', this.onAlly, this)

    this.events.off('Enemy')
    this.events.on('Enemy', this.onEnemy, this)

    this.battleScene.events.off('noMana')
    this.battleScene.events.on('noMana', this.onNoMana, this)

    this.battleScene.events.off('Revived')
    this.battleScene.events.on('Revived', this.onRevived, this)

    this.sys.events.on('wake', this.createMenu, this)

    this.battleScene.applySpeed(this)
    this.message = new Message(this, this.battleScene.events)
    this.add.existing(this.message)

    this.createMenu()
  },
  createMenu: function () {
    this.remapHeroes()
    this.remapEnemies()
  },
  // Keeps the party window's numbers current and moves the hand cursor to the highlighted entry
  update: function (time) {
    let battle = this.battleScene
    let turn = this.turnHero
    let hero = battle.heroes[turn]
    this.partyStatus.refresh(false, turn, battle)
    this.intents.refresh(battle, time, turn >= 0)
    this.turnOrder.refresh(battle)
    // the windows are glass: hide the lists under an open command or skill window
    this.enemiesMenu.visible =
      !this.actionsMenu.visible && !this.skillsMenu.visible
    this.heroesMenu.visible = this.partyStatus.visible =
      !this.skillsMenu.visible
    this.turnMarker.setVisible(!!(hero && hero.living))
    if (hero) {
      this.turnMarker.setPosition(
        hero.x,
        hero.y - hero.displayHeight / 2 - 2 + Math.sin(time / 240) * 1.5
      )
    }
    let menu = this.currentMenu
    let item =
      menu &&
      menu.selected &&
      menu.visible &&
      menu.menuItems[menu.menuItemIndex]
    this.pointer.setVisible(!!item)
    if (item) this.pointer.pointAt(menu.x + item.x, menu.y + item.y)
  },
  // The hero choosing an action
  actor: function () {
    return this.battleScene.heroes[this.turnHero]
  },
  // What this hero did last: { command, skill }
  remembered: function () {
    let heroes = this.memory.heroes
    return (heroes[this.actor().type] = heroes[this.actor().type] || {})
  },
  // Closes the menus and sends the choice to the battle
  act: function (action, target) {
    // an attack or a skill, after an item or a turn spent defending the hero goes back to it
    if (action === 'attack') this.remembered().command = 0
    else if (action !== 'defend' && !itemIndex[action]) {
      Object.assign(this.remembered(), { command: 1, skill: action })
    }
    this.clearPreview()
    this.currentMenu = null
    this.selectedAction = null
    this.actionsMenu.visible = false
    this.skillsMenu.visible = false
    this.heroesMenu.allow(this.battleScene.heroes)
    this.heroesMenu.deselect()
    this.actionsMenu.deselect()
    this.enemiesMenu.deselect()
    this.turnHero = -1
    this.battleScene.receivePlayerSelection(action, target)
  },
  onEnemy: function (index) {
    this.memory.target = index
    this.act(this.selectedAction || 'attack', index)
  },
  onAlly: function (index) {
    this.act(this.selectedAction, index)
  },
  // Handle player selection of a hero, show action menu
  onPlayerSelect: function (id) {
    this.turnHero = id
    this.heroesMenu.select(id)
    this.actionsMenu.select(this.remembered().command || 0)
    this.actionsMenu.burstStar.visible = this.actor().burst >= 100
    this.actionsMenu.visible = true
    this.skillsMenu.visible = false
    this.currentMenu = this.actionsMenu
  },
  // Handle action selection: the command window closes so the enemy list can be used to pick a target
  onSelectedAction: function () {
    // a basic attack, even after backing out of a skill's targeting
    this.selectedAction = null
    this.actionsMenu.visible = false
    this.enemiesMenu.previousMenu = this.actionsMenu
    this.currentMenu = this.enemiesMenu
    this.enemiesMenu.select(this.memory.target)
    this.showTargetPreview()
  },
  onSelectedSkills: function () {
    let hero = this.actor()
    let entries = hero.skills.map((skill) => ({
      name: skill.name,
      detail: skill.hpCost
        ? `${hero.bloodOf(skill)} HP`
        : `${hero.costOf(skill)} MP`,
      disabled: !hero.canUse(skill),
    }))
    let burst = burstSkills[hero.type]
    if (burst && hero.burst >= 100) {
      entries.unshift({ name: burst.name, detail: 'BURST', gold: true })
    }
    let last = this.remembered().skill
    let known = entries.findIndex(
      ({ name, disabled }) => name === last && !disabled
    )
    this.openList(entries, Math.max(0, known))
  },
  // Items that can be used in battle
  onSelectedItems: function () {
    let items = this.game.inventory.items.filter(({ name }) => {
      let item = itemIndex[name]
      return item && !item.slot && item.use !== 'world'
    })
    if (!items.length) {
      Sfx.error()
      this.message.showMessage('No items to use')
      return
    }
    this.openList(items.map(({ name, qty }) => ({ name, detail: `x${qty}` })))
  },
  openList: function (entries, index = 0) {
    this.skillsMenu.remapList(entries)
    this.actionsMenu.visible = false
    this.skillsMenu.visible = true
    this.skillsMenu.previousMenu = this.actionsMenu
    this.currentMenu = this.skillsMenu
    this.skillsMenu.select(index)
    this.showListInfo()
  },
  // Shows the highlighted skill's or item's description in the message box at the top
  showListInfo: function () {
    let hero = this.actor()
    let item = this.skillsMenu.menuItems[this.skillsMenu.menuItemIndex]
    let skill =
      hero && item && this.battleScene.findAction(hero, item.actionName)
    if (skill) {
      this.message.showInfo(skill.description || skill.name)
      this.skillsMenu.showInfo(hero, skill)
      // what this skill would do to each enemy
      this.battleScene.showDamagePreview(hero, skill, this.battleScene.enemies)
    }
  },
  // While picking a target: the target's HP and the damage the chosen attack or skill would deal to it
  showTargetPreview: function () {
    let battle = this.battleScene
    let attacker = battle.units[battle.index]
    let target = battle.enemies[this.enemiesMenu.menuItemIndex]
    if (!attacker || !target) return
    let skill = battle.findAction(attacker, this.selectedAction || 'attack')
    battle.showDamagePreview(attacker, skill, [target])
    battle.setTargetBlink(target)
    let name = skill ? skill.name : 'Attack'
    this.message.showInfo(
      `${target.type}  HP ${target.hp}/${target.maxHp}   Next: ${Intents.name(battle, target)}\n${name}: ${attacker.previewDamage(target, skill)} damage`
    )
  },
  // While picking an ally: who it is and what the skill or item does
  showAllyInfo: function () {
    let hero = this.battleScene.heroes[this.heroesMenu.menuItemIndex]
    let skill = this.battleScene.findAction(this.actor(), this.selectedAction)
    this.message.showInfo(
      `${hero.type}  HP ${hero.hp}/${hero.maxHp}\n${skill.description}`
    )
    this.battleScene.setTargetBlink(hero)
  },
  // Removes damage numbers and the info text when the player leaves target or skill selection
  clearPreview: function () {
    this.battleScene.clearDamagePreview()
    this.message.hideMessage()
  },
  // A skill or item was picked: ask for its target, unless it needs none
  onListSelected: function (name) {
    let battle = this.battleScene
    let hero = this.actor()
    let skill = battle.findAction(hero, name)
    if (!hero.canUse(skill)) {
      Sfx.error()
      this.message.showMessage(
        hero.mp < hero.costOf(skill) ? 'Not enough MP!' : 'Not enough HP!'
      )
      return
    }
    let fallen = skill.target === 'fallen'
    if (fallen && battle.heroes.every((h) => h.living)) {
      Sfx.error()
      this.message.showMessage('No one has fallen')
      return
    }
    if (['all', 'party', 'self'].includes(skill.target)) {
      this.act(name)
      return
    }
    this.clearPreview()
    this.selectedAction = name
    this.skillsMenu.visible = false
    this.actionsMenu.visible = false
    if (fallen || skill.target === 'ally') {
      this.heroesMenu.deselect()
      this.heroesMenu.allow(battle.heroes, fallen)
      this.heroesMenu.previousMenu = this.skillsMenu
      this.currentMenu = this.heroesMenu
      this.heroesMenu.select(fallen ? 0 : this.turnHero)
      this.showAllyInfo()
    } else {
      this.enemiesMenu.previousMenu = this.skillsMenu
      this.currentMenu = this.enemiesMenu
      this.enemiesMenu.select(this.memory.target)
      this.showTargetPreview()
    }
  },
  // The battle refused a skill the hero can't afford
  onNoMana: function (hasMp) {
    Sfx.error()
    this.battleScene.events.emit(
      'Message',
      hasMp ? 'Not enough HP!' : 'Not enough MP!'
    )
    this.onPlayerSelect(this.battleScene.index)
  },
  // A revived hero's name lights up again in the party window
  onRevived: function (index) {
    let item = this.heroesMenu.menuItems[index]
    this.battleScene.heroes[index].setMenuItem(item)
    item.active = true
    item.setDisabled(false)
  },
  remapHeroes: function () {
    var heroes = this.battleScene.heroes
    this.heroesMenu.remap(heroes)
    this.partyStatus.remap(heroes)
  },
  remapEnemies: function () {
    var enemies = this.battleScene.enemies
    this.enemiesMenu.remap(enemies)
    // a foe joining mid-battle remaps the list, the fallen stay out of it
    enemies
      .filter((enemy) => !enemy.living && enemy.menuItem)
      .forEach((enemy) => {
        enemy.menuItem.unitKilled()
        enemy.menuItem = null
      })
  },
  // Handle key input for menu navigation and selection
  onKeyInput: function (event) {
    if (this.currentMenu && this.currentMenu.selected) {
      if (event.code === 'ArrowUp' || event.code === 'ArrowDown') {
        Sfx.cursor()
        if (event.code === 'ArrowUp') this.currentMenu.moveSelectionUp()
        else this.currentMenu.moveSelectionDown()
        if (this.currentMenu === this.skillsMenu) this.showListInfo()
        if (this.currentMenu === this.enemiesMenu) this.showTargetPreview()
        if (this.currentMenu === this.heroesMenu) this.showAllyInfo()
      } else if (
        event.code === 'ArrowRight' ||
        event.code === 'KeyX' ||
        event.code === 'Escape'
      ) {
        Sfx.cancel()
        this.menuBack()
      } else if (
        event.code === 'KeyZ' ||
        event.code === 'ArrowLeft' ||
        event.code === 'Enter'
      ) {
        Sfx.confirm()
        this.currentMenu.confirm()
      }
    }
  },
  // Handle going back in the menu, return to previous menu or deselect if already in action menu
  menuBack: function () {
    if (this.currentMenu && this.currentMenu.previousMenu) {
      let previous = this.currentMenu.previousMenu
      this.currentMenu.deselect()
      this.clearPreview()
      if (this.currentMenu === this.heroesMenu) {
        // the party window marks the hero whose turn it is again
        this.heroesMenu.allow(this.battleScene.heroes)
        this.heroesMenu.select(this.turnHero)
      }
      this.currentMenu = previous
      this.currentMenu.select(this.currentMenu.menuItemIndex)
      // only the window of the menu in use is open
      this.actionsMenu.visible = this.currentMenu === this.actionsMenu
      this.skillsMenu.visible = this.currentMenu === this.skillsMenu
      // back from picking a target: show the skill's description again
      if (this.currentMenu === this.skillsMenu) this.showListInfo()
    }
  },
})

// Message window across the top of the screen
var Message = new Phaser.Class({
  Extends: Phaser.GameObjects.Container,

  initialize: function Message(scene, events) {
    Phaser.GameObjects.Container.call(this, scene, 160, 20)
    this.add(Ui.window(scene, -152, -15, 304, 30))

    this.text = this.scene.add.pixelText(0, 0, '')
    this.text.setMaxWidth(288)
    this.text.setCenterAlign()

    this.add(this.text)

    events.off('Message')
    events.on('Message', this.showMessage, this)
    this.visible = false
  },
  showMessage: function (text) {
    this.text.setText(text)
    this.visible = true
    if (this.hideEvent) this.hideEvent.remove(false)
    this.hideEvent = this.scene.time.addEvent({
      delay: 2000,
      callback: this.hideMessage,
      callbackScope: this,
    })
  },
  // Text that stays until hidden, used for skill descriptions while browsing the skill list
  showInfo: function (text) {
    if (this.hideEvent) this.hideEvent.remove(false)
    this.hideEvent = null
    this.text.setText(text)
    this.visible = true
  },
  hideMessage: function () {
    this.hideEvent = null
    this.visible = false
  },
})
