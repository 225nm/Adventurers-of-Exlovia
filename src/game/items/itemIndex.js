import Phaser from 'phaser'
import * as potions from './potion'
import * as elixirs from './elixir'
import * as weapons from './weapons'
import * as armor from './armor'
import * as accessories from './accessories'
import * as battle from './battle'
import * as seeds from './seeds'
// individual exports
export * from './potion'
export * from './elixir'
export * from './weapons'
export * from './armor'
export * from './accessories'
export * from './battle'
export * from './seeds'

// list export, keyed by the item names stored in the inventory
export const itemIndex = {}
;[potions, elixirs, battle, seeds, weapons, armor, accessories].forEach(
  (group) =>
    Object.values(group).forEach((item) => {
      itemIndex[item.name] = item
    })
)
