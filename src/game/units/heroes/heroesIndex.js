import Phaser from 'phaser'
import { Warrior } from './warrior.js'
import { Mage } from './mage.js'
import { Ranger } from './ranger.js'
import { Warlock } from './warlock.js'
import { Priest } from './priest.js'
// individual exports
export { Warrior, Mage, Ranger, Warlock, Priest }

// list export
export const heroesIndex = {
  Warrior,
  Mage,
  Ranger,
  Warlock,
  Priest,
}
