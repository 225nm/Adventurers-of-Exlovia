import Phaser from 'phaser'
import { saveSystem } from '../save'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { HD } from '../hd'
import { Run } from '../run'
import { Legacy } from '../legacy'
import { SPIRITS, RANKS } from '../boons'

const ADD = Phaser.BlendModes.ADD
const CARD_H = 112
const CARD_Y = 62
// four cards (the guild's Shrine Keepers) are narrower, to fit the screen
const cardW = (count) => (count > 3 ? 96 : 112)
const cardX = (i, count) =>
  160 + (i - (count - 1) / 2) * (cardW(count) + (count > 3 ? 6 : 10))

// A line of text in a color of its own
const tinted = (scene, x, y, text, color, size = 8) =>
  scene.add.colorText(x, y, text, color, size)

// Opened over the map at a shrine ({ shrine, returnTo }): pick one of three boons for the run, or pay for
// others. Each card shows the spirit it is from and how rare it is (see boons.js). A beaten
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
    this.offer = null
    if (this.shrine === undefined) this.createList()
    else this.createOffer()
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
  },

  createOffer: function () {
    if (this.table) this.table.destroy()
    this.offer = Run.offer(this.registry, this.shrine)
    this.index = 0
    const spirit = SPIRITS[Run.area(this.registry).spirit]
    const title = this.elite
      ? 'THE ELITE LEAVES A BOON BEHIND'
      : spirit
        ? `THE SHRINE OF ${spirit.name.toUpperCase()}`
        : 'THE SHRINE OFFERS A BOON'
    this.glow = this.add
      .image(0, CARD_Y + CARD_H / 2, 'fx-glow')
      .setScale(4.4, 4.2)
      .setBlendMode(ADD)
      .setAlpha(0.4)
    this.table = this.add.container(0, 0, [
      this.add.pixelText(160, 40, title, 14),
      this.glow,
    ])
    this.cards = this.offer.map((entry, i) => this.createCard(entry, i))
    const price = Run.rerollPrice(this.registry, this.shrine)
    const gold = this.registry.get('gold') || 0
    this.table.add([
      this.add
        .pixelText(160, 188, 'It stays with the party for this run')
        .setFont('pressstartb'),
      this.add.pixelText(
        160,
        206,
        `< > CHOOSE   Z: TAKE IT   X: ${this.elite ? 'NONE' : 'LATER'}`
      ),
      this.add
        .pixelText(
          160,
          222,
          `C: OTHER BOONS FOR ${price} G   (YOU HAVE ${gold} G)`
        )
        .setFont(gold < price ? 'pressstartg' : 'pressstarty'),
    ])
    this.updateCards()
  },
  // A card: the spirits' marks, the name, how rare it is and what it does
  createCard: function ({ boon, rank, better }, i) {
    const count = this.offer.length
    const width = cardW(count)
    const x = cardX(i, count)
    const at = [x - width / 2, CARD_Y, width, CARD_H]
    const frames = {
      silver: Ui.window(this, ...at),
      gold: Ui.window(this, ...at, { frame: 'gold' }),
    }
    const spirits = (boon.spirits || [boon.spirit]).map((key) => SPIRITS[key])
    const marks = spirits.map(({ icon }, n) =>
      this.add
        .image(
          x + (n - (spirits.length - 1) / 2) * 17,
          CARD_Y + 18,
          `icon-${icon}`
        )
        .setScale(2.4)
    )
    const name = this.add.pixelText(x, CARD_Y + 37, boon.name)
    const from = spirits.map((spirit) => spirit.name).join(' & ')
    const { name: rarity, font } = RANKS[rank]
    const line = boon.spirits
      ? [`Pact of ${from}`, '#ffe27a']
      : [better ? `${from}, now ${rarity}` : `${from}, ${rarity}`, font]
    const kind = tinted(this, x, CARD_Y + 50, ...line, 6.5)
    const info = this.add
      .pixelText(x, CARD_Y + 82, boon.description, 6.5)
      .setMaxWidth(width - 16)
      .setCenterAlign()
    this.table.add([frames.silver, frames.gold, ...marks, name, kind, info])
    return { frames, name, x, color: spirits[0].color }
  },
  updateCards: function () {
    this.cards.forEach(({ frames, name }, i) => {
      frames.gold.setVisible(i === this.index)
      frames.silver.setVisible(i !== this.index)
      name.setFont(i === this.index ? 'pressstarty' : 'pressstart')
    })
    const card = this.cards[this.index]
    if (card) this.glow.setTint(card.color).x = card.x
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
      const x = -18 + (i % 2) * 192
      const y = top + 34 + Math.floor(i / 2) * spacing
      const font = boon.bane ? 'pressstartr' : 'pressstarty'
      const name = this.add.gameText(x, y, font, boon.name).setOrigin(0, 0.5)
      // the marks of its spirits, and its rank
      const spirits = boon.spirits || [boon.spirit]
      spirits
        .filter(Boolean)
        .forEach((key, n) =>
          this.add.image(x - 6 - n * 7, y, `icon-${SPIRITS[key].icon}`)
        )
      const rank = boon.bane ? 0 : Run.rankOf(this.registry, boon.name)
      if (rank) {
        const { name: rarity, font: color } = RANKS[rank]
        tinted(this, x + name.width, y, rarity, color, 6).setOrigin(0, 0.5)
      }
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
    } else if (event.code === 'KeyC') {
      this.reroll()
    } else if (confirm && this.offer.length) {
      const run = Run.of(this.registry)
      Run.takeBoon(this.registry, this.offer[this.index])
      if (!this.elite) run.done.shrines.push(this.shrine)
      Legacy.count('boons')
      saveSystem.saveGame(this.registry)
      Sfx.boost()
      this.close()
    }
  },
  // Other boons for gold, twice as much each time
  reroll: function () {
    if (!Run.reroll(this.registry, this.shrine)) {
      Sfx.error()
      return
    }
    saveSystem.saveGame(this.registry)
    Sfx.itemGet()
    this.createOffer()
    this.cameras.main.flash(160, 255, 244, 208)
  },
  close: function () {
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.scene.setVisible(true, this.returnTo)
    this.scene.stop()
    this.scene.resume(this.returnTo)
  },
})
