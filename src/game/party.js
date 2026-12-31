import Phaser from 'phaser'
import { skillsIndex, skillsByHero } from './skills/skillsIndex'
import { heroesIndex } from './units/heroes/heroesIndex'
// Party management module
// The starting party is chosen on PartySelectScene
export const Party = {
  /**
   * Creates a hero's party data at the given level, as if it had leveled up from 1.
   */
  createHero: function (className, level) {
    const HeroClass = heroesIndex[className]
    if (!HeroClass || !HeroClass.baseStats) {
      return null
    }
    const base = HeroClass.baseStats
    const growth = HeroClass.growth
    const levels = level - 1
    const maxHp = base.maxHp + growth.hp * levels
    const maxMp = base.maxMp + growth.mp * levels

    return {
      ...base,
      level: level,
      hp: maxHp,
      maxHp: maxHp,
      mp: maxMp,
      maxMp: maxMp,
      damage: base.damage + growth.damage * levels,
      magic: base.magic + growth.magic * levels,
      speed: base.speed + growth.speed * levels,
      // own object, so equipping never changes the class's baseStats
      equipment: { weapon: null, armor: null, accessory: null },
      // talents learned in each path, and upgrades from the forge
      talents: [],
      forge: { weapon: 0, armor: 0 },
    }
  },
  /**
   * Gives a hero's party data XP outside battle (the campfire, wayside events), with the levels it
   * brings. xpToNext is Progression.xpToNext. Returns how many levels the hero gained.
   */
  gainXp: function (hero, xp, xpToNext) {
    const growth = heroesIndex[hero.type].growth
    const start = hero.level
    hero.xp = (hero.xp || 0) + Math.round(xp)
    while (hero.xp >= xpToNext(hero.level)) {
      hero.xp -= xpToNext(hero.level)
      hero.level += 1
      hero.maxHp += growth.hp
      hero.hp += growth.hp
      hero.maxMp += growth.mp
      hero.mp += growth.mp
      hero.damage += growth.damage
      hero.magic += growth.magic
      hero.speed += growth.speed || 0
    }
    const skills = skillsByHero[hero.type] || []
    hero.skills = skills.filter((skill) => skill.levelReq <= hero.level)
    return hero.level - start
  },
}
