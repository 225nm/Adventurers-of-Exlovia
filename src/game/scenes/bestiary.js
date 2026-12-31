import Phaser from 'phaser'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { HD } from '../hd'
import { Run } from '../run'
import { Trials } from '../trials'
import { Progression } from '../progression'
import { KINDS } from '../combat'
import { enemiesIndex } from '../units/enemies/enemiesIndex'

const LIST_X = -40
const LIST_W = 128
const ROWS = 10
const ROW_Y = 46
const ROW_H = 16
const INFO_X = LIST_X + LIST_W + 4
const INFO_W = 360 - INFO_X
// the sprite stands left in the detail window, at most this tall
const SPRITE_X = INFO_X + 46
const FEET_Y = 104
const SPRITE_H = 68
const KIND_Y = 128
const KIND_GAP = 36

// A foe's stats this deep in the run, as the battle would scale them
const scaled = (registry, type) => {
  const stats = enemiesIndex[type].stats
  const foe = {
    maxHp: stats.hp,
    damage: stats.damage,
    magic: stats.magic || 0,
    speed: stats.speed || 10,
    defense: stats.defense || 0,
    magicDefense: stats.magicDefense || 0,
    xpDrop: stats.xp || 0,
    boss: !!stats.boss,
    updateStatusBar: () => {},
  }
  const run = Run.of(registry)
  const floor = registry.get('floor') || 1
  Progression.scaleEnemy(foe, floor, type, Run.kind(registry), run.part)
  Trials.toughen(foe, run)
  return foe
}

// Opened from the world menu ({ returnTo }): the foes met this run, how strong they are this deep,
// and which kinds of attack the party has found them weak or resistant to
export let BestiaryScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function BestiaryScene() {
    Phaser.Scene.call(this, { key: 'BestiaryScene' })
  },
  init: function (data) {
    this.returnTo = data.returnTo
  },

  create: function () {
    // the menu's text would show through the glass
    this.scene.setVisible(false, this.returnTo)
    this.add
      .rectangle(-HD.OFFSET_X, 0, HD.VIEW_W, 240, 0x05041a, 0.6)
      .setOrigin(0, 0)
    const bestiary = this.registry.get('bestiary') || {}
    this.types = Object.keys(bestiary).filter((type) => enemiesIndex[type])
    this.tested = bestiary
    this.natives = Run.area(this.registry)?.natives || []
    this.index = 0
    this.top = 0

    Ui.window(this, LIST_X, 14, LIST_W, 212)
    Ui.window(this, INFO_X, 14, INFO_W, 212)
    this.add
      .pixelText(LIST_X + LIST_W / 2, 28, 'BESTIARY')
      .setFont('pressstarty')
    this.add
      .pixelText(LIST_X + LIST_W / 2, 214, 'X BACK')
      .setFont('pressstartg')
    this.rows = Array.from({ length: ROWS }, (_, i) =>
      this.add
        .gameText(LIST_X + 24, ROW_Y + i * ROW_H, 'pressstart', '')
        .setOrigin(0, 0.5)
    )
    this.more = {
      up: this.add.pixelText(LIST_X + LIST_W / 2, ROW_Y - 9, '...'),
      down: this.add.pixelText(LIST_X + LIST_W / 2, 200, '...'),
    }
    this.pointer = Ui.pointer(this)
    this.createInfo()
    this.refresh()

    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
  },

  // The detail window's parts, filled in by showFoe
  createInfo: function () {
    const left = SPRITE_X + 50
    this.shadow = this.add
      .image(SPRITE_X, FEET_Y, 'fx-shadow')
      .setAlpha(0.5)
      .setScale(1.2, 0.4)
    this.sprite = this.add
      .image(SPRITE_X, FEET_Y, '__DEFAULT')
      .setOrigin(0.5, 1)
    this.name = this.add.gameText(left, 30, 'pressstarty', '').setOrigin(0, 0.5)
    this.tag = this.add.gameText(left, 44, 'pressstartb', '', 6)
    this.tag.setOrigin(0, 0.5)
    this.stats = this.add
      .gameText(left, 54, 'pressstart', '', 6)
      .setOrigin(0, 0)
      .setLineSpacing(2)
    this.add
      .gameText(INFO_X + 14, KIND_Y - 13, 'pressstartg', 'STRUCK BY', 6)
      .setOrigin(0, 0.5)
    this.kinds = Object.entries(KINDS).map(([kind, label], i) => {
      const x = INFO_X + 30 + i * KIND_GAP
      return {
        kind,
        icon: this.add.image(x, KIND_Y, `icon-${kind}`).setScale(1.7),
        label: this.add.pixelText(x, KIND_Y + 12, label, 5),
        verdict: this.add.pixelText(x, KIND_Y + 21, '', 5),
      }
    })
    const line = (y) =>
      this.add
        .gameText(INFO_X + 14, y, 'pressstart', '', 6)
        .setOrigin(0, 0)
        .setMaxWidth(INFO_W - 28)
    this.skills = line(158)
    this.wards = line(0)
    this.drops = line(0)
    this.empty = this.add
      .pixelText(INFO_X + INFO_W / 2, 120, 'No foes met yet on this run')
      .setFont('pressstartg')
  },

  refresh: function () {
    this.rows.forEach((row, i) => {
      const type = this.types[this.top + i]
      row.setText(type ? enemiesIndex[type].stats.name : '')
      const boss = type && enemiesIndex[type].stats.boss
      const chosen = this.top + i === this.index
      row.setFont(chosen ? 'pressstarty' : boss ? 'pressstartr' : 'pressstart')
    })
    this.more.up.setVisible(this.top > 0)
    this.more.down.setVisible(this.top + ROWS < this.types.length)
    this.showFoe(this.types[this.index])
  },

  showFoe: function (type) {
    const parts = [
      this.shadow,
      this.sprite,
      this.name,
      this.tag,
      this.stats,
      this.skills,
      this.wards,
      this.drops,
      ...this.kinds.flatMap(({ icon, label, verdict }) => [
        icon,
        label,
        verdict,
      ]),
    ]
    parts.forEach((part) => part.setVisible(!!type))
    this.empty.setVisible(!type)
    if (!type) return
    const Foe = enemiesIndex[type]
    const stats = Foe.stats

    // the map's small painting, enlarged a whole number of times so its pixels stay crisp
    const mini = `${Foe.sprite.texture}-mini`
    this.sprite.setTexture(
      this.textures.exists(mini) ? mini : Foe.sprite.texture
    )
    this.sprite.setScale(1)
    const zoom = Math.max(
      1,
      Math.min(3, Math.floor(SPRITE_H / this.sprite.height))
    )
    this.sprite.setScale(zoom).setFlipX(!!Foe.sprite.flipX)
    this.sprite.y = FEET_Y - (Foe.sprite.hover ? 6 : 0)
    const width = Foe.sprite.shadow
      ? Foe.sprite.shadow / 3
      : this.sprite.displayWidth
    this.shadow.setScale(Math.min(2.6, width / 40), 0.4)

    this.name.setText(stats.name)
    const here = this.natives.includes(type)
    this.tag.setText(
      stats.boss ? 'Lair boss' : here ? 'Lives in this area' : ''
    )
    const foe = scaled(this.registry, type)
    const caster = foe.magic > foe.damage
    this.stats.setText(
      [
        `HP ${foe.maxHp}`,
        `${caster ? 'MAGIC' : 'ATTACK'} ${caster ? foe.magic : foe.damage}   SPEED ${foe.speed}`,
        `GUARD ${stats.guard || 2}   XP ${foe.xpDrop}`,
      ].join('\n')
    )

    // only what the party has tried on this foe is known
    const tried = this.tested[type] || []
    this.kinds.forEach(({ kind, icon, label, verdict }) => {
      const known = tried.includes(kind)
      const weak = known && (stats.weak || []).includes(kind)
      const resist = known && (stats.resist || []).includes(kind)
      icon.setAlpha(known ? 1 : 0.35)
      label.setFont(known ? 'pressstart' : 'pressstartg')
      verdict
        .setText(!known ? '?' : weak ? 'WEAK' : resist ? 'RESISTS' : '-')
        .setFont(weak ? 'pressstarty' : resist ? 'pressstartb' : 'pressstartg')
    })

    const skills = (stats.skills || []).map(
      (skill) =>
        skill.name +
        (skill.charge ? ' (charged)' : '') +
        (skill.rage ? ' (enraged)' : '')
    )
    this.skills.setText(`SKILLS: ${skills.join(', ') || 'none'}`)
    const wards = stats.wards || []
    const traits = [
      wards.length ? `IMMUNE TO: ${wards.join(', ')}` : '',
      stats.retaliate
        ? `Close attackers may catch ${stats.retaliate.status}`
        : '',
    ].filter(Boolean)
    this.wards.setText(traits.join('   '))
    const drops = (stats.loot || []).map(({ item }) => item)
    this.drops.setText(drops.length ? `DROPS: ${drops.join(', ')}` : '')
    // each line starts below the one before, the skills may take two
    const below = (text) => text.y + text.getWrappedText().length * 12 + 2
    this.wards.y = below(this.skills)
    this.drops.y = traits.length ? below(this.wards) : this.wards.y
  },

  update: function () {
    const show = this.types.length > 0
    this.pointer.setVisible(show)
    if (show)
      this.pointer.pointAt(LIST_X + 22, ROW_Y + (this.index - this.top) * ROW_H)
  },

  handleInput: function (event) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.code]
    if (event.code === 'KeyX' || event.code === 'Escape') {
      Sfx.cancel()
      this.close()
    } else if (step && this.types.length > 1) {
      Sfx.cursor()
      this.index = (this.index + step + this.types.length) % this.types.length
      this.top = Phaser.Math.Clamp(this.top, this.index - ROWS + 1, this.index)
      this.refresh()
    }
  },
  close: function () {
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.scene.setVisible(true, this.returnTo)
    this.scene.stop()
    this.scene.resume(this.returnTo)
  },
})
