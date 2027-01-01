import Phaser from 'phaser'
import { saveSystem } from '../save'
import { Music } from '../audio/music'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { HD } from '../hd'
import { Fx } from '../fx'
import { Scenery } from '../fx/scenery'
import { Gold, FORGE_MAX } from '../gold'
import { Equipment } from '../equipment'
import { Talents } from '../talents'
import { Run, AREA_KINDS } from '../run'
import { SPIRITS } from '../boons'
import { enemiesIndex } from '../units/enemies/enemiesIndex'
import { itemIndex } from '../items/itemIndex'
import { heroesIndex, heroKey } from '../units/heroes/heroesIndex'
import { Town } from '../town'
import { Trials } from '../trials'
import { Party } from '../party'
import { Progression } from '../progression'

const ADD = Phaser.BlendModes.ADD
const FIRE = { x: 214, y: 186 }
// where the party stands around the fire: x and y of their feet, and whether they face left
const PLACES = [
  [160, 182, false],
  [264, 174, true],
  [252, 218, true],
]
const MENU_X = -44
const MENU_W = 98
const LIST_X = 62
const LIST_W = 302
const ROWS = 9
const ROW_H = 13
const STATS = {
  attack: 'ATK',
  magic: 'MAG',
  defense: 'DEF',
  magicDefense: 'M.DEF',
  speed: 'SPD',
  crit: 'CRT',
}

// What the party can do by the campfire, once at each camp. part is how much, made stronger by the
// training yard's Fireside Tales
export const FIRESIDE = [
  {
    label: 'Rest',
    info: (part) => `Recover another ${Math.round(20 * part)}% of HP and MP`,
    apply: (scene, part) => {
      scene.registry.get('partyData').forEach((hero) => {
        if (hero.hp <= 0) return
        hero.hp = Math.min(
          hero.maxHp,
          hero.hp + Math.ceil(hero.maxHp * 0.2 * part)
        )
        hero.mp = Math.min(
          hero.maxMp,
          hero.mp + Math.ceil(hero.maxMp * 0.2 * part)
        )
      })
      return 'The party sleeps soundly by the fire'
    },
  },
  {
    label: 'Train',
    info: (part) => `Everyone gains ${Math.round(12 * part)}% of a level's XP`,
    apply: (scene, part) => {
      const grown = scene.registry
        .get('partyData')
        .filter(
          (hero) =>
            Party.gainXp(
              hero,
              Progression.xpToNext(hero.level) * 0.12 * part,
              Progression.xpToNext
            ) > 0
        )
      return grown.length
        ? `${grown.map((hero) => hero.type).join(' and ')} grew a level!`
        : 'The party drills until late'
    },
  },
  {
    label: 'Forage',
    info: (part, floor) =>
      `Find about ${Math.round((25 + 6 * floor) * part)} gold in the woods`,
    apply: (scene, part, floor) => {
      const found = Math.round(
        (25 + 6 * floor) * part * (0.8 + Math.random() * 0.4)
      )
      scene.registry.set('gold', (scene.registry.get('gold') || 0) + found)
      return `The party finds ${found} gold`
    },
  },
  {
    label: 'Meditate',
    info: (part) => `Burst gauges fill by ${Math.round(30 * part)}`,
    apply: (scene, part) => {
      scene.registry.get('partyData').forEach((hero) => {
        hero.burst = Math.min(100, (hero.burst || 0) + Math.round(30 * part))
      })
      return 'Their minds grow calm and sharp'
    },
  },
]

// The camp between two areas: the party rests by a fire, trades, forges their gear, changes talents and
// picks where to go next
export let CampScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function CampScene() {
    Phaser.Scene.call(this, { key: 'CampScene' })
  },

  create: function () {
    this.floor = this.registry.get('floor') || 1
    this.leaving = false
    // the party and item menus return here instead of to the map
    this.registry.set('menuHome', 'CampScene')
    this.createNight()

    // everything from here on is menus, away from the night's light
    Fx.uiCamera(this, [])
    this.list = null
    this.index = 0
    this.createMenu()
    this.createNews()
    this.pointer = Ui.pointer(this).setDepth(600)
    Fx.toUi(this, [this.pointer])
    if (Run.of(this.registry).recruits) this.openRecruits()

    Music.play('title')
    this.cameras.main.fadeIn(700, 0, 0, 0)
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
    this.events.off('resume', this.onResume, this)
    this.events.on('resume', this.onResume, this)
  },

  // The battlefield by night, lit by the campfire
  createNight: function () {
    const mood = Fx.mood('night')
    Fx.look(this, { ...mood.look, ambient: 0.5, tiltShift: 0 })
    Scenery.battlefield(this, mood)
    Fx.fireflies(this, 8, 32, mood.fireflyColor, {
      x: 0,
      y: 70,
      width: HD.VIEW_W,
      height: 160,
    })

    const party = this.registry.get('partyData') || []
    party.forEach((hero, i) => {
      const [x, y, left] = PLACES[i]
      this.add.ellipse(x, y - 1, 34, 7, 0x050818, 0.5).setDepth(y - 0.5)
      this.add
        .image(x, y, `battler-${heroKey(hero.type)}`)
        .setOrigin(0.5, 1)
        .setFlipX(left)
        .setDepth(y)
    })

    this.add
      .image(FIRE.x, FIRE.y + 5, 'campfire')
      .setOrigin(0.5, 1)
      .setDepth(FIRE.y)
    const glow = this.add
      .image(FIRE.x, FIRE.y - 4, 'fx-glow')
      .setScale(2.6, 1.3)
      .setTint(0xff8a30)
      .setAlpha(0.35)
      .setBlendMode(ADD)
      .setDepth(FIRE.y + 0.5)
    this.tweens.add({
      targets: glow,
      alpha: 0.5,
      scaleX: 2.9,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    this.add
      .particles(FIRE.x, FIRE.y - 3, 'fx-glow', {
        x: { min: -6, max: 6 },
        speedY: { min: -58, max: -28 },
        speedX: { min: -5, max: 5 },
        lifespan: { min: 400, max: 750 },
        scale: { start: 0.46, end: 0.05 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xfff3a0, 0xffb02e, 0xff5a1a],
        frequency: 26,
        blendMode: ADD,
      })
      .setDepth(FIRE.y + 1)
    // embers drifting up into the night
    this.add
      .particles(FIRE.x, FIRE.y - 14, 'fx-mote', {
        x: { min: -8, max: 8 },
        speedY: { min: -34, max: -16 },
        speedX: { min: -10, max: 14 },
        lifespan: { min: 1200, max: 2600 },
        alpha: { start: 1, end: 0 },
        tint: [0xffd080, 0xff9040],
        frequency: 160,
        blendMode: ADD,
      })
      .setDepth(FIRE.y + 60)
    Fx.addLight(this, {
      x: FIRE.x,
      y: FIRE.y - 10,
      radius: 150,
      intensity: 1.6,
      color: [1, 0.66, 0.34],
      flicker: true,
      priority: 2,
    })
  },

  // Adds menu parts to the crisp camera
  ui: function (objects) {
    const panel = this.add.container(0, 0, objects).setDepth(500)
    Fx.toUi(this, [panel])
    return panel
  },
  createMenu: function () {
    this.entries = [
      ['PARTY', () => this.openScene('PartyScene', { mode: 'VIEW' })],
      ['ITEMS', () => this.openScene('ItemScene', {})],
      ['BOONS', () => this.openScene('BoonScene', { returnTo: 'CampScene' })],
      ['CAMPFIRE', () => this.openFire()],
      ['TRADE', () => this.openTrade('buy')],
      ['FORGE', () => this.openForge()],
      ['RETRAIN', () => this.openRetrain()],
      ['TRAVEL', () => this.openPaths()],
    ].map(([label, pick], i) => ({
      pick,
      text: this.add
        .pixelText(MENU_X + 26, 59 + i * 14, label)
        .setOrigin(0, 0.5),
    }))
    this.goldText = this.add
      .pixelText(MENU_X + MENU_W / 2, 186, '')
      .setFont('pressstarty')
    // talent points waiting to be spent
    this.star = this.add
      .image(MENU_X + MENU_W - 16, 59, 'icon-burst')
      .setScale(1.3)
    this.menu = this.ui([
      Ui.window(this, MENU_X, 46, MENU_W, 126),
      Ui.window(this, MENU_X, 175, MENU_W, 22),
      ...this.entries.map((entry) => entry.text),
      this.goldText,
      this.star,
    ])
    this.refresh()
  },
  // What happened on the stairs, and what waits below
  createNews: function () {
    const { paths } = Run.of(this.registry)
    const boss = paths.some((path) => path.boss)
    const earned = this.registry.get('earned') || []
    this.registry.set('earned', [])
    const lairs =
      paths.length > 1 ? 'Two boss lairs lie ahead' : 'A boss lair lies ahead'
    const ahead = boss ? lairs : `${paths.length} paths lead on from here`
    const news = this.registry.get('floorMessage') || 'Your party rests'
    this.registry.set('floorMessage', null)
    const keepsake = earned.length
      ? `    New keepsake: ${earned.join(', ')}`
      : ''
    this.news = this.ui([
      Ui.window(this, LIST_X, 8, LIST_W, 34),
      this.add.pixelText(LIST_X + LIST_W / 2, 18, news).setFont('pressstarty'),
      this.add
        .pixelText(LIST_X + LIST_W / 2, 31, ahead + keepsake)
        .setFont(boss ? 'pressstartr' : 'pressstart'),
    ])
  },
  refresh: function () {
    const party = this.registry.get('partyData') || []
    this.goldText.setText(`${this.registry.get('gold') || 0} GOLD`)
    this.star.setVisible(party.some((hero) => Talents.left(hero) > 0))
    this.entries.forEach((entry, i) =>
      entry.text.setFont(i === this.index ? 'pressstarty' : 'pressstart')
    )
  },
  // Keeps the hand cursor beside the highlighted entry
  update: function () {
    if (this.list) {
      const row = this.list.index - this.list.top
      this.pointer.setVisible(this.list.rows.length > 0)
      this.pointer.pointAt(LIST_X + 22, this.rowY(row))
      return
    }
    const text = this.entries[this.index].text
    this.pointer.setVisible(this.menu.visible)
    this.pointer.pointAt(text.x, text.y)
  },

  handleInput: function (event) {
    if (this.leaving) return
    const code = event.code
    const step = { ArrowUp: -1, ArrowDown: 1 }[code]
    const confirm = code === 'KeyZ' || code === 'Enter'
    if (this.list) {
      if (step) this.moveList(step)
      else if (confirm) this.pickRow()
      else if (code === 'KeyX' || code === 'Escape') {
        if (this.list.locked) {
          Sfx.error()
          return
        }
        Sfx.cancel()
        this.closeList()
      } else if (
        (code === 'ArrowLeft' || code === 'ArrowRight') &&
        this.list.other
      ) {
        Sfx.cursor()
        this.list.other()
      }
    } else if (step) {
      Sfx.cursor()
      this.index =
        (this.index + step + this.entries.length) % this.entries.length
      this.refresh()
    } else if (confirm) {
      Sfx.confirm()
      this.entries[this.index].pick()
    }
  },

  // Opens the party or item menu over the camp, which waits until it closes
  openScene: function (key, data) {
    this.menu.setVisible(false)
    this.news.setVisible(false)
    this.pointer.setVisible(false)
    this.scene.launch(key, data)
    this.scene.pause()
  },
  onResume: function () {
    this.menu.setVisible(true)
    this.news.setVisible(true)
    this.refresh()
    saveSystem.saveGame(this.registry)
  },

  // ---- lists: trade, forge and retrain ----
  rowY: function (row) {
    return 68 + row * ROW_H
  },
  // getRows returns [{ label, detail, disabled, info, pick }] and is asked again after every pick.
  // other opens the list beside this one, with left and right
  openList: function (title, getRows, other) {
    this.closeList()
    this.news.setVisible(false)
    this.list = { getRows, other, title, index: 0, top: 0, rows: [] }
    this.drawList()
  },
  closeList: function () {
    if (this.list && this.list.panel) this.list.panel.destroy()
    this.list = null
    this.news.setVisible(true)
    this.refresh()
  },
  drawList: function () {
    const list = this.list
    if (list.panel) list.panel.destroy()
    list.rows = list.getRows()
    const count = list.rows.length
    const middle = LIST_X + LIST_W / 2
    list.index = Phaser.Math.Clamp(list.index, 0, Math.max(0, count - 1))
    list.top = Phaser.Math.Clamp(
      list.top,
      Math.max(0, list.index - ROWS + 1),
      list.index
    )
    const parts = [
      Ui.window(this, LIST_X, 36, LIST_W, 150),
      Ui.window(this, LIST_X, 189, LIST_W, 42, { fill: 'dusk' }),
      this.add.pixelText(middle, 50, list.title).setFont('pressstarty'),
    ]
    if (count > ROWS) {
      const place = `${list.index + 1}/${count}`
      parts.push(
        this.add
          .gameText(LIST_X + LIST_W - 12, 50, 'pressstartg', place, 7)
          .setOrigin(1, 0.5)
      )
    }
    list.rows.slice(list.top, list.top + ROWS).forEach((row, i) => {
      const y = this.rowY(i)
      const selected = list.top + i === list.index
      const font = row.disabled
        ? 'pressstartg'
        : selected
          ? 'pressstarty'
          : 'pressstart'
      parts.push(
        this.add.gameText(LIST_X + 24, y, font, row.label).setOrigin(0, 0.5),
        this.add
          .gameText(LIST_X + LIST_W - 14, y, font, row.detail)
          .setOrigin(1, 0.5)
      )
    })
    const row = list.rows[list.index]
    parts.push(
      this.add
        .pixelText(middle, 210, row ? row.info : 'Nothing here')
        .setMaxWidth(LIST_W - 18)
        .setCenterAlign()
    )
    list.panel = this.ui(parts)
    this.refresh()
  },
  moveList: function (step) {
    const count = this.list.rows.length
    if (!count) return
    Sfx.cursor()
    this.list.index = (this.list.index + step + count) % count
    this.drawList()
  },
  pickRow: function () {
    const row = this.list.rows[this.list.index]
    if (!row || row.disabled) {
      Sfx.error()
      return
    }
    row.pick()
    saveSystem.saveGame(this.registry)
    if (!this.leaving) this.drawList()
  },
  gold: function () {
    return this.registry.get('gold') || 0
  },
  // Takes the price from the party's gold, a negative price is a sale
  pay: function (price) {
    this.registry.set('gold', this.gold() - price)
  },

  openTrade: function (side) {
    const other = () => this.openTrade(side === 'buy' ? 'sell' : 'buy')
    if (side === 'buy') {
      const stock = Gold.stock(this.floor, Run.of(this.registry).seed)
      this.openList(
        '<  BUY  >',
        () => stock.map((item) => this.buyRow(item)),
        other
      )
    } else {
      this.openList(
        '<  SELL  >',
        () =>
          this.game.inventory.items
            .filter(({ name }) => itemIndex[name])
            .map((entry) => this.sellRow(entry)),
        other
      )
    }
  },
  buyRow: function (item) {
    const inventory = this.game.inventory
    const owned = inventory.items.find(({ name }) => name === item.name)
    const costly = 1 + (Trials.mods(Run.of(this.registry)).prices || 0)
    const price = Math.round(Gold.price(item) * Town.priceFactor() * costly)
    return {
      label: item.name + (owned ? `  (${owned.qty})` : ''),
      detail: `${price} G`,
      disabled: price > this.gold(),
      info: this.describe(item),
      pick: () => {
        Sfx.itemGet()
        inventory.addItem(item.name, 1)
        this.pay(price)
      },
    }
  },
  sellRow: function ({ name, qty }) {
    const price = Gold.sellPrice(itemIndex[name])
    return {
      label: `${name} x${qty}`,
      detail: `${price} G`,
      info: this.describe(itemIndex[name]),
      pick: () => {
        Sfx.itemGet()
        this.game.inventory.removeItem(name, 1)
        this.pay(-price)
      },
    }
  },
  // What an item does, and for equipment each hero's biggest change from wearing it
  describe: function (item) {
    if (!item.slot) return item.description
    const changes = this.registry.get('partyData').map((hero) => {
      const [[stat, value]] = Object.entries(
        Equipment.getGain(hero, item.name)
      ).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
      if (!value) return `${hero.type}: same`
      return `${hero.type}: ${value > 0 ? '+' : ''}${value} ${STATS[stat]}`
    })
    return `${item.description}\n${changes.join('    ')}`
  },

  openForge: function () {
    this.openList('FORGE', () =>
      this.registry
        .get('partyData')
        .flatMap((hero) =>
          ['weapon', 'armor'].map((slot) => this.forgeRow(hero, slot))
        )
    )
  },
  forgeRow: function (hero, slot) {
    const level = hero.forge[slot]
    const price = Gold.forgePrice(level)
    const full = level >= FORGE_MAX
    const gives = Object.entries(Equipment.upgrade(hero, slot))
      .map(([stat, value]) => `${STATS[stat]} +${value}`)
      .join(', ')
    return {
      label: `${hero.type}'s ${slot} +${level}`,
      detail: full ? 'MAX' : `${price} G`,
      disabled: full || price > this.gold(),
      info: `Each upgrade gives ${gives}.\nUpgrades stay when you change equipment.`,
      pick: () => {
        Sfx.equip()
        hero.forge = { ...hero.forge, [slot]: level + 1 }
        this.pay(price)
      },
    }
  },
  // One thing to do by the fire at each camp
  openFire: function () {
    const run = Run.of(this.registry)
    const part = 1 + 0.5 * Town.rank('campfire')
    this.openList('BY THE CAMPFIRE', () =>
      FIRESIDE.map((choice) => ({
        label: choice.label,
        detail: run.fire ? '' : 'ONCE',
        disabled: !!run.fire,
        info: run.fire
          ? 'The fire burns low. Again at the next camp'
          : choice.info(part, this.floor),
        pick: () => {
          Sfx.boost()
          run.fire = true
          this.registry.set('partyData', this.registry.get('partyData'))
          this.registry.set(
            'floorMessage',
            choice.apply(this, part, this.floor)
          )
          // the news tells what came of it once the list closes
          this.news.destroy()
          this.createNews()
          this.news.setVisible(false)
          this.refresh()
        },
      }))
    )
  },
  openRetrain: function () {
    this.openList('RETRAIN', () =>
      this.registry.get('partyData').map((hero) => {
        const price = Gold.retrainPrice(hero)
        const learned = Talents.learned(hero).reduce((a, b) => a + b, 0)
        return {
          label: `${hero.type}, ${learned} talent${learned === 1 ? '' : 's'}`,
          detail: `${price} G`,
          disabled: !learned || price > this.gold(),
          info: 'Forget all talents and get the points back.\nLearn new ones under PARTY.',
          pick: () => {
            Sfx.boost()
            Talents.reset(hero)
            this.pay(price)
          },
        }
      })
    )
  },

  // Heroes met at the camp: one of them joins, and the list stays open until the player picks
  openRecruits: function () {
    const { recruits } = Run.of(this.registry)
    const level = Run.recruitLevel(this.registry)
    this.openList('WHO JOINS YOUR PARTY?', () =>
      recruits.map((type) => {
        const hero = Town.hero(type, level)
        return {
          label: type,
          detail: heroesIndex[type].description,
          info: `LV ${level}   HP ${hero.maxHp}   MP ${hero.maxMp}
ATK ${hero.damage}   MAG ${hero.magic}   SPD ${hero.speed}`,
          pick: () => this.recruit(type),
        }
      })
    )
    this.list.locked = true
  },
  recruit: function (type) {
    Sfx.boost()
    Run.recruit(this.registry, type)
    this.registry.set('floorMessage', `The ${type} joins your party!`)
    this.leaving = true
    saveSystem.saveGame(this.registry)
    this.scene.restart()
  },

  // Where to go next
  openPaths: function () {
    const { paths } = Run.of(this.registry)
    const named = (key) => enemiesIndex[key].stats.name
    // the spirit its shrines belong to
    const of = ({ spirit }) => (spirit ? ` of ${SPIRITS[spirit].name}` : '')
    this.openList('WHERE TO NEXT?', () =>
      paths.map((path) => {
        const { label, info } = AREA_KINDS[path.kind]
        const weather = path.rain ? `${path.light}, rain` : path.light
        return {
          label: path.name,
          detail: label + of(path),
          info: path.boss
            ? `The ${named(path.boss)} ${info}`
            : `${info}\n${path.natives.map(named).join(', ')}  (${weather})`,
          pick: () => this.travel(path),
        }
      })
    )
  },
  travel: function (path) {
    this.leaving = true
    this.registry.set('menuHome', null)
    Run.enter(this.registry, path)
    Sfx.descend()
    this.cameras.main.fadeOut(500, 0, 0, 0)
    this.fxUiCam.fadeOut(500, 0, 0, 0)
    this.cameras.main.once('camerafadeoutcomplete', () =>
      this.scene.start('WorldScene')
    )
  },
})
