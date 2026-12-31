import { itemIndex } from './items/itemIndex'
import { Talents } from './talents'

// What each level of upgrades from the camp's forge gives. They belong to the hero, so they stay when
// the gear is changed
// heroes whose upgraded weapon gives magic instead of attack
const CASTERS = ['Mage', 'Warlock', 'Priest', 'Shaman', 'Druid']
const FORGED = {
  weapon: (hero) =>
    CASTERS.includes(hero.type) ? { magic: 2 } : { attack: 2 },
  armor: () => ({ defense: 1, magicDefense: 1 }),
}

// Equipment module, works on the plain hero objects stored in partyData
export const Equipment = {
  slots: ['weapon', 'armor', 'accessory'],
  stats: ['attack', 'magic', 'defense', 'magicDefense', 'speed', 'crit'],

  // A stat the hero's forged gear gives, or everything one upgrade of a slot gives
  forged: function (hero, stat) {
    const levels = hero.forge || {}
    return Object.keys(FORGED).reduce(
      (total, slot) =>
        total + (FORGED[slot](hero)[stat] || 0) * (levels[slot] || 0),
      0
    )
  },
  upgrade: function (hero, slot) {
    return FORGED[slot](hero)
  },

  // Sums a stat (one of the stats above) over everything the hero has equipped, forged and learned
  getBonus: function (hero, stat) {
    const equipped = hero.equipment || {}
    return this.slots.reduce(
      (total, slot) => {
        const itemData = itemIndex[equipped[slot]]
        return total + ((itemData && itemData[stat]) || 0)
      },
      this.forged(hero, stat) + (Talents.perks(hero)[stat] || 0)
    )
  },

  // Everything the hero's equipment lists under wards (statuses) or resist (kinds of attack)
  getTraits: function (hero, trait) {
    const equipped = hero.equipment || {}
    return this.slots.flatMap(
      (slot) => (itemIndex[equipped[slot]] || {})[trait] || []
    )
  },

  // The perks the hero's equipment gives, the same as those of talents
  getPerks: function (hero) {
    const perks = {}
    this.slots.forEach((slot) => {
      const itemData = itemIndex[(hero.equipment || {})[slot]]
      if (itemData && itemData.perks) Talents.addPerks(perks, itemData.perks)
    })
    return perks
  },

  // Stat change the hero would get from equipping the item, compared to what is in that slot now
  getGain: function (hero, itemName) {
    const itemData = itemIndex[itemName]
    const equipped = hero.equipment || {}
    const current = itemIndex[equipped[itemData.slot]] || {}
    const gain = {}
    this.stats.forEach((stat) => {
      gain[stat] = (itemData[stat] || 0) - (current[stat] || 0)
    })
    return gain
  },

  // Moves an item from the inventory to the hero, returning the old item to the inventory
  equip: function (hero, itemName, inventory) {
    const itemData = itemIndex[itemName]
    if (!itemData || !itemData.slot) {
      return false
    }
    if (!inventory.removeItem(itemName, 1)) {
      return false
    }
    // saves from before equipment existed have no equipment object
    const equipped = hero.equipment || { weapon: null, armor: null }

    const previous = equipped[itemData.slot]
    if (previous) {
      inventory.addItem(previous, 1)
    }
    // new object instead of mutating, the starting party shares it with the hero's baseStats
    hero.equipment = { ...equipped, [itemData.slot]: itemName }
    return true
  },
}
