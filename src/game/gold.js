import { itemIndex } from './items/itemIndex'
import { Loot } from './loot'

// What things cost, by item tier
const CONSUMABLE = { 1: 25, 2: 70, 3: 180 }
const EQUIPMENT = { 1: 70, 2: 240, 3: 700, 9: 1600 }
const SEED = 260
// the forge: upgrades of each slot, and the price of the first and each one after it
export const FORGE_MAX = 10
const FORGE_PRICE = 60
const FORGE_STEP = 60

const isGear = (item) => !!item.slot

export const Gold = {
  // Gold for a won battle, deeper enemies carry more
  reward: function (enemies, heroes) {
    const bonus = heroes.reduce(
      (sum, h) => sum + ((h.perks || {}).gold || 0),
      1
    )
    const total = enemies.reduce(
      (sum, enemy) => sum + (enemy.gold || 0) * (0.85 + Math.random() * 0.3),
      0
    )
    return Math.round(total * bonus)
  },
  price: function (item) {
    if (item.price) return item.price
    if (item.rare) return SEED
    return (isGear(item) ? EQUIPMENT : CONSUMABLE)[item.tier]
  },
  sellPrice: function (item) {
    return Math.floor(this.price(item) / 2)
  },
  forgePrice: function (level) {
    return FORGE_PRICE + FORGE_STEP * level
  },
  // Forgetting all talents to learn others
  retrainPrice: function (hero) {
    return 30 + hero.level * 10
  },
  // What the trader at the camp before a floor has: every common consumable found so far, a few pieces of
  // equipment and a seed. The same each time the camp is opened, rolled from the run's seed
  stock: function (floor, runSeed) {
    let seed = ((runSeed + floor * 7919) % 2147483646) + 1
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const draw = (list, count) => {
      const rest = [...list]
      const drawn = []
      while (rest.length && drawn.length < count) {
        drawn.push(...rest.splice(Math.floor(random() * rest.length), 1))
      }
      return drawn
    }
    random()
    const tier = Loot.maxTier(floor)
    const items = Object.values(itemIndex).filter((item) => item.tier <= tier)
    const gear = items.filter(isGear)
    const best = gear.filter((item) => item.tier === tier)
    return [
      ...items.filter((item) => !isGear(item) && !item.rare),
      ...draw(best, 4),
      ...draw(
        items.filter((item) => item.rare),
        1
      ),
    ]
  },
}
