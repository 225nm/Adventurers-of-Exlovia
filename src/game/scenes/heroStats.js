import Phaser from 'phaser'
import { Equipment } from '../equipment'
import { Sfx } from '../audio/sfx'
import { Progression } from '../progression'
import { skillsByHero } from '../skills/skillsIndex'
import { Ui } from '../ui'
import { KINDS } from '../combat'
import { Talents, talentPaths } from '../talents'
import { burstSkills } from '../skills/burstSkills'

// what the skills page calls each kind of target
const TARGET_NAMES = {
  all: 'All foes',
  party: 'Whole party',
  self: 'Self',
  ally: 'One ally',
  fallen: 'Fallen ally',
}
// skills shown at once, the rest scrolls
const SKILL_ROWS = 6
const PAGES = ['stats', 'skills', 'talents']

// Scene for a hero's stats in the party menu, with a second page listing the class's skills
export let StatsScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function StatsScene() {
    Phaser.Scene.call(this, { key: 'StatsScene' })
  },
  // Init method to receive hero data and previous menu index for navigation purposes
  init: function (data) {
    // load hero data
    this.hero = data.hero
    this.previousIndex = data.previousIndex || 0
  },
  // Create method to set up both pages, the layout box and input handling
  create: function () {
    // Clear inputs
    this.input.keyboard.off('keydown', this.handleInput, this)

    // Layout
    this.graphics = Ui.window(this, 20, 20, 280, 200)

    this.header = this.add.pixelText(160, 35, '')
    this.statsPage = this.createStatsPage()
    this.skillsPage = this.createSkillsPage()
    this.talentsPage = this.createTalentsPage()

    this.add.pixelText(160, 205, '< > PAGE   X BACK')

    this.showPage('stats')

    // Handle inputs
    this.input.keyboard.on('keydown', this.handleInput, this)
  },

  createStatsPage: function () {
    let startY = 52
    let spacing = 12.3
    let equipped = this.hero.equipment || {}
    let bonus = (stat) => Equipment.getBonus(this.hero, stat)
    let withBonus = (value, extra) => `${value}` + (extra ? ` +${extra}` : '')
    // defenses only come from equipment
    let lines = [
      `LEVEL:  ${this.hero.level}`,
      `XP:     ${this.hero.xp}/${Progression.xpToNext(this.hero.level)}`,
      `HP:     ${this.hero.hp}/${this.hero.maxHp}`,
      `MP:     ${this.hero.mp}/${this.hero.maxMp}`,
      `DAMAGE: ${withBonus(this.hero.damage, bonus('attack'))}`,
      `MAGIC:  ${withBonus(this.hero.magic || 0, bonus('magic'))}`,
      `SPEED:  ${withBonus(this.hero.speed || 0, bonus('speed'))}`,
      `DEFENSE: ${bonus('defense')}   M.DEF: ${bonus('magicDefense')}`,
      `CRITICAL: ${5 + bonus('crit')}%`,
      `WEAPON: ${equipped.weapon || 'None'}`,
      `ARMOR:  ${equipped.armor || 'None'}`,
      `EXTRA:  ${equipped.accessory || 'None'}`,
    ]
    return this.add.container(
      0,
      0,
      lines.map((line, i) =>
        this.add.pixelText(70, startY + spacing * i, line).setOrigin(0, 0.5)
      )
    )
  },

  // Every skill of the hero's class, locked ones greyed out with the level they unlock at.
  // The highlighted skill's details are shown at the bottom of the page
  createSkillsPage: function () {
    this.skills = [
      burstSkills[this.hero.type],
      ...(skillsByHero[this.hero.type] || []),
    ].filter(Boolean)
    this.skillCursor = 0
    let page = this.add.container(0, 0)

    this.skillTop = 0
    this.skillRows = this.skills.map((skill) => {
      let learned = this.hero.level >= skill.levelReq
      let color = learned ? '#ffffff' : '#7a86a8'
      let name = this.add.colorText(62, 0, skill.name, color).setOrigin(0, 0.5)
      let price = skill.hpCost
        ? `${Math.round(skill.hpCost * 100)}% HP`
        : `${skill.mpCost} MP`
      let cost = learned ? price : `LV ${skill.levelReq}`
      if (skill.burst) cost = 'BURST'
      let right = this.add.colorText(262, 0, cost, color).setOrigin(1, 0.5)
      page.add([name, right])
      return [name, right]
    })
    this.skillMarker = this.add.pixelText(52, 0, '>').setFont('pressstarty')
    page.add(this.skillMarker)

    // details box for the highlighted skill
    let box = Ui.window(this, 50, 136, 220, 58, { fill: 'dusk' })
    this.skillInfo = this.add.colorText(160, 146, '', '#9fd0ff')
    this.skillDescription = this.add
      .pixelText(160, 164, '')
      .setMaxWidth(206)
      .setLineSpacing(4)
      .setCenterAlign()
    this.skillPower = this.add.colorText(160, 183, '', '#9fb3d9')
    page.add([box, this.skillInfo, this.skillDescription, this.skillPower])

    this.updateSkillDetails()
    return page
  },

  // The hero's talent paths side by side, each learned from the top
  createTalentsPage: function () {
    let page = this.add.container(0, 0)
    this.talentCursor = 0
    this.talentRows = talentPaths[this.hero.type].flatMap((path, p) => {
      let x = 42 + p * 85
      page.add(
        this.add.colorText(x, 52, path.name, '#9fd0ff').setOrigin(0, 0.5)
      )
      return path.talents.map((talent, i) => {
        let text = this.add.pixelText(x, 66 + i * 13, talent.name)
        page.add(text.setOrigin(0, 0.5))
        return { talent, path: p, step: i, text }
      })
    })
    this.talentMarker = this.add.pixelText(0, 0, '>').setFont('pressstarty')
    this.talentText = this.add
      .pixelText(160, 157, '')
      .setMaxWidth(206)
      .setCenterAlign()
    this.talentState = this.add.colorText(160, 183, '', '#9fb3d9')
    page.add([
      Ui.window(this, 50, 136, 220, 58, { fill: 'dusk' }),
      this.talentMarker,
      this.talentText,
      this.talentState,
    ])
    this.updateTalents()
    return page
  },
  updateTalents: function () {
    let left = Talents.left(this.hero)
    let taken = Talents.learned(this.hero)
    let state = ({ path, step }) => {
      let learned = taken[path]
      return step < learned ? 'learned' : step === learned ? 'next' : 'locked'
    }
    let fonts = {
      learned: 'pressstarty',
      next: 'pressstart',
      locked: 'pressstartg',
    }
    this.talentRows.forEach((row) => row.text.setFont(fonts[state(row)]))
    let row = this.talentRows[this.talentCursor]
    this.talentMarker.setPosition(row.text.x - 8, row.text.y)
    this.talentText.setText(row.talent.description)
    this.talentState.setText(
      {
        learned: 'Learned',
        next: left > 0 ? `Z: learn it, ${left} to learn` : this.nextPoint(),
        locked: 'Learn the talents above it first',
      }[state(row)]
    )
  },
  // When the hero can learn another talent
  nextPoint: function () {
    let level = this.hero.level + 1
    while (Talents.points(level) === Talents.points(this.hero.level)) level++
    return `Next talent at level ${level}`
  },
  learnTalent: function () {
    let { path, step } = this.talentRows[this.talentCursor]
    let next = step === Talents.learned(this.hero)[path]
    if (!next || !Talents.learn(this.hero, path)) {
      Sfx.error()
      return
    }
    Sfx.levelUp()
    this.registry.set('partyData', this.registry.get('partyData'))
    this.updateTalents()
  },

  updateSkillDetails: function () {
    let skill = this.skills[this.skillCursor]
    if (!skill) {
      this.skillMarker.visible = false
      return
    }
    this.skillTop = Phaser.Math.Clamp(
      this.skillTop,
      Math.max(0, this.skillCursor - SKILL_ROWS + 1),
      this.skillCursor
    )
    let y = (row) => 54 + (row - this.skillTop) * 13
    this.skillRows.forEach((texts, i) => {
      let shown = i >= this.skillTop && i < this.skillTop + SKILL_ROWS
      texts.forEach((text) => (text.setVisible(shown).y = y(i)))
    })
    this.skillMarker.setPosition(52, y(this.skillCursor))

    let magic = skill.type === 'magic'
    let kind = magic ? `${KINDS[skill.element] || 'Arcane'} magic` : 'Physical'
    if (skill.type === 'support') kind = 'Support'
    let target = TARGET_NAMES[skill.target] || 'One foe'
    this.skillInfo.setText(`${kind} - ${target}`)
    this.skillDescription.setText(skill.description || '')
    this.skillPower.setText(
      this.hero.level >= skill.levelReq
        ? skill.power
          ? `Power: ${skill.power}x ${magic ? 'MAG' : 'DMG'}`
          : ''
        : `Learned at level ${skill.levelReq}`
    )
  },

  showPage: function (page) {
    this.page = page
    this.statsPage.visible = page === 'stats'
    this.skillsPage.visible = page === 'skills'
    this.talentsPage.visible = page === 'talents'
    this.header.setText(`${this.hero.type.toUpperCase()} ${page.toUpperCase()}`)
  },

  // Left/Right switch pages, Up/Down pick a skill on the skills page, X returns to the party menu
  handleInput: function (event) {
    if (event.code === 'KeyX' || event.code === 'Escape') {
      Sfx.cancel()
      this.closeStats()
    } else if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      Sfx.cursor()
      let step = event.code === 'ArrowRight' ? 1 : PAGES.length - 1
      let page = PAGES.indexOf(this.page) + step
      this.showPage(PAGES[page % PAGES.length])
    } else if (this.page === 'talents') {
      let step = { ArrowUp: -1, ArrowDown: 1 }[event.code]
      let count = this.talentRows.length
      if (step) {
        Sfx.cursor()
        this.talentCursor = (this.talentCursor + step + count) % count
        this.updateTalents()
      } else if (event.code === 'KeyZ' || event.code === 'Enter') {
        this.learnTalent()
      }
    } else if (
      this.page === 'skills' &&
      this.skills.length > 0 &&
      (event.code === 'ArrowUp' || event.code === 'ArrowDown')
    ) {
      Sfx.cursor()
      let step = event.code === 'ArrowDown' ? 1 : -1
      this.skillCursor =
        (this.skillCursor + step + this.skills.length) % this.skills.length
      this.updateSkillDetails()
    }
  },
  // Logic for closing the stats screen and returning to the party menu, passing the previous index for navigation purposes
  closeStats: function () {
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.scene.stop()

    // Boot PartyScene back
    this.scene.start('PartyScene', {
      mode: 'VIEW',
      previousIndex: this.previousIndex,
    })
  },
})
