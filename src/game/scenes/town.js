import Phaser from 'phaser'
import { heroKey } from '../units/heroes/heroesIndex'
import { Music } from '../audio/music'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { HD } from '../hd'
import { Fx } from '../fx'
import { Legacy } from '../legacy'
import { Town, BUILDINGS } from '../town'
import { BATTLE_PIXEL, PixelSprites } from '../art/pixel'
import { Bounties } from '../bounties'
import { Trials, TRIALS } from '../trials'

const ADD = Phaser.BlendModes.ADD
const TOWN_NAME = 'HEARTHVALE'
// Where everything stands, left to right: the feet of each building in layout units, and the road out
const SPOTS = [
  { key: 'market', x: -7, y: 178, texture: 'town-market' },
  { key: 'training', x: 62, y: 134, texture: 'town-training' },
  { key: 'guild', x: 160, y: 118, texture: 'town-guild' },
  { key: 'board', x: 228, y: 184, texture: 'town-board' },
  { key: 'armory', x: 266, y: 138, texture: 'town-armory' },
  { key: 'road', x: 342, y: 176, texture: 'town-signpost' },
]
// heroes of the guild stand on the square before the hall
const HERO_Y = 160
const HERO_GAP = 26
// the window of a building's upgrades, beside the building
const PANEL_W = 214
const PANEL_TOP = 34
const ROW_H = 17
// rows a panel shows at once, longer lists scroll
const VISIBLE_ROWS = 6

// The town the party sets out from, and comes back to when they fall. Renown from every run builds its
// buildings and buys their upgrades (see town.js), which make every run after a little stronger
export let TownScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function TownScene() {
    Phaser.Scene.call(this, { key: 'TownScene' })
  },

  create: function () {
    this.legacy = Legacy.load()
    this.spot = SPOTS.findIndex((s) => s.key === 'guild')
    this.panel = null
    this.busy = false
    this.createTown()

    // everything from here on is menus, away from the town's light
    Fx.uiCamera(this, [])
    this.createCaption()
    this.pointer = Ui.pointer(this).setDepth(600).setVisible(false)
    Fx.toUi(this, [this.pointer])
    this.refresh()
    this.readyMark = null
    this.showReady()

    Music.play('title')
    this.cameras.main.fadeIn(700, 0, 0, 0)
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
  },

  // ---- the town ----

  // The meadow in golden afternoon light, the square, the buildings and the heroes of the guild
  createTown: function () {
    const mood = Fx.mood('afternoon')
    PixelSprites.town(this)
    this.add.image(-HD.OFFSET_X, 0, 'town-land').setOrigin(0, 0).setDepth(-10)
    Fx.look(this, { ...mood.look, tiltShift: 0.3 })
    const ground = { x: 0, y: 66, width: HD.VIEW_W, height: 140 }
    Fx.cloudShadows(this, mood.clouds * 0.7, 300, ground)
    Fx.sunRays(this, mood.rays, mood.rayColor, 301, 3)
    Fx.pollen(this, 302, ground)

    this.buildings = SPOTS.map((spot) => {
      const image = this.add
        .image(spot.x, spot.y, this.textureOf(spot))
        .setOrigin(0.5, 1)
        .setDepth(spot.y)
      return { spot, image, shadow: this.addShadow(spot, image) }
    })
    // a warm light in the hall's windows, the forge's glow and the smoke of its chimney
    Fx.addLight(this, {
      x: 160,
      y: 92,
      radius: 90,
      intensity: 0.6,
      color: [1, 0.78, 0.45],
    })
    this.forge = null
    this.lightForge()

    // the selected building glows softly and a crystal turns above it
    this.halo = this.add
      .image(0, 0, 'fx-glow')
      .setTint(0xffe2a0)
      .setBlendMode(ADD)
      .setAlpha(0.14)
      .setDepth(0)
    this.marker = this.add.image(0, 0, 'ui-marker').setOrigin(0.5, 1)
    this.tweens.add({
      targets: this.marker,
      scaleX: { from: 1, to: 0.3 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    this.heroes = []
    this.placeHeroes()
  },
  // The shadow a building throws on the grass. A plot lies flat and has none
  addShadow: function (spot, image) {
    if (image.texture.key === 'town-plot') return null
    return this.add
      .image(spot.x + 4, spot.y - 2, 'fx-shadow')
      .setDisplaySize(image.displayWidth * 1.12, 15)
      .setAlpha(0.8)
      .setDepth(1)
  },
  textureOf: function (spot) {
    if (
      ['road', 'board'].includes(spot.key) ||
      Town.built(spot.key, this.legacy)
    ) {
      return spot.texture
    }
    return 'town-plot'
  },
  // The armory's forge only burns once it is built
  lightForge: function () {
    if (this.forge || !Town.built('armory', this.legacy)) return
    this.forge = [
      Fx.addLight(this, {
        x: 289,
        y: 123,
        radius: 60,
        intensity: 1.1,
        color: [1, 0.55, 0.2],
        flicker: true,
      }),
      this.add
        .particles(289, 58, 'fx-glow', {
          x: { min: -2, max: 2 },
          speedY: { min: -12, max: -6 },
          speedX: { min: 2, max: 6 },
          lifespan: { min: 2400, max: 3600 },
          scale: { start: 0.12, end: 0.45 },
          alpha: { start: 0.32, end: 0 },
          tint: [0xd8d0c8, 0xb8b0a8],
          frequency: 260,
        })
        .setDepth(140),
    ]
  },
  // The heroes in the guild, standing on the square, turned toward its middle
  placeHeroes: function () {
    this.heroes.forEach((hero) => hero.destroy())
    ;(this.shadows || []).forEach((shadow) => shadow.destroy())
    const classes = Town.classes()
    // a line across the square, or two rows left of the notice board once there are more than five
    const line = (count, middle, y, stagger, gap = HERO_GAP) =>
      Array.from({ length: count }, (_, i) => [
        Math.round(middle + (i - (count - 1) / 2) * gap),
        y + (stagger ? (i % 2) * 6 : 0),
        middle,
      ])
    const front = Math.ceil(classes.length / 2)
    const spots =
      classes.length > 5
        ? [
            ...line(front, 126, HERO_Y + 10, false, 28),
            ...line(classes.length - front, 142, HERO_Y - 12, false, 28),
          ]
        : line(classes.length, 160, HERO_Y, true)
    this.heroes = classes.map((type, i) => {
      const [x, y, middle] = spots[i]
      return this.add
        .image(x, y, `battler-${heroKey(type)}`)
        .setOrigin(0.5, 1)
        .setScale(2 / BATTLE_PIXEL)
        .setFlipX(x > middle)
        .setDepth(y)
    })
    this.shadows = this.heroes.map((hero) =>
      this.add
        .ellipse(hero.x, hero.y - 1, 20, 4, 0x2a2010, 0.4)
        .setDepth(hero.depth - 0.5)
    )
  },

  // ---- the caption and the renown ----

  createCaption: function () {
    const ui = (objects) => {
      const panel = this.add.container(0, 0, objects).setDepth(500)
      Fx.toUi(this, [panel])
      return panel
    }
    this.renownText = this.add.pixelText(326, 17, '').setFont('pressstarty')
    this.name = this.add.pixelText(160, 205, '').setFont('pressstarty')
    this.about = this.add.pixelText(160, 218, '')
    this.hint = this.add
      .gameText(270, 229, 'pressstartg', '', 7)
      .setOrigin(1, 0.5)
    ui([
      Ui.window(this, -44, 6, 92, 22),
      this.add.pixelText(2, 17, TOWN_NAME).setFont('pressstartb'),
      Ui.window(this, 280, 6, 92, 22),
      this.renownText,
    ])
    this.caption = ui([
      Ui.window(this, 40, 194, 240, 42),
      this.name,
      this.about,
      this.hint,
    ])
  },
  // Shows the building under the marker, and how much renown there is to spend
  refresh: function () {
    this.legacy = Legacy.load()
    this.renownText.setText(`${this.legacy.renown} RENOWN`)
    const { spot, image } = this.buildings[this.spot]
    const top = image.y - image.displayHeight
    this.marker.setPosition(spot.x, top - 2).setDepth(spot.y + 1)
    this.halo
      .setPosition(spot.x, image.y - image.displayHeight / 2)
      .setScale(image.displayWidth / 40, image.displayHeight / 50)
    if (spot.key === 'road') {
      this.name.setText('THE ROAD OUT')
      this.about
        .setText(
          Trials.open()
            ? 'Choose a trial and your party, and set out'
            : 'Choose your party and set out on a new run'
        )
        .setFont('pressstart')
      this.hint.setText('Z: SET OUT    X: TITLE')
      return
    }
    if (spot.key === 'board') {
      const ready = Bounties.ready()
      const { runs, wins } = this.legacy
      this.name.setText('NOTICE BOARD')
      this.about
        .setText(
          ready
            ? `${ready} bount${ready === 1 ? 'y' : 'ies'} to claim`
            : `Runs: ${runs}    Dragons slain: ${wins}`
        )
        .setFont(ready ? 'pressstarty' : 'pressstart')
      this.hint.setText('Z: READ    X: TITLE')
      return
    }
    const building = BUILDINGS.find((b) => b.key === spot.key)
    this.name.setText(building.name.toUpperCase())
    if (Town.built(building.key, this.legacy)) {
      this.about.setText(building.about).setFont('pressstart')
      this.hint.setText('Z: ENTER    X: TITLE')
    } else {
      const afford = this.legacy.renown >= building.cost
      this.about
        .setText(`Not built yet: ${building.cost} renown to build`)
        .setFont(afford ? 'pressstart' : 'pressstartr')
      this.hint.setText(afford ? 'Z: BUILD    X: TITLE' : 'X: TITLE')
    }
  },

  update: function () {
    if (!this.panel) return
    const y = this.rowY(this.panel.index)
    this.pointer.pointAt(this.panel.x + 20, y)
  },

  handleInput: function (event) {
    if (this.busy) return
    const code = event.code
    const confirm = code === 'KeyZ' || code === 'Enter'
    const back = code === 'KeyX' || code === 'Escape'
    if (this.panel) {
      const step = { ArrowUp: -1, ArrowDown: 1 }[code]
      if (step) {
        Sfx.cursor()
        this.movePanel(step)
      } else if (confirm) {
        this.panel.pick(this.panel.rows()[this.panel.index])
      } else if (back) {
        Sfx.cancel()
        this.closePanel()
      }
      return
    }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[code]
    if (step) {
      Sfx.cursor()
      this.spot = (this.spot + step + SPOTS.length) % SPOTS.length
      this.refresh()
    } else if (confirm) {
      this.enter()
    } else if (back) {
      Sfx.cancel()
      this.leave('TitleScene')
    }
  },

  // Z on a building: set out from the road (choosing a trial first, once there are any), read the
  // bounties, build a plot or look inside
  enter: function () {
    const { spot } = this.buildings[this.spot]
    if (spot.key === 'road') {
      Sfx.confirm()
      if (Trials.open()) this.openPanel(this.trialPanel())
      else this.leave('PartySelectScene', { trial: 0 })
      return
    }
    if (spot.key === 'board') {
      Sfx.confirm()
      this.openPanel(this.bountyPanel())
      return
    }
    const building = BUILDINGS.find((b) => b.key === spot.key)
    if (Town.built(building.key, this.legacy)) {
      Sfx.confirm()
      this.openPanel(this.upgradePanel(building))
    } else if (Town.buy(building.key, building.cost)) {
      this.raise(this.buildings[this.spot])
    } else {
      Sfx.error()
    }
  },
  leave: function (key, data = {}) {
    this.busy = true
    this.cameras.main.fadeOut(400, 0, 0, 0)
    this.cameras.main.once('camerafadeoutcomplete', () =>
      this.scene.start(key, data)
    )
  },

  // A new building rises from its plot in a cloud of dust and golden sparks
  raise: function (building) {
    const { spot, image } = building
    Sfx.levelUp()
    this.busy = true
    const dust = this.add
      .particles(spot.x, spot.y - 6, 'fx-glow', {
        x: { min: -36, max: 36 },
        speedY: { min: -26, max: -8 },
        speedX: { min: -20, max: 20 },
        lifespan: 900,
        scale: { start: 0.5, end: 1.1 },
        alpha: { start: 0.4, end: 0 },
        tint: [0xe8dcc0, 0xc8b898],
        emitting: false,
      })
      .setDepth(spot.y + 2)
    dust.explode(26)
    this.time.delayedCall(250, () => {
      this.legacy = Legacy.load()
      image.setTexture(this.textureOf(spot)).setAlpha(0)
      image.y = spot.y + 14
      building.shadow = this.addShadow(spot, image)
      this.tweens.add({
        targets: image,
        alpha: 1,
        y: spot.y,
        duration: 650,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          this.sparkle(spot.x, spot.y - image.displayHeight / 2)
          if (spot.key === 'armory') this.lightForge()
          this.busy = false
          this.refresh()
        },
      })
    })
    this.time.delayedCall(1200, () => dust.destroy())
  },
  sparkle: function (x, y) {
    const sparks = this.add
      .particles(x, y, 'fx-mote', {
        speed: { min: 20, max: 70 },
        lifespan: 700,
        alpha: { start: 1, end: 0 },
        tint: [0xffffff, 0xfff0a0, 0xffc040],
        blendMode: ADD,
        emitting: false,
      })
      .setDepth(400)
    sparks.explode(30)
    Fx.pulseLight(this, x, y, [1, 0.85, 0.5], 80)
    this.time.delayedCall(900, () => sparks.destroy())
  },

  // ---- panels: a building's upgrades, the bounties and the trials ----

  // A panel is a list of rows, beside the spot it was opened at. Each row has a label, may have rank
  // gems (pips) and something on its right (detail), and tells about itself in the box below the list
  // (info and state). pick is called with the row chosen with Z
  rowY: function (row) {
    return PANEL_TOP + 32 + row * ROW_H
  },
  openPanel: function ({ title, rows, pick, index = 0 }) {
    const { spot } = this.buildings[this.spot]
    // beside the building, so it stays in sight
    const x = spot.x > 150 ? -44 : 372 - PANEL_W
    this.panel = { title, rows, pick, x, index, top: 0, parts: null }
    this.caption.setVisible(false)
    this.pointer.setVisible(true)
    this.drawPanel()
  },
  closePanel: function () {
    this.panel.parts.destroy()
    this.panel = null
    this.caption.setVisible(true)
    this.pointer.setVisible(false)
    this.refresh()
  },
  movePanel: function (step) {
    const panel = this.panel
    const count = panel.rows().length
    panel.index = (panel.index + step + count) % count
    this.drawPanel()
  },
  drawPanel: function () {
    const panel = this.panel
    const { x } = panel
    if (panel.parts) panel.parts.destroy()
    this.legacy = Legacy.load()
    const rows = panel.rows()
    // long lists scroll, keeping the chosen row in sight
    panel.top = Phaser.Math.Clamp(
      panel.top,
      Math.max(0, panel.index - VISIBLE_ROWS + 1),
      Math.min(panel.index, Math.max(0, rows.length - VISIBLE_ROWS))
    )
    const shown = rows.slice(panel.top, panel.top + VISIBLE_ROWS)
    const middle = x + PANEL_W / 2
    const height = 40 + shown.length * ROW_H
    const parts = [
      Ui.window(this, x, PANEL_TOP, PANEL_W, height),
      this.add
        .pixelText(middle, PANEL_TOP + 14, panel.title)
        .setFont('pressstarty'),
    ]
    shown.forEach((row, i) => {
      const y = this.rowY(i)
      const selected = panel.top + i === panel.index
      const font = row.dim
        ? 'pressstartg'
        : selected
          ? 'pressstarty'
          : 'pressstart'
      parts.push(
        this.add.gameText(x + 30, y, font, row.label).setOrigin(0, 0.5)
      )
      // a gem for every rank, lit for those bought
      if (row.pips) {
        for (let r = 0; r < row.pips.count; r++) {
          const lit = r < row.pips.lit
          parts.push(
            this.add
              .circle(x + 146 + r * 7, y, 2.4, lit ? 0xffd060 : 0x1a1c34)
              .setStrokeStyle(1, lit ? 0xfff0b0 : 0x6a6e94)
          )
        }
      }
      parts.push(
        this.add
          .gameText(
            x + PANEL_W - 12,
            y,
            row.detailFont || 'pressstart',
            row.detail
          )
          .setOrigin(1, 0.5)
      )
    })
    // little arrows where the list goes on
    const arrow = (y, up) =>
      this.add
        .triangle(
          middle,
          y,
          0,
          up ? 4 : 0,
          4,
          up ? 0 : 4,
          8,
          up ? 4 : 0,
          0xffe27a
        )
        .setOrigin(0.5)
    if (panel.top > 0) parts.push(arrow(PANEL_TOP + 24, true))
    if (panel.top + VISIBLE_ROWS < rows.length) {
      parts.push(arrow(PANEL_TOP + height - 7, false))
    }
    // what the chosen row is about, and how far along it is
    const row = rows[panel.index]
    const infoTop = PANEL_TOP + height + 4
    parts.push(
      Ui.window(this, x, infoTop, PANEL_W, 48, { fill: 'dusk' }),
      this.add
        .pixelText(middle, infoTop + 17, row.info)
        .setMaxWidth(PANEL_W - 16)
        .setCenterAlign(),
      this.add
        .pixelText(middle, infoTop + 37, row.state)
        .setFont(row.stateFont || 'pressstartb')
    )
    panel.parts = this.add.container(0, 0, parts).setDepth(500)
    Fx.toUi(this, [panel.parts])
    this.refresh()
  },

  // A building's upgrades, with a gem for every rank and the price of the next
  upgradePanel: function (building) {
    return {
      title: building.name.toUpperCase(),
      rows: () =>
        building.upgrades.map((upgrade) => {
          const rank = Town.rank(upgrade.key, this.legacy)
          const price = Town.price(upgrade, this.legacy)
          const ranks = upgrade.prices.length
          const done = price === null
          return {
            label: upgrade.name,
            dim: done,
            pips: { count: ranks, lit: rank },
            detail: done ? 'MAX' : `${price}`,
            detailFont: done
              ? 'pressstartg'
              : price > this.legacy.renown
                ? 'pressstartr'
                : 'pressstart',
            info: upgrade.description,
            state: done
              ? ranks > 1
                ? `All ${ranks} ranks learned`
                : 'Done'
              : `${ranks > 1 ? `Rank ${rank}/${ranks}, next` : 'Costs'} ${price} renown`,
            stateFont: done ? 'pressstartg' : 'pressstartb',
            upgrade,
          }
        }),
      pick: (row) => this.buyUpgrade(row.upgrade),
    }
  },
  buyUpgrade: function (upgrade) {
    const price = Town.price(upgrade, this.legacy)
    if (!Town.buy(upgrade.key, price)) {
      Sfx.error()
      return
    }
    Sfx.itemGet()
    // a new hero walks onto the square
    if (upgrade.hero) {
      this.placeHeroes()
      const hero = this.heroes.find(
        (h) => h.texture.key === `battler-${heroKey(upgrade.hero)}`
      )
      if (hero) this.sparkle(hero.x, hero.y - 16)
    } else {
      this.sparkleSpot()
    }
    this.drawPanel()
  },
  sparkleSpot: function () {
    const { spot, image } = this.buildings[this.spot]
    this.sparkle(spot.x, spot.y - image.displayHeight / 2)
  },

  // The bounties: those ready to claim first, then those still open, then those claimed
  bountyPanel: function () {
    const order = (b) => (b.done ? (b.claimed ? 2 : 0) : 1)
    return {
      title: 'BOUNTIES',
      rows: () =>
        Bounties.all(this.legacy)
          .map((bounty, i) => ({ bounty, i }))
          .sort((a, b) => order(a.bounty) - order(b.bounty) || a.i - b.i)
          .map(({ bounty }) => {
            const ready = bounty.done && !bounty.claimed
            return {
              label: bounty.name,
              dim: bounty.claimed,
              detail: bounty.claimed
                ? 'DONE'
                : ready
                  ? `+${bounty.reward}`
                  : `${bounty.progress}/${bounty.goal}`,
              detailFont: bounty.claimed
                ? 'pressstartg'
                : ready
                  ? 'pressstarty'
                  : 'pressstartb',
              info: bounty.description,
              state: bounty.claimed
                ? `Claimed: ${bounty.reward} renown`
                : ready
                  ? `Z: claim ${bounty.reward} renown`
                  : `Pays ${bounty.reward} renown`,
              stateFont: bounty.claimed
                ? 'pressstartg'
                : ready
                  ? 'pressstarty'
                  : 'pressstartb',
              bounty,
            }
          }),
      pick: (row) => {
        if (!Bounties.claim(row.bounty.key)) {
          Sfx.error()
          return
        }
        Sfx.itemGet()
        this.sparkleSpot()
        this.drawPanel()
        this.showReady()
      },
    }
  },
  // A gold mark bobbing over the notice board while bounties wait to be claimed
  showReady: function () {
    const ready = Bounties.ready()
    if (!this.readyMark) {
      const { spot, image } = this.buildings.find((b) => b.spot.key === 'board')
      this.readyMark = this.add
        .pixelText(spot.x + 13, spot.y - image.displayHeight - 4, '!', 14)
        .setFont('pressstarty')
        .setDepth(520)
      Fx.toUi(this, [this.readyMark])
      this.tweens.add({
        targets: this.readyMark,
        y: this.readyMark.y - 3,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }
    this.readyMark.setVisible(ready > 0)
  },

  earlier: function (level) {
    if (level === 2) return ', and trial 1'
    return level > 2 ? `, and trials 1-${level - 1}` : ''
  },
  // The trials on the road, once the Elder Dragon has fallen: the run as it was, or a harder one
  trialPanel: function () {
    const open = Trials.open()
    return {
      title: 'CHOOSE A TRIAL',
      index: open,
      rows: () =>
        [0, ...TRIALS.slice(0, open).map((_, i) => i + 1)].map((level) => {
          const trial = TRIALS[level - 1]
          const cleared = this.legacy.bestTrial >= level
          return {
            label: level ? `Trial ${level}` : 'No trial',
            detail: level ? trial.name : '',
            detailFont: cleared ? 'pressstartg' : 'pressstartb',
            info: level
              ? trial.description + this.earlier(level)
              : 'The run as it has always been',
            state: level
              ? `+${level * 10}% renown` + (cleared ? '   Cleared' : '')
              : '',
            stateFont: 'pressstarty',
            level,
          }
        }),
      pick: (row) => {
        Sfx.confirm()
        this.leave('PartySelectScene', { trial: row.level })
      },
    }
  },
})
