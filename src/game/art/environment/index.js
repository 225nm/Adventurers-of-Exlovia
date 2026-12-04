import Phaser from 'phaser'
import { HD, hdTexture } from '../../hd'
import { BIOMES } from './biomes'
import { broadleaf, conifer, bareTree, bush } from './foliage'
import { boulder, pillar } from './stone'
import * as props from './props'
import { planLandscape } from './landscape'
import { drawGround, drawWater, WATER_FRAMES } from './ground'
import { drawBattlefield } from './battlefield'
import { drawTitleNight } from './titleNight'

// screen pixels per art pixel on the map: the same for the ground, everything on it and the
// characters (see art/pixel)
export const MAP_PIXEL = 3
// the same in battle, like the heroes and monsters there, and on the title, half of the heroes'
export const BATTLE_PIXEL = 6
const TITLE_PIXEL = 5
// a map pixel in layout units
const UNIT = MAP_PIXEL / HD.ZOOM

// Turns a PixelCanvas into a texture that shows every art pixel as `size` screen pixels
export const pixelTexture = (scene, key, canvas, size = MAP_PIXEL) => {
  if (scene.textures.exists(key)) scene.textures.remove(key)
  const texture = scene.textures.createCanvas(key, canvas.w, canvas.h)
  const image = new ImageData(
    new Uint8ClampedArray(canvas.data.buffer),
    canvas.w,
    canvas.h
  )
  texture.getContext().putImageData(image, 0, 0)
  texture.refresh()
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST)
  hdTexture(texture, HD.ZOOM / size)
  return key
}

const TREES = { broadleaf, conifer, bareTree }
// how many differently grown ones there are of each kind of plant and rock
const VARIANTS = 4
const variants = (draw) => [...Array(VARIANTS)].map((_, i) => draw(i + 1))

// Everything that stands on a biome's map, by the name its texture keys end in
const MAP_ART = {
  ...Object.fromEntries(
    ['round', 'dark', 'pine'].map((name) => [
      `tree-${name}`,
      (biome) => {
        const { kind, ...colors } = biome.trees[name]
        // no two trees of a wood are quite the same size
        const sizes = {
          broadleaf: [
            [46, 60],
            [42, 54],
            [50, 62],
            [44, 58],
          ],
          conifer: [
            [34, 66],
            [32, 58],
            [38, 74],
            [34, 62],
          ],
          bareTree: [
            [44, 56],
            [46, 60],
            [42, 52],
            [44, 58],
          ],
        }[kind]
        return variants((i) =>
          TREES[kind](i * 7, colors, { w: sizes[i - 1][0], h: sizes[i - 1][1] })
        )
      },
    ])
  ),
  bush: (biome) =>
    variants((i) =>
      bush(i, {
        leaves: biome.trees[biome.trees.dark.leaves ? 'dark' : 'pine'].leaves,
        fruit: i % 2 && biome.trees.round.fruit,
      })
    ),
  rock: (biome) =>
    variants((i) =>
      boulder(
        i,
        { rock: biome.rock, moss: i % 2 ? biome.grass : undefined },
        { w: 12 + i * 4, h: 9 + i * 3 }
      )
    ),
  pillar: (biome) =>
    variants((i) =>
      pillar(
        i,
        { stone: biome.stone, leaves: biome.grass },
        { broken: i > 1, h: [62, 56, 48, 42][i - 1] }
      )
    ),
  grass: (biome) => variants((i) => props.tallGrass(i, biome.grass)),
  flowers: (biome) =>
    variants((i) => props.tallGrass(i + 10, biome.grass, biome.flowers)),
  crystal: (biome) =>
    biome.crystal ? variants((i) => props.crystal(i, biome.crystal)) : [],
  mushrooms: () => [props.mushrooms()],
  stump: () => [props.stump()],
  lamp: () => [props.lamp()],
  stairs: (biome) => [props.stairs(biome)],
  lily: () => [props.lilyPads(1, true), props.lilyPads(2)],
}

export const Environment = {
  // The nearest spot on the map's pixel grid, so still things line up with the ground's pixels
  snap: (v) => Math.round(v / UNIT) * UNIT,

  // What doesn't change from floor to floor: the chests and the title's backdrop
  createShared: function (scene) {
    pixelTexture(scene, 'chest', props.chest())
    pixelTexture(scene, 'title-bg', drawTitleNight(TITLE_PIXEL), TITLE_PIXEL)
  },

  // The battle backdrop of a mood (Fx.mood), drawn the first time it is needed. Returns its texture key
  battlefield: function (scene, { name, rain }) {
    const key = `battle-${name}${rain ? '-rain' : ''}`
    if (!scene.textures.exists(key)) {
      const canvas = drawBattlefield(BIOMES[name], BATTLE_PIXEL, rain)
      pixelTexture(scene, key, canvas, BATTLE_PIXEL)
    }
    return key
  },

  // The sun or moon on a mood's battle backdrop: { x, y, r, color } in layout units, if it has one
  battleSun: function ({ name, rain }) {
    const sun = !rain && BIOMES[name].sky.sun
    if (!sun) return null
    const [b, g, r] = [16, 8, 0].map((s) => (sun.colors[0] >>> s) & 255)
    return { ...sun, color: (r << 16) | (g << 8) | b }
  },

  // Makes the textures of everything standing on a biome's map, once per biome
  createBiome: function (scene, name) {
    Object.entries(MAP_ART).forEach(([art, draw]) => {
      if (scene.textures.exists(`${name}-${art}-0`)) return
      draw(BIOMES[name]).forEach((canvas, i) =>
        pixelTexture(scene, `${name}-${art}-${i}`, canvas)
      )
    })
  },

  // The texture key of one of a biome's things, picked by a number from 0 to 1
  key: function (scene, name, art, pick = 0) {
    let count = 0
    while (scene.textures.exists(`${name}-${art}-${count}`)) count++
    return count ? `${name}-${art}-${Math.floor(pick * count)}` : null
  },

  plan: planLandscape,

  // Draws a floor's ground and the moving light on its water. Returns their texture keys. Only the
  // current floor's are kept
  createGround: function (scene, plan, name, floor) {
    const biome = BIOMES[name]
    const ground = drawGround(plan, biome, floor)
    return {
      ground: pixelTexture(scene, 'map-ground', ground.canvas),
      water: [...Array(WATER_FRAMES)].map((_, i) =>
        pixelTexture(scene, `map-water-${i}`, drawWater(plan, biome, ground, i))
      ),
    }
  },
}
