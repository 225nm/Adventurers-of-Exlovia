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
import { TOTEMS } from '../../totems'
import {
  wolfSprite,
  viperSprite,
  hawkSprite,
  treantSprite,
  golemSprite,
  crystalGolemSprite,
  magmaGolemSprite,
  shadowWolfSprite,
  knightSprite,
  bossRocSprite,
  bossWardenSprite,
  bossKingSprite,
} from './beasts'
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

// The pixel sprites, by the texture keys they are made as and how many screen pixels each sprite
// pixel takes there. Whole numbers keep every pixel the same size on the 1920x1080 screen. Keys
// made here replace the paintings of the same name (see paintings/index.js)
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
  ...[
    ['ranger', rangerSprite],
    ['warlock', warlockSprite],
    ['priest', priestSprite],
    ['knight', heroKnightSprite],
    ['paladin', paladinSprite],
    ['death-knight', deathKnightSprite],
    ['monk', monkSprite],
    ['beastmaster', beastmasterSprite],
    ['shaman', shamanSprite],
    ['druid', druidSprite],
  ].map(([hero, make]) => ({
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

export const PixelSprites = {
  keys: function () {
    return SPRITES.flatMap(({ keys }) => Object.keys(keys))
  },

  // Draws every sprite into a texture per key, called once by the boot scene
  create: function (scene) {
    SPRITES.forEach(({ make, keys }) => {
      const sprite = make()
      Object.entries(keys).forEach(([key, size]) => {
        if (scene.textures.exists(key)) scene.textures.remove(key)
        const texture = scene.textures.createCanvas(
          key,
          sprite.w * size,
          sprite.h * size
        )
        sprite.draw(texture.getContext(), size)
        texture.refresh()
        texture.setFilter(Phaser.Textures.FilterMode.NEAREST)
        hdTexture(texture, HD.ZOOM)
      })
    })
  },
}
