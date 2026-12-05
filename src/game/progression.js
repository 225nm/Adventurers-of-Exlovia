import { enemiesIndex } from './units/enemies/enemiesIndex'

// How enemies get stronger the deeper the party is (a floor for every area, see run.js), which enemies appear
// and how much XP levels need

// types of enemies living in an area
const NATIVES = 3
// What early enemies grow towards as the party gets deeper, so any type can show up anywhere. They
// begin some floors after their first one
const SEASONED = { hp: 150, damage: 12, magic: 15, xpDrop: 28 }
// gold an enemy carries: this much, and more for every floor
const GOLD = 8
const GOLD_PER_FLOOR = 4
const BOSS_GOLD = 12

export const Progression = {
  // How strong bosses are in each part of the run, on top of the growth of all foes: [HP, damage]. Either of
  // the first two can come first
  bossParts: [
    [0.78, 0.92],
    [1.2, 1.1],
    [1.3, 1.1],
  ],

  // Multipliers for an enemy's floor 1 stats, every floor makes enemies tougher
  enemyScaling: function (floor) {
    const depth = floor - 1
    return {
      hp: 1 + 0.68 * depth + 0.14 * depth * depth,
      damage: 1 + 0.38 * depth + 0.036 * depth * depth,
      speed: 1 + 0.05 * depth,
      xp: 1 + 0.25 * depth,
      defense: Math.floor(depth / 2),
    }
  },

  // Applies the floor's scaling to a freshly created enemy. kind is the kind of area (see run.js), which
  // can make foes tougher and richer
  scaleEnemy: function (enemy, floor, type, kind = {}, part = 1) {
    if (!enemy.boss) this.season(enemy, floor - enemiesIndex[type].minFloor)
    const { tough = 0, gold = 1, xp = 1 } = enemy.boss ? {} : kind
    const scale = this.enemyScaling(floor)
    scale.hp *= 1 + tough
    scale.damage *= 1 + tough / 2
    scale.xp *= xp
    if (enemy.boss) {
      const strongest = this.bossParts.length
      const [hp, damage] = this.bossParts[Math.min(part, strongest) - 1]
      scale.hp *= hp
      scale.damage *= damage
    }
    enemy.maxHp = Math.round(enemy.maxHp * scale.hp)
    enemy.hp = enemy.maxHp
    enemy.damage = Math.round(enemy.damage * scale.damage)
    enemy.magic = Math.round(enemy.magic * scale.damage)
    enemy.speed = Math.round(enemy.speed * scale.speed)
    enemy.defense += scale.defense
    enemy.magicDefense += scale.defense
    enemy.xpDrop = Math.round(enemy.xpDrop * scale.xp)
    enemy.gold =
      (GOLD + GOLD_PER_FLOOR * floor) * (enemy.boss ? BOSS_GOLD : gold)
    enemy.updateStatusBar()
  },

  // Enemies met long after their first floor have grown with the others
  season: function (enemy, floors) {
    const grown = Math.min(1, Math.max(0, (floors - 2) / 4)) * 0.7
    Object.entries(SEASONED).forEach(([stat, goal]) => {
      // only those who use magic get better at it
      if (stat === 'magic' && enemy.magic <= enemy.damage) return
      enemy[stat] += Math.max(0, goal - enemy[stat]) * grown
    })
  },

  // The types of enemies living in an area, any that can appear this deep
  rollNatives: function (floor) {
    return Object.keys(enemiesIndex)
      .filter((key) => enemiesIndex[key].minFloor <= floor)
      .map((key) => [Math.random(), key])
      .sort((x, y) => x[0] - y[0])
      .slice(0, NATIVES)
      .map(([, key]) => key)
  },

  // One of an area's natives, the stronger types are a little more common
  pickEnemy: function (natives, random = Math.random) {
    const weight = (key) => 2 + enemiesIndex[key].minFloor
    let roll = random() * natives.reduce((sum, key) => sum + weight(key), 0)
    return natives.find((key) => (roll -= weight(key)) < 0) || natives[0]
  },

  // How many enemies a battle has: 1-2 on the first floor, up to 3 deeper down
  enemyCount: function (floor) {
    if (floor === 1) return 1 + Math.floor(Math.random() * 2)
    if (floor < 4) return 2
    return 2 + Math.floor(Math.random() * 2)
  },

  // XP needed to go from this level to the next, grows a little faster than linear
  xpToNext: function (level) {
    return Math.round(20 * Math.pow(level, 1.4))
  },
}
