import Phaser from 'phaser'
import { heroKey } from '../units/heroes/heroesIndex'
import { Music } from '../audio/music'
import { Sfx } from '../audio/sfx'
import { HD } from '../hd'
import { Fx } from '../fx'
import { Ui } from '../ui'
import { Scenery } from '../fx/scenery'
import { Run } from '../run'

// Shown once, when the Elder Dragon has fallen. The adventure can go on deeper from here
export let EndingScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function EndingScene() {
    Phaser.Scene.call(this, { key: 'EndingScene' })
  },

  create: function () {
    // a golden light over the field
    const mood = Fx.mood('afternoon')
    this.add.image(-HD.OFFSET_X, 0, 'battle-bg').setOrigin(0, 0).setDepth(-10)
    Fx.look(this, { ...mood.look, tiltShift: 0, bloom: 0.8 })
    Scenery.battleSky(this, mood, 50, -9)
    Fx.sunRays(this, mood.rays, mood.rayColor, 31, 4)

    const party = this.registry.get('partyData') || []
    party.forEach((hero, i) => {
      const x = Math.round(160 + (i - (party.length - 1) / 2) * 66)
      const y = i === 1 ? 168 : 162
      this.add.ellipse(x, y - 1, 36, 7, 0x0a1a08, 0.4).setDepth(y - 0.5)
      this.add
        .image(x, y, `battler-${heroKey(hero.type)}`)
        .setOrigin(0.5, 1)
        .setFlipX(i > 1)
        .setDepth(y)
    })
    this.add
      .particles(0, 0, 'fx-mote', {
        emitZone: {
          type: 'random',
          source: new Phaser.Geom.Rectangle(-HD.OFFSET_X, -6, HD.VIEW_W, 4),
        },
        speedY: { min: 14, max: 30 },
        speedX: { min: -8, max: 8 },
        lifespan: 9000,
        alpha: { start: 0.9, end: 0.2 },
        tint: [0xffffff, 0xfff0a0, 0xffd050],
        frequency: 110,
        blendMode: Phaser.BlendModes.ADD,
      })
      .setDepth(300)

    const levels = party.map((hero) => `${hero.type} LV ${hero.level}`)
    const wins = this.registry.get('wins') || 0
    const text = [
      this.add
        .pixelText(160, 30, 'THE DRAGON HAS FALLEN', 18)
        .setFont('pressstarty'),
      this.add.pixelText(160, 56, 'Light returns to Exlovia'),
      this.add.pixelText(160, 72, this.trialText()).setFont('pressstarty'),
      Ui.window(this, 10, 180, 300, 50),
      this.add.pixelText(160, 193, levels.join('    ')),
      this.add
        .pixelText(160, 206, `${wins} battle${wins === 1 ? '' : 's'} won`)
        .setFont('pressstartb'),
      this.add
        .pixelText(160, 219, 'Press Z to see how much further you can get')
        .setFont('pressstartg'),
    ]
    Fx.uiCamera(this, text)
    Music.play('title')
    this.cameras.main.fadeIn(1500, 255, 250, 230)
    this.registry.set('trialOpened', null)
    // a key held from the battle doesn't skip the screen
    this.time.delayedCall(1500, () =>
      this.input.keyboard.once('keydown-Z', () => {
        Sfx.confirm()
        this.scene.stop()
        this.scene.wake('WorldScene')
      })
    )
  },
  // The trial cleared and the one it opened (see trials.js)
  trialText: function () {
    const trial = Run.of(this.registry).trial || 0
    const opened = this.registry.get('trialOpened')
    const cleared = trial ? `Trial ${trial} cleared   ` : ''
    if (opened) return `${cleared}Trial ${opened} awaits on Hearthvale's road`
    return cleared
  },
})
