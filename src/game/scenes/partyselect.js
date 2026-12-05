import Phaser from 'phaser'
import { heroesIndex, heroKey } from '../units/heroes/heroesIndex'
import { Town } from '../town'
import { Run } from '../run'
import { Legacy } from '../legacy'
import { TRIALS } from '../trials'
import { saveSystem } from '../save'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { Fx } from '../fx'
import { Scenery } from '../fx/scenery'
import { HD } from '../hd'
import { PET } from '../pet'

// Number of heroes picked at the start, a third joins a little later (see run.js)
const PARTY_SIZE = 2
// card size and spacing. Five cards are in view at once, the row slides to keep the cursor's card in
// view (fewer are centered)
const CARD_W = 78
const CARD_GAP = 4
const CARD_STEP = CARD_W + CARD_GAP
const VISIBLE_CARDS = 5
const CARD_TOP = 42
const CARD_H = 156
// the ground the heroes stand on
const HERO_Y = 106

// New game party selection: pick the starting heroes from the hero classes
export let PartySelectScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function PartySelectScene() {
    Phaser.Scene.call(this, { key: 'PartySelectScene' })
  },

  // trial: the trial chosen on the town's road, 0 for none (see trials.js)
  init: function (data) {
    this.trial = (data && data.trial) || 0
  },

  create: function () {
    this.classes = Object.keys(heroesIndex)
    // the level the town's guild sends heroes out at
    this.level = Town.startLevel()
    this.cursor = 0
    this.picks = []
    this.confirmBox = null

    // the title's moonlit castle, dimmed behind the cards, with its mist and fireflies
    this.add.image(-HD.OFFSET_X, 0, 'title-bg').setOrigin(0, 0)
    Scenery.moonlitNight(this)
    this.add
      .rectangle(-HD.OFFSET_X, 0, HD.VIEW_W, 240, 0x05041a, 0.55)
      .setOrigin(0, 0)
    Fx.fireflies(this, 6, 5, 0xe8ff9a, {
      x: 0,
      y: 150,
      width: HD.VIEW_W,
      height: 90,
    })

    // everything from here on is the menu, on a camera of its own (see Fx.uiCamera)
    const firstUi = this.children.list.length
    this.add.pixelText(160, 14, 'CHOOSE YOUR PARTY').setFont('pressstarty')
    this.add
      .pixelText(
        160,
        28,
        `Pick ${PARTY_SIZE}, a third joins you soon after` +
          (this.level > 1 ? `   Level ${this.level}` : '') +
          (this.trial ? `   Trial ${this.trial}` : '')
      )
      .setFont('pressstartg')

    // the cards sit in a row that slides sideways
    this.row = this.add.container(0, 0)
    this.rowStart = 0
    const middle = (Math.min(this.classes.length, VISIBLE_CARDS) - 1) / 2
    this.cards = this.classes.map((type, i) => {
      const first = this.children.list.length
      const card = this.createCard(type, 160 + (i - middle) * CARD_STEP)
      card.box = this.add.container(0, 0, this.children.list.slice(first))
      this.row.add(card.box)
      return card
    })
    // arrows at the edges while more cards wait on that side
    this.arrows = [-1, 1].map((side) =>
      this.add
        .pixelText(160 + side * 206, 120, side < 0 ? '<' : '>', 16)
        .setFont('pressstarty')
    )
    this.arrows.forEach((arrow, i) =>
      this.tweens.add({
        targets: arrow,
        x: arrow.x + (i ? 3 : -3),
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    )

    this.add.pixelText(160, 215, 'Z: PICK   X: BACK')
    Fx.uiCamera(this, this.children.list.slice(firstUi))

    this.updateVisuals()
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
  },

  // A card with the hero's battle sprite, role and the stats they set out with. The card is a window with
  // a silver frame, swapped for a gold one while the cursor is on it. Heroes who haven't joined the town's
  // guild yet stand in shadow
  createCard: function (type, x) {
    const HeroClass = heroesIndex[type]
    const stats = Town.hero(type, this.level)
    const locked = Town.locked(type)
    const left = x - CARD_W / 2
    const frames = {
      silver: Ui.window(this, left, CARD_TOP, CARD_W, CARD_H),
      gold: Ui.window(this, left, CARD_TOP, CARD_W, CARD_H, { frame: 'gold' }),
    }

    // a warm light behind the hero under the cursor, and a glowing spot under picked heroes
    const glow = this.add
      .image(x, 82, 'fx-glow')
      .setScale(1.7)
      .setTint(0xffe2a0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0)
    const pedestal = this.add
      .image(x, 104, 'fx-glow')
      .setScale(1.4, 0.35)
      .setTint(0xffd060)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false)
    this.add.ellipse(x, 104, 30, 6, 0x05041a, 0.5)
    // a hero with a pet stands aside for it
    const hero = this.add
      .image(HeroClass.pet ? x - 8 : x, HERO_Y, `battler-${heroKey(type)}`)
      .setOrigin(0.5, 1)
    const pet =
      HeroClass.pet &&
      this.add.image(x + 22, HERO_Y + 1, PET.texture).setOrigin(0.5, 1)
    if (pet && locked) pet.setTint(0x141428)
    this.add
      .pixelText(x, 116, type.toUpperCase())
      .setFont(locked ? 'pressstartg' : 'pressstart')
    if (locked) {
      hero.setTint(0x141428)
      this.add.pixelText(x, 136, 'Not in the').setFont('pressstartg')
      this.add.pixelText(x, 148, 'guild yet').setFont('pressstartg')
      this.add.pixelText(x, 168, 'Join at the').setFont('pressstartb')
      this.add.pixelText(x, 180, 'Guild Hall').setFont('pressstartb')
      return {
        frames,
        glow,
        pedestal,
        hero,
        x,
        locked,
        badge: this.add.pixelText(0, 0, ''),
      }
    }
    this.add.pixelText(x, 128, HeroClass.description).setFont('pressstartb')
    ;[
      `HP  ${stats.maxHp}`,
      `MP  ${stats.maxMp}`,
      `ATK ${stats.damage}`,
      `MAG ${stats.magic}`,
      `SPD ${stats.speed}`,
    ].forEach((line, row) => {
      this.add.pixelText(x - 26, 144 + row * 11, line).setOrigin(0, 0.5)
    })
    // shows the pick order, [1] or [2]
    return {
      frames,
      glow,
      pedestal,
      hero,
      x,
      badge: this.add
        .pixelText(left + 18, CARD_TOP + 12, '')
        .setFont('pressstarty'),
    }
  },

  handleInput: function (event) {
    if (this.confirmBox) {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.code]
      if (step) {
        Sfx.cursor()
        const count = this.keepsakes.length
        this.keepsake = (this.keepsake + step + count) % count
        this.updateKeepsake()
      } else if (event.code === 'KeyZ' || event.code === 'Enter') {
        if (this.keepsakes[this.keepsake].open) this.beginAdventure()
        else Sfx.error()
      } else if (event.code === 'KeyX' || event.code === 'Escape') {
        // back to picking, the last pick is undone so it can be changed
        Sfx.cancel()
        this.confirmBox.destroy()
        this.confirmBox = null
        this.picks.pop()
        this.updateVisuals()
      }
      return
    }

    if (event.code === 'ArrowRight') {
      Sfx.cursor()
      this.cursor = (this.cursor + 1) % this.classes.length
    } else if (event.code === 'ArrowLeft') {
      Sfx.cursor()
      this.cursor =
        (this.cursor - 1 + this.classes.length) % this.classes.length
    } else if (event.code === 'KeyZ' || event.code === 'Enter') {
      this.togglePick(this.classes[this.cursor])
    } else if (event.code === 'KeyX' || event.code === 'Escape') {
      Sfx.cancel()
      if (this.picks.length > 0) {
        this.picks.pop()
      } else {
        this.input.keyboard.off('keydown', this.handleInput, this)
        this.scene.start('TownScene')
        return
      }
    }
    this.updateVisuals()
  },

  togglePick: function (type) {
    if (Town.locked(type)) {
      Sfx.error()
      return
    }
    if (this.picks.includes(type)) {
      Sfx.cancel()
      this.picks = this.picks.filter((pick) => pick !== type)
      return
    }
    if (this.picks.length >= PARTY_SIZE) {
      return
    }
    Sfx.confirm()
    this.picks.push(type)
    this.pickBurst(this.cards[this.classes.indexOf(type)])
    if (this.picks.length === PARTY_SIZE) {
      this.showConfirm()
    }
  },

  // The card under the cursor gets a gold frame and its hero steps into a warm light, bobbing
  // gently. Picked heroes show their pick number and stand on a glowing spot
  updateVisuals: function () {
    this.scrollRow()
    this.classes.forEach((type, i) => {
      const card = this.cards[i]
      const pickIndex = this.picks.indexOf(type)
      const current = i === this.cursor
      card.frames.gold.setVisible(current)
      card.frames.silver.setVisible(!current)
      card.badge.setText(pickIndex >= 0 ? `${pickIndex + 1}` : '')
      card.pedestal.setVisible(pickIndex >= 0)

      if (current === card.current) return
      card.current = current
      this.tweens.killTweensOf([card.glow, card.hero])
      card.hero.y = HERO_Y
      this.tweens.add({
        targets: card.glow,
        alpha: current ? 0.4 : 0,
        duration: 200,
      })
      if (current) {
        this.tweens.add({
          targets: card.hero,
          y: HERO_Y - 2,
          duration: 500,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      }
    })
  },

  // Slides the row of cards so the cursor's card is in view
  scrollRow: function () {
    const last = Math.max(0, this.classes.length - VISIBLE_CARDS)
    const start = Phaser.Math.Clamp(
      this.rowStart,
      this.cursor - VISIBLE_CARDS + 1,
      this.cursor
    )
    this.rowStart = Phaser.Math.Clamp(start, 0, last)
    this.arrows[0].setVisible(this.rowStart > 0)
    this.arrows[1].setVisible(this.rowStart < last)
    // only the cards in view show, the others would peek in at the screen's edges
    const inView = () =>
      this.cards.forEach((card, i) =>
        card.box.setVisible(
          i >= this.rowStart && i < this.rowStart + VISIBLE_CARDS
        )
      )
    const x = -this.rowStart * CARD_STEP
    if (this.row.x === x) {
      inView()
      return
    }
    this.tweens.killTweensOf(this.row)
    this.cards.forEach((card) => card.box.setVisible(true))
    this.tweens.add({
      targets: this.row,
      x,
      duration: 180,
      ease: 'Quad.easeOut',
      onComplete: inView,
    })
  },

  // A burst of golden sparks and a ring of light around a hero who has just been picked
  pickBurst: function (card) {
    const x = card.x + this.row.x
    const sparks = this.add.particles(x, 84, 'fx-mote', {
      speed: { min: 25, max: 70 },
      lifespan: 500,
      alpha: { start: 1, end: 0 },
      tint: [0xffffff, 0xfff0a0, 0xffc040],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    })
    const ring = this.add
      .circle(x, 84, 10)
      .setStrokeStyle(2, 0xfff0a0)
      .setBlendMode(Phaser.BlendModes.ADD)
    Fx.toUi(this, [sparks, ring])
    sparks.explode(20)
    this.tweens.add({
      targets: ring,
      scale: 3,
      alpha: 0,
      duration: 380,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    })
    this.time.delayedCall(700, () => sparks.destroy())
  },

  showConfirm: function () {
    let overlay = this.add.graphics()
    overlay.fillStyle(0x000000, 0.7)
    overlay.fillRect(-HD.OFFSET_X, 0, HD.VIEW_W, 240)
    let box = Ui.window(this, 30, 62, 260, 116)
    // what earlier runs have earned, one of them can come along
    this.keepsakes = Legacy.keepsakes()
    this.keepsake = 0
    this.keepsakeName = this.add.pixelText(160, 114, '')
    this.keepsakeText = this.add.pixelText(160, 131, '')
    this.confirmBox = this.add.container(0, 0, [
      overlay,
      box,
      this.add
        .pixelText(160, 78, this.picks.join(' & '))
        .setFont('pressstarty'),
      this.add.pixelText(160, 96, 'Take a keepsake:').setFont('pressstartb'),
      this.keepsakeName,
      this.keepsakeText,
      this.add.pixelText(160, 160, '(Z) BEGIN   (X) BACK'),
    ])
    this.updateKeepsake()
    Fx.toUi(this, [this.confirmBox])
  },
  updateKeepsake: function () {
    const { name, description, how, open } = this.keepsakes[this.keepsake]
    const font = open ? 'pressstart' : 'pressstartg'
    this.keepsakeName.setText(`<  ${open ? name : '? ? ?'}  >`).setFont(font)
    this.keepsakeText.setText(open ? description : how).setFont(font)
  },

  // Starts a new run with the chosen heroes. The old save is only cleared now,
  // so backing out to the title keeps it
  beginAdventure: function () {
    Sfx.confirm()
    this.input.keyboard.off('keydown', this.handleInput, this)
    saveSystem.deleteSave()
    this.registry.set('inventory', [])
    this.game.inventory.items = []
    this.registry.set(
      'partyData',
      this.picks.map((type) => Town.hero(type, this.level))
    )
    this.registry.set('bestiary', {})
    this.registry.set('gold', 0)
    this.registry.set('wins', 0)
    this.registry.set('earned', [])
    this.registry.set('menuHome', null)
    this.registry.set('floorMessage', 'Find and slay the Elder Dragon')
    Run.begin(this.registry).trial = this.trial
    this.keepsakes[this.keepsake].give({
      registry: this.registry,
      inventory: this.game.inventory,
    })
    // and what the town's market sends along
    Town.supplies({ registry: this.registry, inventory: this.game.inventory })
    this.scene.start('WorldScene')
  },
})
