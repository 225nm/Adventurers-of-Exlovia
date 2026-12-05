import Phaser from 'phaser'
import { warriorSkills } from './warriorSkills.js'
import { mageSkills } from './mageSkills.js'
import { rangerSkills } from './rangerSkills.js'
import { warlockSkills } from './warlockSkills.js'
import { priestSkills } from './priestSkills.js'
// individual exports
export { warriorSkills, mageSkills, rangerSkills, warlockSkills, priestSkills }

// list export
export const skillsIndex = {
  warriorSkills,
  mageSkills,
  rangerSkills,
  warlockSkills,
  priestSkills,
}
