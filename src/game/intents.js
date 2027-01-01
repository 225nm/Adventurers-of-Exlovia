import Phaser from 'phaser'
import { attackKinds } from './combat'

// What each foe does on its next turn, decided a turn ahead and shown over its head, so the party can
// answer it: defend, cover or shield the hero it is after, stun it, or fell it first.
//
// enemy.intent is { skill, target }, skill is null for a basic attack. It is made the first time it is
// asked for, and again when it can't happen any more (a broken charge, a silenced spell, a full field).
// Otherwise the foe does exactly that, for exactly the damage shown unless something changes before its
// turn: foes have no critical hits

const pick = (list) => Phaser.Utils.Array.GetRandom(list)
// Statuses that will still be there after the unit's next turn has begun
const lasting = (statuses) =>
  Object.fromEntries(Object.entries(statuses).filter(([, left]) => left > 0))
// Runs check with the unit's statuses as they will be by then
const later = (unit, active, check) => {
  if (!active) return check()
  const now = unit.statuses
  unit.statuses = lasting(now)
  const result = check()
  unit.statuses = now
  return result
}

export const Intents = {
  // The charged attack it is preparing, if its next turn comes late enough for it. Bosses act twice a
  // round, and what they prepare comes in the next round at the earliest
  dueCharge: function (battle, enemy) {
    if (!enemy.charging) return null
    const thisRound = enemy.acting || battle.turnQueue.includes(enemy)
    const round = battle.round + (thisRound ? 0 : 1)
    return round > enemy.chargeRound ? enemy.charging : null
  },
  // Whether it still can't use skills on its next turn
  silenced: function ({ statuses, acting }) {
    return acting ? statuses.silence !== undefined : statuses.silence > 0
  },
  // Whether the foe can still do what it was going to
  holds: function (battle, enemy) {
    const { skill } = enemy.intent
    const due = this.dueCharge(battle, enemy)
    if (due || enemy.intent.release) return !!due && skill === due
    if (!skill) return true
    if (enemy.charging || this.silenced(enemy)) return false
    if (skill.summon) return battle.enemies.length < 3
    if (skill.type !== 'support') return true
    return battle.enemySupportTargets(enemy, skill).length > 0
  },
  // What the foe does next. release is for a charged attack that now comes
  of: function (battle, enemy) {
    if (!enemy.intent || !this.holds(battle, enemy)) {
      const skill = battle.chooseEnemySkill(enemy)
      const release = !!skill && skill === enemy.charging
      enemy.intent = { skill, release, target: null }
    }
    return enemy.intent
  },
  // Whether its next turn goes to getting ready for a strong attack
  prepares: function (battle, enemy) {
    const { skill, release } = this.of(battle, enemy)
    return !!skill && !!skill.charge && !release
  },
  // The hero a foe is after: one provoking it, or the one it picked. A knight covering that hero is hit
  // in their place
  target: function (battle, enemy) {
    const intent = this.of(battle, enemy)
    const heroes = battle.heroes.filter((hero) => hero.living)
    if (!heroes.includes(intent.target)) intent.target = pick(heroes) || null
    const provoking = heroes.filter((h) => h.statuses.provoke !== undefined)
    const aimed =
      !provoking.length || provoking.includes(intent.target)
        ? intent.target
        : provoking[0]
    const guard = aimed && aimed.coveredBy
    const covered =
      !!guard &&
      aimed.statuses.cover !== undefined &&
      guard.living &&
      guard !== aimed
    return { hero: covered ? guard : aimed, covered }
  },
  // Every hero its next turn hurts, none if it does something else with it
  targets: function (battle, enemy) {
    const { skill } = this.of(battle, enemy)
    if (this.loses(enemy) || this.rages(enemy)) return []
    if (this.prepares(battle, enemy)) return []
    if (skill && (skill.type === 'support' || skill.summon || skill.flee)) {
      return []
    }
    if (skill && skill.target === 'all') {
      return battle.heroes.filter((hero) => hero.living)
    }
    return [this.target(battle, enemy).hero].filter(Boolean)
  },
  // Whether the foe's next turn is lost to a stun or a broken guard
  loses: function ({ statuses }) {
    return statuses.stagger > 0 || statuses.stun > 0
  },
  // A boss below half its HP rages on its next turn, whatever it had in mind
  rages: function (enemy) {
    return !!enemy.rage && enemy.hp <= enemy.maxHp / 2
  },
  // The damage its next turn does to the hero. Statuses that run out before then don't count: the
  // foe's own, and those of a hero whose turn comes first
  damage: function (battle, enemy, hero) {
    const { skill } = this.of(battle, enemy)
    const queue = battle.turnQueue
    const at = queue.indexOf(hero)
    const first = at >= 0 && at < queue.indexOf(enemy)
    return later(enemy, !enemy.acting, () =>
      later(hero, first, () => enemy.previewDamage(hero, skill))
    )
  },
  // The HP the hero stands to lose to all foes' next turns, as things are now
  incoming: function (battle, hero) {
    if (!hero.living || !battle.round) return 0
    const damage = battle.enemies
      .filter((enemy) => enemy.living && !enemy.acting)
      .filter((enemy) => this.targets(battle, enemy).includes(hero))
      .reduce((sum, enemy) => sum + this.damage(battle, enemy, hero), 0)
    const veil = (hero.perks.mpShield || 0) * damage
    return Math.max(
      0,
      damage - Math.floor(Math.min(hero.mp * 2, veil)) - hero.shieldHp
    )
  },
  // What the plate over the foe shows: { icons, amount, heroes, all, tone }. tone colors it: an attack,
  // danger for a charged attack or rage, ready for one being prepared, support, or a lost turn
  show: function (battle, enemy) {
    if (this.loses(enemy)) return { icons: ['stagger'], tone: 'lost' }
    if (this.rages(enemy)) return { icons: ['rage'], tone: 'danger' }
    const { skill, release } = this.of(battle, enemy)
    if (this.prepares(battle, enemy)) {
      const kind = attackKinds(enemy, skill).pop() || 'blade'
      return { icons: ['charge', kind], tone: 'ready' }
    }
    if (skill && skill.flee) return { icons: ['flee'], tone: 'ready' }
    if (skill && skill.summon) return { icons: ['summon'], tone: 'ready' }
    if (skill && skill.type === 'support') {
      const icon = skill.gives ? skill.gives[0] : 'regen'
      return { icons: [icon], tone: 'support' }
    }
    const heroes = this.targets(battle, enemy)
    const icons = [attackKinds(enemy, skill).pop() || 'blade']
    if (skill && skill.steal) icons.push('steal')
    if (skill && skill.inflict) icons.push(skill.inflict.status)
    return {
      icons: [...new Set(icons)],
      amount: Math.max(
        0,
        ...heroes.map((hero) => this.damage(battle, enemy, hero))
      ),
      heroes,
      all: !!skill && skill.target === 'all',
      tone: release ? 'danger' : 'attack',
    }
  },
  // In words, for the message while the player picks a target
  name: function (battle, enemy) {
    if (this.loses(enemy)) return 'loses its turn'
    if (this.rages(enemy)) return 'about to rage'
    const { skill } = this.of(battle, enemy)
    if (!skill) return 'Attack'
    return this.prepares(battle, enemy) ? `prepares ${skill.name}` : skill.name
  },
}
