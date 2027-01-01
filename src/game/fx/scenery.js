import Phaser from 'phaser'
import { Fx } from './index.js'
import { HD } from '../hd.js'
import { PixelSprites } from '../art/pixel'
import { SUN, MOON } from '../art/pixel/battlefield'
import { TITLE_MOON } from '../art/pixel/nightCastle'

// the title and battle cameras are centered on the 320 wide layout, the screen's left edge is here
const LEFT = -HD.OFFSET_X

const ADD = Phaser.BlendModes.ADD

// where a pixel of a backdrop is in the layout
const place = ({ x, y }) => [
  LEFT + (x / 640) * HD.VIEW_W,
  (y / 360) * HD.VIEW_H,
]

// Bigger pieces of scenery built from the effects: the title's moonlit night, and the battlefield in
// each area's mood
export const Scenery = {
  // The title's castle by night (title and party selection): bloom on the moon and lit windows, a halo around the moon, low
  // banks of mist drifting past the castle, and now and then a shooting star
  moonlitNight: function (scene) {
    scene.add.image(LEFT, 0, PixelSprites.nightCastle(scene)).setOrigin(0, 0)
    Fx.look(scene, {
      bloom: 0.95,
      threshold: 0.78,
      saturation: 1.08,
      contrast: 1.04,
      vignette: 0.45,
      shadowTint: [0.0, -0.01, 0.05],
      highlightTint: [0.04, 0.03, 0.0],
    })
    if (!Fx.enabled(scene)) return
    const halo = scene.add
      .image(...place(TITLE_MOON), 'fx-glow')
      .setScale(3.2)
      .setTint(0xfff0c0)
      .setAlpha(0.22)
      .setBlendMode(ADD)
    scene.tweens.add({
      targets: halo,
      alpha: 0.3,
      scale: 3.4,
      duration: 3000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    this.mist(scene, 150, 0.24, 0.006)
    this.mist(scene, 166, 0.18, -0.004)
    scene.time.addEvent({
      delay: 3800,
      loop: true,
      callback: () => this.shootingStar(scene),
    })
  },

  // A band of mist at height y sliding sideways at speed pixels per millisecond
  mist: function (scene, y, alpha, speed, color = 0xc8c0ff) {
    if (!Fx.enabled(scene)) return null
    const band = scene.add
      .tileSprite(LEFT, y, HD.VIEW_W, 48, 'fx-mist')
      .setOrigin(0, 0.5)
      .setAlpha(alpha)
      .setTint(color)
      .setBlendMode(ADD)
    const drift = (time) => (band.tilePositionX = time * speed)
    scene.events.on('update', drift)
    band.once('destroy', () => scene.events.off('update', drift))
    return band
  },

  // A streak of light that falls across the sky and burns out, sometimes. area is the sky
  shootingStar: function (
    scene,
    area = { x: 60, y: 4, width: 240, height: 36 }
  ) {
    if (Math.random() < 0.35) return
    const x = area.x + Math.random() * area.width
    const y = area.y + Math.random() * area.height
    const head = scene.add
      .image(x, y, 'fx-glow')
      .setScale(0.18)
      .setBlendMode(ADD)
    const tail = scene.add.particles(0, 0, 'fx-mote', {
      follow: head,
      lifespan: 260,
      alpha: { start: 0.9, end: 0 },
      tint: [0xffffff, 0xd8e0ff],
      frequency: 8,
      blendMode: ADD,
    })
    scene.tweens.add({
      targets: head,
      x: x - 70,
      y: y + 34,
      alpha: 0,
      duration: 650,
      ease: 'Quad.easeIn',
      onComplete: () => {
        head.destroy()
        tail.stop()
        scene.time.delayedCall(300, () => tail.destroy())
      },
    })
  },

  // The battlefield painted for a mood, and what moves in its sky: the glow of the low sun at dusk and
  // of the moon at night, twinkling stars, storm clouds rolling past in the rain. Returns the objects
  // it made, so a reused scene can clear them
  battlefield: function (scene, mood, depth = -10) {
    const light = mood.rain ? 'rain' : mood.name
    const made = [
      scene.add
        .image(LEFT, 0, PixelSprites.battlefield(scene, light))
        .setOrigin(0, 0)
        .setDepth(depth),
    ]
    if (!Fx.enabled(scene)) return made
    const glow = (at, scale, color, alpha) => {
      const halo = scene.add
        .image(...place(at), 'fx-glow')
        .setScale(scale)
        .setTint(color)
        .setAlpha(alpha)
        .setBlendMode(ADD)
        .setDepth(depth)
      scene.tweens.add({
        targets: halo,
        alpha: alpha * 1.3,
        duration: 2600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
      made.push(halo)
    }
    if (light === 'dusk') glow(SUN, 2.2, 0xff8a4a, 0.5)
    if (light === 'night') {
      glow(MOON, 1.7, 0xfff4d0, 0.4)
      glow(MOON, 0.55, 0xfff4d0, 0.7)
    }
    const stars = STARS[light]
    for (let i = 0; stars && i < 22; i++) {
      const star = scene.add
        .rectangle(
          LEFT + Math.random() * HD.VIEW_W,
          2 + Math.random() * 22,
          1 / 1.5,
          1 / 1.5,
          Phaser.Utils.Array.GetRandom(stars)
        )
        .setBlendMode(ADD)
        .setDepth(depth)
      scene.tweens.add({
        targets: star,
        alpha: 0.1,
        duration: 700 + Math.random() * 1100,
        yoyo: true,
        repeat: -1,
        delay: Math.random() * 2000,
      })
      made.push(star)
    }
    if (light === 'rain') {
      const clouds = Scenery.mist(scene, 14, 0.4, 0.004, 0x3a4050)
      clouds
        .setBlendMode(Phaser.BlendModes.MULTIPLY)
        .setScale(1, 0.8)
        .setDepth(depth)
      made.push(clouds)
    }
    return made
  },
}

// the colors of the stars that twinkle over the battlefield
const STARS = {
  night: [0xffffff, 0xd8e4ff, 0xfff0c0],
  abyss: [0xe0a0ff, 0xff90d0, 0xa0c0ff],
}
