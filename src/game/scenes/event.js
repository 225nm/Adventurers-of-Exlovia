import Phaser from 'phaser'
import { saveSystem } from '../save'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { HD } from '../hd'
import { Run } from '../run'
import { Legacy } from '../legacy'
import { EVENTS } from '../events'
import { Progression } from '../progression'

const ADD = Phaser.BlendModes.ADD
const CARD_W = 112
const CARD_H = 84
const CARD_Y = 80
const cardX = (i, count) => 160 + (i - (count - 1) / 2) * (CARD_W + 10)

// Opened over the map at a lantern ({ id, key, returnTo }): a wayside event (events.js). The party picks
// one of its choices and sees what came of it, or comes back later
export let EventScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function EventScene() {
    Phaser.Scene.call(this, { key: 'EventScene' })
  },
  init: function (data) {
    this.id = data.id
    this.event = EVENTS.find((event) => event.key === data.key)
    this.returnTo = data.returnTo
  },

  create: function () {
    this.add
      .rectangle(-HD.OFFSET_X, 0, HD.VIEW_W, 240, 0x05041a, 0.6)
      .setOrigin(0, 0)
    this.context = {
      registry: this.registry,
      inventory: this.game.inventory,
      floor: this.registry.get('floor') || 1,
    }
    this.index = 0
    this.result = null
    this.fight = null
    this.add
      .pixelText(160, 38, this.event.name.toUpperCase(), 14)
      .setFont('pressstarty')
    this.add.pixelText(160, 58, this.event.text).setFont('pressstartb')
    this.glow = this.add
      .image(0, CARD_Y + CARD_H / 2, 'fx-glow')
      .setScale(4.4, 3.4)
      .setTint(0xffc060)
      .setBlendMode(ADD)
      .setAlpha(0.35)
    this.cards = this.event.choices.map((choice, i) => {
      const x = cardX(i, this.event.choices.length)
      const at = [x - CARD_W / 2, CARD_Y, CARD_W, CARD_H]
      const why = choice.can ? choice.can(this.context) : null
      const frames = {
        silver: Ui.window(this, ...at),
        gold: Ui.window(this, ...at, { frame: 'gold' }),
      }
      const name = this.add.pixelText(x, CARD_Y + 18, choice.label)
      const info = this.add
        .pixelText(x, CARD_Y + 48, why || choice.info(this.context))
        .setMaxWidth(CARD_W - 16)
        .setCenterAlign()
      if (why) info.setFont('pressstartg')
      return { frames, name, info, x, choice, why }
    })
    this.status = this.add
      .pixelText(160, 182, this.statusLine())
      .setFont('pressstartg')
    this.help = this.add.pixelText(160, 204, '< > CHOOSE   Z: PICK   X: LATER')
    this.updateCards()
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
  },
  // What the party has to bargain with
  statusLine: function () {
    const party = this.registry.get('partyData')
    const hp = party.reduce((sum, hero) => sum + hero.hp, 0)
    const max = party.reduce((sum, hero) => sum + hero.maxHp, 0)
    return `${this.registry.get('gold') || 0} GOLD     PARTY HP ${hp}/${max}`
  },
  updateCards: function () {
    this.cards.forEach(({ frames, name, why }, i) => {
      frames.gold.setVisible(i === this.index)
      frames.silver.setVisible(i !== this.index)
      name.setFont(
        why ? 'pressstartg' : i === this.index ? 'pressstarty' : 'pressstart'
      )
    })
    this.glow.x = this.cards[this.index].x
  },

  // What came of the choice, in place of the cards
  showResult: function (text) {
    this.cards.forEach(({ frames, name, info }) => {
      ;[frames.gold, frames.silver, name, info].forEach((part) =>
        part.destroy()
      )
    })
    this.glow.destroy()
    Ui.window(this, 20, CARD_Y, 280, CARD_H)
    this.result = this.add
      .pixelText(160, CARD_Y + CARD_H / 2, text)
      .setMaxWidth(260)
      .setCenterAlign()
    this.status.setText(this.statusLine())
    this.help.setText('Z: CONTINUE')
  },

  handleInput: function (event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.code]
    const confirm = event.code === 'KeyZ' || event.code === 'Enter'
    if (this.result) {
      if (confirm || event.code === 'KeyX' || event.code === 'Escape') {
        Sfx.confirm()
        this.close()
      }
    } else if (event.code === 'KeyX' || event.code === 'Escape') {
      // the event waits for the party to come back
      Sfx.cancel()
      this.close()
    } else if (step) {
      Sfx.cursor()
      this.index = (this.index + step + this.cards.length) % this.cards.length
      this.updateCards()
    } else if (confirm) {
      const card = this.cards[this.index]
      if (card.why) {
        Sfx.error()
        return
      }
      Sfx.boost()
      const out = card.choice.apply(this.context)
      // some choices lead to a battle, once the player has read what happened
      this.fight = typeof out === 'string' ? null : out.fight
      this.finish()
      this.showResult(typeof out === 'string' ? out : out.text)
    }
  },
  // The event is over
  finish: function () {
    Run.of(this.registry).done.events.push(this.id)
    Legacy.count('events')
    saveSystem.saveGame(this.registry)
  },
  close: function () {
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.scene.stop()
    this.scene.resume(this.returnTo)
    if (this.fight) {
      // a battle with the area's foes, led by an elite (numbered apart from the roaming ones)
      const world = this.scene.get(this.returnTo)
      const lead = Progression.pickEnemy(world.area.natives)
      world.startEncounter(lead, this.fight.elite ? 50 + this.id : null)
    }
  },
})
