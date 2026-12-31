import Phaser from 'phaser'
import { saveSystem } from '../save'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { HD } from '../hd'
import { Run } from '../run'
import { Legacy } from '../legacy'

const ADD = Phaser.BlendModes.ADD
const CARD_H = 92
const CARD_Y = 74
// four cards (the guild's Shrine Keepers) are narrower, to fit the screen
const cardW = (count) => (count > 3 ? 96 : 112)
const cardX = (i, count) =>
  160 + (i - (count - 1) / 2) * (cardW(count) + (count > 3 ? 6 : 10))

// Opened over the map at a shrine ({ shrine, returnTo }): pick one of three boons for the run. A beaten
// elite foe offers them too ({ shrine: 100 + its number, elite: true }), only right after the battle.
// Without a shrine it lists the boons the party has
export let BoonScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function BoonScene() {
    Phaser.Scene.call(this, { key: 'BoonScene' })
  },
  init: function (data) {
    this.shrine = data.shrine
    this.elite = !!data.elite
    this.returnTo = data.returnTo
  },

  create: function () {
    this.add
      .rectangle(-HD.OFFSET_X, 0, HD.VIEW_W, 240, 0x05041a, 0.6)
      .setOrigin(0, 0)
    this.offer =
      this.shrine === undefined ? null : Run.offer(this.registry, this.shrine)
    if (this.offer) this.createOffer()
    else this.createList()
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
  },

  createOffer: function () {
    this.index = 0
    const title = this.elite
      ? 'THE ELITE LEAVES A BOON BEHIND'
      : 'THE SHRINE OFFERS A BOON'
    this.add.pixelText(160, 44, title, 14)
    this.glow = this.add
      .image(0, CARD_Y + CARD_H / 2, 'fx-glow')
      .setScale(4.4, 3.6)
      .setTint(0x60c8ff)
      .setBlendMode(ADD)
      .setAlpha(0.4)
    const width = cardW(this.offer.length)
    this.cards = this.offer.map((boon, i) => {
      const x = cardX(i, this.offer.length)
      const at = [x - width / 2, CARD_Y, width, CARD_H]
      const frames = {
        silver: Ui.window(this, ...at),
        gold: Ui.window(this, ...at, { frame: 'gold' }),
      }
      const name = this.add.pixelText(x, CARD_Y + 20, boon.name)
      this.add
        .pixelText(x, CARD_Y + 54, boon.description)
        .setMaxWidth(width - 16)
        .setCenterAlign()
      return { frames, name, x }
    })
    this.add
      .pixelText(160, 186, 'It stays with the party for this run')
      .setFont('pressstartb')
    this.add.pixelText(
      160,
      204,
      `< > CHOOSE   Z: TAKE IT   X: ${this.elite ? 'NONE' : 'LATER'}`
    )
    this.updateCards()
  },
  updateCards: function () {
    this.cards.forEach(({ frames, name }, i) => {
      frames.gold.setVisible(i === this.index)
      frames.silver.setVisible(i !== this.index)
      name.setFont(i === this.index ? 'pressstarty' : 'pressstart')
    })
    if (this.cards.length) this.glow.x = this.cards[this.index].x
  },

  // The party's boons in two columns, and its banes after them in red
  createList: function () {
    // the world menu's text would show through the glass
    if (this.returnTo === 'WorldMenuScene') {
      this.scene.setVisible(false, this.returnTo)
    }
    const boons = [
      ...Run.boons(this.registry),
      ...Run.banes(this.registry).map((bane) => ({ ...bane, bane: true })),
    ]
    const rows = Math.ceil(boons.length / 2)
    const spacing = Math.min(25, 184 / Math.max(1, rows))
    const height = Math.max(70, 50 + rows * spacing)
    const top = 120 - height / 2
    Ui.window(this, -40, top, 400, height)
    const cursed = boons.some((boon) => boon.bane)
    this.add
      .pixelText(160, top + 16, cursed ? 'BOONS AND BANES' : 'BOONS')
      .setFont('pressstarty')
    if (!boons.length) {
      this.add.pixelText(160, top + 36, 'None yet, look for shrines')
    }
    boons.forEach((boon, i) => {
      const x = -26 + (i % 2) * 194
      const y = top + 34 + Math.floor(i / 2) * spacing
      const font = boon.bane ? 'pressstartr' : 'pressstarty'
      this.add.gameText(x, y, font, boon.name).setOrigin(0, 0.5)
      this.add
        .gameText(x, y + 10, 'pressstart', boon.description, 6)
        .setOrigin(0, 0.5)
    })
    this.add.pixelText(160, top + height - 10, 'X BACK').setFont('pressstartg')
  },

  handleInput: function (event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.code]
    const confirm = event.code === 'KeyZ' || event.code === 'Enter'
    if (event.code === 'KeyX' || event.code === 'Escape') {
      Sfx.cancel()
      this.close()
    } else if (!this.offer) {
      if (confirm) this.close()
    } else if (step && this.offer.length) {
      Sfx.cursor()
      this.index = (this.index + step + this.offer.length) % this.offer.length
      this.updateCards()
    } else if (confirm && this.offer.length) {
      const run = Run.of(this.registry)
      run.boons.push(this.offer[this.index].name)
      if (!this.elite) run.done.shrines.push(this.shrine)
      Legacy.count('boons')
      saveSystem.saveGame(this.registry)
      Sfx.boost()
      this.close()
    }
  },
  close: function () {
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.scene.setVisible(true, this.returnTo)
    this.scene.stop()
    this.scene.resume(this.returnTo)
  },
})
