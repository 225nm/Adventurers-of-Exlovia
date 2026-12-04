import { HD, hdTexture } from '../hd'
import { HEROES, BATTLE_SHEET, MAP_SHEET } from './heroSheets'

// The heroes' pictures and animations: sprite sheets rendered from 3D models (tools/sprites).
// Textures: battler-<hero>, map-<hero>, and title-knight and title-mage for the title screen.
// Animations: <texture>-idle, -attack, -cast and -hit in battle, and map-<hero>-<direction> (side,
// down, up) for walking. They all face right, flip them to face left
const TITLE = { 'title-knight': 'warrior', 'title-mage': 'mage' }

// [frame, milliseconds] of each action in battle. The strike comes as the dash reaches its target,
// see BattleAnimations
const ACTIONS = {
  attack: [
    ['windup', 130],
    ['strike', 120],
    ['follow', 170],
  ],
  cast: [
    ['gather', 200],
    ['release', 500],
  ],
  hit: [['hit', 320]],
}
const SHOT = [
  ['windup', 300],
  ['strike', 120],
  ['follow', 260],
]

// Heroes whose attack has to be drawn first (bows) loose their arrow this long into it
export const SHOT_DELAY = SHOT[0][1]

// Makes a hero count as big as their body, while weapons and capes are drawn outside of it
const fitToBody = (texture, { w, h, ground, left = 0, body }) => {
  hdTexture(texture)
  const frameW = w / HD.ZOOM
  const frameH = h / HD.ZOOM
  const x = body.w / 2 - (frameW / 2 - left)
  const y = body.h - (frameH - ground)
  Object.values(texture.frames)
    .filter((frame) => frame.name !== '__BASE')
    .forEach((frame) => frame.setTrim(body.w, body.h, x, y, frameW, frameH))
}

export const Heroes = {
  load: function (scene) {
    HEROES.forEach((hero) => {
      ;[
        ['battler', 'battle', BATTLE_SHEET],
        ['map', 'map', MAP_SHEET],
      ].forEach(([prefix, file, sheet]) =>
        scene.load.spritesheet(
          `${prefix}-${hero}`,
          `assets/heroes/${hero}-${file}.png`,
          { frameWidth: sheet.w, frameHeight: sheet.h }
        )
      )
    })
    Object.entries(TITLE).forEach(([key, hero]) =>
      scene.load.image(key, `assets/heroes/${hero}-title.png`)
    )
  },

  // Marks the loaded sheets as HD textures and makes the animations, called once by the boot scene
  create: function (scene) {
    Object.keys(TITLE).forEach((key) => hdTexture(scene.textures.get(key)))
    HEROES.forEach((hero) => {
      this.createBattle(scene, hero)
      this.createWalks(scene, hero)
    })
  },

  createBattle: function (scene, hero) {
    const key = `battler-${hero}`
    fitToBody(scene.textures.get(key), BATTLE_SHEET)
    const frame = (name) => ({ key, frame: BATTLE_SHEET.frames.indexOf(name) })
    scene.anims.create({
      key: `${key}-idle`,
      frames: BATTLE_SHEET.frames
        .filter((name) => name.startsWith('idle'))
        .map(frame),
      frameRate: 5,
      repeat: -1,
    })
    Object.entries(ACTIONS).forEach(([action, frames]) => {
      const steps = hero === 'ranger' && action === 'attack' ? SHOT : frames
      scene.anims.create({
        key: `${key}-${action}`,
        // a frame's duration is added to the animation's own 1 ms
        frames: steps.map(([name, duration]) => ({ ...frame(name), duration })),
        frameRate: 1000,
      })
    })
  },

  createWalks: function (scene, hero) {
    const key = `map-${hero}`
    fitToBody(scene.textures.get(key), MAP_SHEET)
    const { directions, columns, steps } = MAP_SHEET
    directions.forEach((direction, row) =>
      scene.anims.create({
        key: `${key}-${direction}`,
        frames: Array.from({ length: steps }, (_, i) => ({
          key,
          frame: row * columns + i + 1,
        })),
        frameRate: 13,
        repeat: -1,
      })
    )
  },

  // Plays an action (idle, attack, cast, hit) on a hero in battle, who then goes back to standing
  // ready. Anything without that action, like a monster, is left alone. Returns whether it played
  act: function (sprite, action) {
    const key = sprite.texture && sprite.texture.key
    const anims = sprite.scene && sprite.scene.anims
    if (!anims || !anims.exists(`${key}-${action}`)) return false
    sprite.play(`${key}-${action}`)
    if (action !== 'idle') sprite.chain(`${key}-idle`)
    return true
  },

  // Walks or stands on the map, facing a direction
  walk: function (sprite, direction, moving) {
    const key = sprite.texture.key
    if (moving) {
      sprite.play(`${key}-${direction}`, true)
    } else {
      sprite.stop()
      sprite.setFrame(
        MAP_SHEET.directions.indexOf(direction) * MAP_SHEET.columns
      )
    }
  },
}
