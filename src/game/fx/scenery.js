import Phaser from 'phaser'
import { Fx } from './index.js'
import { HD } from '../hd.js'

// the title and battle cameras are centered on the 320 wide layout, the screen's left edge is here
const LEFT = -HD.OFFSET_X

const ADD = Phaser.BlendModes.ADD

// where the moon sits on the title backdrop (title-bg), shared by the title and party selection
const TITLE_MOON = { x: 276, y: 96 }

// Bigger pieces of scenery built from the effects: the title backdrop's moonlit night, and the light
// in the battle backdrop's sky
export const Scenery = {
  // The title backdrop's night: bloom on the moon and lit windows, a halo around the moon, low
  // banks of mist drifting past the castle, and now and then a shooting star
  moonlitNight: function (scene) {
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
      .image(TITLE_MOON.x, TITLE_MOON.y, 'fx-glow')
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

  // The light around the sun or moon on a battle backdrop ({ x, y, r, color }), breathing slowly.
  // Returns the objects it made, so a reused scene can clear them
  sunGlow: function (scene, sun, depth) {
    if (!sun || !Fx.enabled(scene)) return []
    const glow = scene.add
      .image(sun.x, sun.y, 'fx-glow')
      .setScale(sun.r / 5)
      .setTint(sun.color)
      .setAlpha(0.35)
      .setBlendMode(ADD)
      .setDepth(depth)
    scene.tweens.add({
      targets: glow,
      alpha: 0.5,
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    return [glow]
  },
}
