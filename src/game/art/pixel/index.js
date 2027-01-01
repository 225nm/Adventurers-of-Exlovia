import Phaser from 'phaser'
import { hdTexture, HD } from '../../hd'
import { warriorSprite } from './warrior'
import { mageSprite } from './mage'
import { rangerSprite } from './ranger'
import { warlockSprite } from './warlock'
import { priestSprite } from './priest'
import { knightSprite as heroKnightSprite } from './knight'
import { paladinSprite } from './paladin'
import { deathKnightSprite } from './deathKnight'
import { monkSprite } from './monk'
import { beastmasterSprite } from './beastmaster'
import { houndSprite } from './hound'
import { campfireSprite } from './campfire'
import { shamanSprite, totemSprite } from './shaman'
import { druidSprite } from './druid'
import { guildHallSprite } from './guildHall'
import { marketSprite, armorySprite, trainingYardSprite } from './townBuildings'
import {
  noticeBoardSprite,
  signpostSprite,
  buildingPlotSprite,
} from './townProps'
import { hearthvale } from './hearthvale'
import { battlefield } from './battlefield'
import { nightCastle } from './nightCastle'
import { MAP_PROPS } from './mapProps'
import { TOTEMS } from '../../totems'
import {
  wolfSprite,
  viperSprite,
  hawkSprite,
  treantSprite,
  shadowWolfSprite,
  bossRocSprite,
  bossWardenSprite,
} from './beasts'
import {
  golemSprite,
  crystalGolemSprite,
  magmaGolemSprite,
  knightSprite,
  bossKingSprite,
} from './guardians'
import {
  slimeSprite,
  batSprite,
  wispFireSprite,
  wispIceSprite,
  goblinSprite,
  darkMageSprite,
  ogreSprite,
  dragonOrangeSprite,
  dragonBlueSprite,
  cutpurseSprite,
  bossOgreSprite,
  bossMageSprite,
  bossDragonSprite,
} from './monsters'

// screen pixels per sprite pixel in battle, menus showing a battle sprite scale it from this
export const BATTLE_PIXEL = 3
// on the map: the leader and the monsters roaming it
const MAP_PIXEL = 1
// bosses are larger
const BOSS_PIXEL = 4
const BOSS_MAP_PIXEL = 2
const TITLE_PIXEL = 6
// the town and the land around it, the same as the heroes standing on its square
const TOWN_PIXEL = 2

// the town: its backdrop, its buildings, the plot of one not built yet, the notice board and the
// signpost on the road out
const TOWN = {
  'town-land': hearthvale,
  'town-guild': guildHallSprite,
  'town-market': marketSprite,
  'town-armory': armorySprite,
  'town-training': trainingYardSprite,
  'town-plot': buildingPlotSprite,
  'town-board': noticeBoardSprite,
  'town-signpost': signpostSprite,
}

// the heroes' paintings. They take a step of the walk cycle (see TonePainting), or none for the battle
// stance
const HEROES = {
  warrior: warriorSprite,
  mage: mageSprite,
  ranger: rangerSprite,
  warlock: warlockSprite,
  priest: priestSprite,
  knight: heroKnightSprite,
  paladin: paladinSprite,
  'death-knight': deathKnightSprite,
  monk: monkSprite,
  beastmaster: beastmasterSprite,
  shaman: shamanSprite,
  druid: druidSprite,
}
// frames in a walk cycle of two steps
const WALK_FRAMES = 8

// The pixel sprites, by the texture keys they are made as and how many screen pixels each sprite
// pixel takes there. Whole numbers keep every pixel the same size on the 1920x1080 screen.
const SPRITES = [
  {
    make: warriorSprite,
    keys: {
      'battler-warrior': BATTLE_PIXEL,
      'map-warrior': MAP_PIXEL,
      'title-knight': TITLE_PIXEL,
    },
  },
  {
    make: mageSprite,
    keys: {
      'battler-mage': BATTLE_PIXEL,
      'map-mage': MAP_PIXEL,
      'title-mage': TITLE_PIXEL,
    },
  },
  { make: campfireSprite, keys: { campfire: BATTLE_PIXEL } },
  // the beastmaster's hound, in battle and beside its master on the party cards
  { make: houndSprite, keys: { 'pet-hound': BATTLE_PIXEL } },
  // the shaman's totems, one for each kind
  ...Object.entries(TOTEMS).map(([kind, { gem }]) => ({
    make: () => totemSprite(gem),
    keys: { [`totem-${kind}`]: BATTLE_PIXEL },
  })),
  ...Object.entries(HEROES)
    .filter(([hero]) => !['warrior', 'mage'].includes(hero))
    .map(([hero, make]) => ({
      make,
      keys: { [`battler-${hero}`]: BATTLE_PIXEL, [`map-${hero}`]: MAP_PIXEL },
    })),
  ...[
    ['slime', slimeSprite],
    ['bat', batSprite],
    ['goblin', goblinSprite],
    ['wisp-fire', wispFireSprite],
    ['wisp-ice', wispIceSprite],
    ['dark-mage', darkMageSprite],
    ['ogre', ogreSprite],
    ['dragon-orange', dragonOrangeSprite],
    ['dragon-blue', dragonBlueSprite],
    ['wolf', wolfSprite],
    ['viper', viperSprite],
    ['hawk', hawkSprite],
    ['treant', treantSprite],
    ['golem', golemSprite],
    ['golem-crystal', crystalGolemSprite],
    ['golem-magma', magmaGolemSprite],
    ['wolf-shadow', shadowWolfSprite],
    ['goblin-cutpurse', cutpurseSprite],
    ['knight', knightSprite],
  ].map(([key, make]) => ({
    make,
    keys: { [key]: BATTLE_PIXEL, [`${key}-mini`]: MAP_PIXEL },
  })),
  ...[
    ['boss-ogre', bossOgreSprite],
    ['boss-mage', bossMageSprite],
    ['boss-dragon', bossDragonSprite],
    ['boss-roc', bossRocSprite],
    ['boss-warden', bossWardenSprite],
    ['boss-king', bossKingSprite],
  ].map(([key, make]) => ({
    make,
    keys: {
      [key]: BOSS_PIXEL,
      [`${key}-mini`]: MAP_PIXEL,
      [`${key}-map`]: BOSS_MAP_PIXEL,
    },
  })),
]

// shows a drawn texture pixel by pixel, at its layout size
const finish = (texture, res = HD.ZOOM) => {
  texture.refresh()
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST)
  hdTexture(texture, res)
}
// draws a sprite into a texture, at so many screen pixels for each of its own. res is how many of the
// texture's pixels a layout unit holds
const drawTexture = (scene, key, sprite, size, res) => {
  if (scene.textures.exists(key)) scene.textures.remove(key)
  const texture = scene.textures.createCanvas(
    key,
    sprite.w * size,
    sprite.h * size
  )
  sprite.draw(texture.getContext(), size)
  finish(texture, res)
}

export const PixelSprites = {
  keys: function () {
    return SPRITES.flatMap(({ keys }) => Object.keys(keys))
  },

  // Draws every sprite into a texture per key, called once by the boot scene
  create: function (scene) {
    SPRITES.forEach(({ make, keys }) => {
      const sprite = make()
      Object.entries(keys).forEach(([key, size]) =>
        drawTexture(scene, key, sprite, size)
      )
    })
  },

  // Any other sprite, at so many screen pixels for each of its own
  draw: drawTexture,

  // What stands on the map, drawn the first time the party sets out
  map: function (scene) {
    Object.entries(MAP_PROPS).forEach(([key, make]) => {
      if (!scene.textures.exists(key)) {
        drawTexture(scene, key, make(), MAP_PIXEL)
      }
    })
  },
  // one of the variants of a tree or decoration, roll is from 0 to 1
  variant: function (key, roll) {
    const count = Object.keys(MAP_PROPS).filter((name) =>
      name.startsWith(`${key}-`)
    ).length
    return `${key}-${Math.floor(roll * count)}`
  },

  // The battlefield in one of its lights (see battlefield.js), drawn the first time it is fought on,
  // and the title's castle by night. Kept small and enlarged by the camera, to save memory
  battlefield: function (scene, light) {
    const key = `battlefield-${light}`
    if (!scene.textures.exists(key)) {
      drawTexture(scene, key, battlefield(light), 1, HD.ZOOM / BATTLE_PIXEL)
    }
    return key
  },
  nightCastle: function (scene) {
    const key = 'night-castle'
    if (!scene.textures.exists(key)) {
      drawTexture(scene, key, nightCastle(), 1, HD.ZOOM / BATTLE_PIXEL)
    }
    return key
  },

  // The town's textures, drawn the first time the party comes there
  town: function (scene) {
    Object.entries(TOWN).forEach(([key, make]) => {
      if (!scene.textures.exists(key)) {
        drawTexture(scene, key, make(), TOWN_PIXEL)
      }
    })
  },

  // The textures of a hero on the map: standing at ease, and the frames of their walk. All are the same
  // size with the feet on the bottom edge. They are drawn the first time the hero leads a party
  walker: function (scene, hero) {
    const poses = [
      'stand',
      ...Array.from({ length: WALK_FRAMES }, (_, i) => i / WALK_FRAMES),
    ]
    const keys = poses.map((_, i) => `walk-${hero}-${i}`)
    if (!scene.textures.exists(keys[0])) {
      const frames = poses.map((pose) => HEROES[hero](pose))
      const w = Math.max(...frames.map((frame) => frame.w))
      const h = Math.max(...frames.map((frame) => frame.stands))
      frames.forEach((frame, i) => {
        const texture = scene.textures.createCanvas(
          keys[i],
          w * MAP_PIXEL,
          h * MAP_PIXEL
        )
        const ctx = texture.getContext()
        ctx.translate(
          ((w - frame.w) / 2) * MAP_PIXEL,
          (h - frame.stands) * MAP_PIXEL
        )
        frame.draw(ctx, MAP_PIXEL)
        finish(texture)
      })
    }
    return { stand: keys[0], steps: keys.slice(1) }
  },
}
