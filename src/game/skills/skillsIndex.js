import { warriorSkills } from './warriorSkills.js'
import { mageSkills } from './mageSkills.js'
import { rangerSkills } from './rangerSkills.js'
import { warlockSkills } from './warlockSkills.js'
import { priestSkills } from './priestSkills.js'
import { knightSkills } from './knightSkills.js'
import { paladinSkills } from './paladinSkills.js'
import { deathKnightSkills } from './deathKnightSkills.js'
import { monkSkills } from './monkSkills.js'
import { beastmasterSkills } from './beastmasterSkills.js'
import { shamanSkills } from './shamanSkills.js'
import { druidSkills } from './druidSkills.js'
// individual exports
export {
  warriorSkills,
  mageSkills,
  rangerSkills,
  warlockSkills,
  priestSkills,
  knightSkills,
  paladinSkills,
  deathKnightSkills,
  monkSkills,
  beastmasterSkills,
  shamanSkills,
  druidSkills,
}

// list export
export const skillsIndex = {
  warriorSkills,
  mageSkills,
  rangerSkills,
  warlockSkills,
  priestSkills,
  knightSkills,
  paladinSkills,
  deathKnightSkills,
  monkSkills,
  beastmasterSkills,
  shamanSkills,
  druidSkills,
}

// Each hero type's skills
export const skillsByHero = {
  Warrior: warriorSkills,
  Mage: mageSkills,
  Ranger: rangerSkills,
  Warlock: warlockSkills,
  Priest: priestSkills,
  Knight: knightSkills,
  Paladin: paladinSkills,
  'Death Knight': deathKnightSkills,
  Monk: monkSkills,
  Beastmaster: beastmasterSkills,
  Shaman: shamanSkills,
  Druid: druidSkills,
}
