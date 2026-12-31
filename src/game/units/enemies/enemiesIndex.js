import { slime } from './slime'
import { bat } from './bat'
import { ogre } from './ogre'
import { goblin } from './goblin'
import { fireWisp } from './fireWisp'
import { frostWisp } from './frostWisp'
import { orangeDragon } from './orangeDragon'
import { darkMage } from './darkMage'
import { blueDragon } from './blueDragon'
import { ogreChief } from './ogreChief'
import { archmage } from './archmage'
import { elderDragon } from './elderDragon'
import { wolf } from './wolf'
import { viper } from './viper'
import { shadowWolf } from './shadowWolf'
import { magmaGolem } from './magmaGolem'
import { cutpurse } from './cutpurse'
import { stormHawk } from './stormHawk'
import { treant } from './treant'
import { golem } from './golem'
import { blackKnight } from './blackKnight'
import { crystalGolem } from './crystalGolem'
import { stormRoc } from './stormRoc'
import { forestWarden } from './forestWarden'
import { fallenKing } from './fallenKing'

// individual exports
export {
  slime,
  bat,
  ogre,
  goblin,
  fireWisp,
  frostWisp,
  orangeDragon,
  darkMage,
  blueDragon,
  ogreChief,
  archmage,
  elderDragon,
  wolf,
  viper,
  stormHawk,
  treant,
  golem,
  blackKnight,
  crystalGolem,
  stormRoc,
  forestWarden,
  fallenKing,
}

// list export, each enemy's minFloor decides where it starts appearing (see progression.js)
export const enemiesIndex = {
  slime,
  bat,
  ogre,
  goblin,
  fireWisp,
  frostWisp,
  orangeDragon,
  darkMage,
  blueDragon,
  ogreChief,
  archmage,
  elderDragon,
  wolf,
  viper,
  stormHawk,
  treant,
  golem,
  blackKnight,
  crystalGolem,
  stormRoc,
  forestWarden,
  fallenKing,
  shadowWolf,
  magmaGolem,
  cutpurse,
}
