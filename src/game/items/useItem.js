// Uses an item on a hero's party data outside battle (in battle it works like a skill, see combat.js).
// Returns false if it would be wasted
export const useOnHero = (hero, item) => {
  if (item.boost) {
    Object.entries(item.boost).forEach(([stat, gain]) => {
      hero[stat] = (hero[stat] || 0) + gain
      // a higher maximum comes filled
      if (stat === 'maxHp') hero.hp += gain
      if (stat === 'maxMp') hero.mp += gain
    })
    return true
  }
  const restored = (now, max, value, part) =>
    Math.min(max, now + (value || 0) + Math.ceil((part || 0) * max))
  const hp = restored(hero.hp, hero.maxHp, item.healValue, item.healPart)
  const mp = restored(hero.mp, hero.maxMp, item.manaValue, item.manaPart)
  if (hp === hero.hp && mp === hero.mp) return false
  hero.hp = hp
  hero.mp = mp
  return true
}
