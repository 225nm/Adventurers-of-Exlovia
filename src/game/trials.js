import { Legacy } from './legacy'

// Trials: harder runs for parties who have slain the Elder Dragon. Slaying it on a trial opens the next.
// Trial n brings the hardships of the first n trials together, and every trial adds RENOWN_PER_TRIAL to
// the renown the run earns. The run's trial is run.trial, the highest open trial legacy.trials and the
// highest cleared one legacy.bestTrial (-1 before any win). Everything but name and description is a
// hardship, they add up:
//   foeHp, foeDamage, foeSpeed: more for every foe     bossHp, bossDamage: more for bosses on top
//   gold: change in gold from battles    foeSkill: added chance that foes use a skill
//   rest: what camps restore instead of half     prices: change in what the camp's trader asks
export const TRIALS = [
  {
    name: 'Hardened Foes',
    description: 'Foes have 15% more HP',
    foeHp: 0.15,
  },
  {
    name: 'Sharp Claws',
    description: 'Foes do 10% more damage',
    foeDamage: 0.1,
  },
  {
    name: 'Lean Purses',
    description: 'Battles give 25% less gold',
    gold: -0.25,
  },
  {
    name: 'Fierce Bosses',
    description: 'Bosses have 20% more HP',
    bossHp: 0.2,
  },
  {
    name: 'Restless Nights',
    description: 'Camps restore a third of HP and MP',
    rest: 1 / 3,
  },
  {
    name: 'Cunning Foes',
    description: 'Foes use their skills more often',
    foeSkill: 0.15,
  },
  {
    name: 'Costly Trade',
    description: "The camp's trader asks 25% more",
    prices: 0.25,
  },
  {
    name: 'Iron Hides',
    description: 'Foes have another 15% more HP',
    foeHp: 0.15,
  },
  {
    name: 'Swift Foes',
    description: 'Foes are 15% faster',
    foeSpeed: 0.15,
  },
  {
    name: "Dragon's Wrath",
    description: 'Bosses do 15% more damage',
    bossDamage: 0.15,
  },
]
export const MAX_TRIAL = TRIALS.length
const RENOWN_PER_TRIAL = 0.1

export const Trials = {
  // The run's trial, 0 for none
  level: function (run) {
    return (run && run.trial) || 0
  },
  // The hardships of the run's trial, added up
  mods: function (run) {
    const mods = {}
    TRIALS.slice(0, this.level(run)).forEach((trial) =>
      Object.entries(trial).forEach(([key, value]) => {
        if (typeof value !== 'number') return
        // a camp's rest is the smallest given, the rest add up
        mods[key] =
          key === 'rest'
            ? Math.min(mods[key] ?? 1, value)
            : (mods[key] || 0) + value
      })
    )
    return mods
  },
  // The trials the player can choose: 0 to the highest open one
  open: function () {
    return Math.min(MAX_TRIAL, Legacy.load().trials)
  },
  renownFactor: function (run) {
    return 1 + RENOWN_PER_TRIAL * this.level(run)
  },
  // A foe made harder by the run's trial, after it has grown with the area
  toughen: function (enemy, run) {
    const mods = this.mods(run)
    const boss = enemy.boss ? 1 : 0
    const hp = 1 + (mods.foeHp || 0) + boss * (mods.bossHp || 0)
    const damage = 1 + (mods.foeDamage || 0) + boss * (mods.bossDamage || 0)
    enemy.maxHp = Math.round(enemy.maxHp * hp)
    enemy.hp = enemy.maxHp
    enemy.damage = Math.round(enemy.damage * damage)
    enemy.magic = Math.round(enemy.magic * damage)
    enemy.speed = Math.round(enemy.speed * (1 + (mods.foeSpeed || 0)))
    enemy.updateStatusBar()
  },
  // Slaying the Elder Dragon on a trial clears it and opens the next. Returns the trial opened, if any
  clear: function (run) {
    const level = this.level(run)
    let opened = null
    Legacy.record((legacy) => {
      legacy.bestTrial = Math.max(legacy.bestTrial, level)
      if (level + 1 > legacy.trials && level < MAX_TRIAL) {
        legacy.trials = level + 1
        opened = level + 1
      }
    })
    return opened
  },
}
