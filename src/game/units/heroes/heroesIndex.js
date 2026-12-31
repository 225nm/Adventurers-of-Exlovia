import { Warrior } from './warrior.js'
import { Mage } from './mage.js'
import { Ranger } from './ranger.js'
import { Warlock } from './warlock.js'
import { Priest } from './priest.js'
import { Knight } from './knight.js'
import { Paladin } from './paladin.js'
import { DeathKnight } from './deathKnight.js'
import { Monk } from './monk.js'
import { Beastmaster } from './beastmaster.js'
import { Shaman } from './shaman.js'
import { Druid } from './druid.js'
// individual exports
export {
  Warrior,
  Mage,
  Ranger,
  Warlock,
  Priest,
  Knight,
  Paladin,
  DeathKnight,
  Monk,
  Beastmaster,
  Shaman,
  Druid,
}

// list export, by hero type
export const heroesIndex = {
  Warrior,
  Mage,
  Ranger,
  Warlock,
  Priest,
  Knight,
  Paladin,
  'Death Knight': DeathKnight,
  Monk,
  Beastmaster,
  Shaman,
  Druid,
}

// A hero type as it appears in texture keys: battler-<key>, map-<key>
export const heroKey = (type) => type.toLowerCase().replace(/ /g, '-')
