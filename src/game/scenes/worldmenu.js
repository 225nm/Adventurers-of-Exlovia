import Phaser from 'phaser'
import { saveSystem } from '../save'
import { Sfx } from '../audio/sfx'
import { Ui } from '../ui'
import { HD } from '../hd'
import { Talents } from '../talents'
// World menu class
export let WorldMenuScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function WorldMenuScene() {
    Phaser.Scene.call(this, { key: 'WorldMenuScene' })
  },
  // Create method to set up the world menu, including menu options, input handling, and state management
  create: function () {
    // State handling in order to handle submenus/confirmation menus
    this.menuState = 'main'

    // Menu box
    this.graphics = Ui.window(this, 50, 20, 100, 180)

    Ui.window(this, 50, 203, 100, 22)
    this.add
      .pixelText(100, 214, `${this.registry.get('gold') || 0} GOLD`)
      .setFont('pressstarty')
    // talent points waiting to be spent
    if (this.registry.get('partyData').some((h) => Talents.left(h) > 0)) {
      this.add.image(134, 38, 'icon-burst').setScale(1.3)
    }

    // Menu options
    this.menuItems = []
    const entries = [
      ['PARTY', 'PartyMenu'],
      ['ITEMS', 'ItemMenu'],
      ['BOONS', 'Boons'],
      ['BESTIARY', 'Bestiary'],
      ['SAVE', 'SaveGame'],
      ['OPTIONS', 'Options'],
      ['QUIT', 'TitleScene'],
    ]
    entries.forEach(([text, action], i) =>
      this.setupMenuItem(100, 38 + i * 21, text, action)
    )

    this.menuIndex = 0
    this.updateMenuVisuals()

    // Delay input handler to prevent input crashes
    this.time.delayedCall(100, () => {
      this.setupInput()
    })
    this.sys.events.on('wake', this.setupInput, this)

    // hand cursor beside the highlighted entry
    this.pointer = Ui.pointer(this)
  },
  // Keeps the hand cursor beside the highlighted entry
  update: function () {
    let item = this.menuItems[this.menuIndex]
    let show = !!item && this.menuState === 'main'
    this.pointer.setVisible(show)
    if (show) this.pointer.pointAt(item.x - item.width * item.originX, item.y)
  },
  // Clean up input listeners when the scene is stopped to prevent bugs
  setupInput: function () {
    this.input.keyboard.off('keydown', this.handleInput, this)
    this.input.keyboard.on('keydown', this.handleInput, this)
    this.updateMenuVisuals()
  },

  // Helper method to create menu items with text and associated actions
  setupMenuItem: function (x, y, text, action) {
    let item = this.add.pixelText(x, y, text)
    item.action = action
    this.menuItems.push(item)
  },
  // Updates the visual state of menu items to indicate which one is currently selected
  updateMenuVisuals: function () {
    this.menuItems.forEach((item, i) => {
      if (i === this.menuIndex) {
        item.setFont('pressstarty')
      } else {
        item.setFont('pressstart')
      }
    })
  },
  // Logic for handling menu navigation and selection based on keyboard input
  handleInput: function (event) {
    if (this.menuState === 'confirm') {
      this.handleConfirmInput(event)
      return
    }

    if (event.code === 'ArrowDown') {
      Sfx.cursor()
      this.menuIndex = (this.menuIndex + 1) % this.menuItems.length
      this.updateMenuVisuals()
    } else if (event.code === 'ArrowUp') {
      Sfx.cursor()
      this.menuIndex =
        (this.menuIndex - 1 + this.menuItems.length) % this.menuItems.length
      this.updateMenuVisuals()
    } else if (event.code === 'KeyZ' || event.code === 'Enter') {
      this.confirmSelection()
    } else if (event.code === 'Escape' || event.code === 'KeyX') {
      Sfx.cancel()
      this.input.keyboard.off('keydown', this.handleInput, this)
      this.scene.resume('WorldScene')
      this.scene.stop()
    }
  },
  // Logic for confirming a menu selection, either navigating to a submenu, saving the game, or showing a quit confirmation
  confirmSelection: function () {
    let selection = this.menuItems[this.menuIndex].action
    this.scene.stop('ItemScene')
    this.scene.stop('PartyScene')
    // saving plays its own chime
    if (selection !== 'SaveGame') {
      Sfx.confirm()
    }

    if (selection === 'PartyMenu') {
      this.scene.stop('ItemScene')
      this.input.keyboard.off('keydown', this.handleInput, this)
      this.scene.stop('WorldMenuScene')
      // pass the mode explicitly, Phaser reuses the last start data (e.g. EQUIP) when none is given
      this.scene.start('PartyScene', { mode: 'VIEW' })
    } else if (selection === 'TitleScene') {
      this.showQuitConfirm()
    } else if (selection === 'SaveGame') {
      saveSystem.saveGame(this.registry)
      Sfx.save()

      let saveText = this.add.pixelText(100, 188, 'GAME SAVED!')
      this.time.delayedCall(1500, () => saveText.destroy())
    } else if (selection === 'Options') {
      // the world menu pauses while the options menu is open and resumes when it closes
      this.scene.pause()
      this.scene.launch('OptionsScene', { returnTo: 'WorldMenuScene' })
    } else if (selection === 'Boons') {
      this.scene.pause()
      this.scene.launch('BoonScene', { returnTo: 'WorldMenuScene' })
    } else if (selection === 'Bestiary') {
      this.scene.pause()
      this.scene.launch('BestiaryScene', { returnTo: 'WorldMenuScene' })
    } else if (selection === 'ItemMenu') {
      this.scene.stop('PartyScene')
      this.input.keyboard.off('keydown', this.handleInput, this)
      this.scene.stop('WorldMenuScene')
      this.scene.start('ItemScene')
    }
  },
  // Logic for showing a quit confirmation menu when the player selects the quit option
  showQuitConfirm: function () {
    this.menuState = 'confirm'

    this.confirmBox = this.add.container(0, 0)
    let overlay = this.add.graphics()
    overlay.fillStyle(0x000000, 0.7)
    overlay.fillRect(-HD.OFFSET_X, 0, HD.VIEW_W, 240)

    let box = Ui.window(this, 80, 70, 160, 50)

    let msg = this.add.pixelText(160, 95, 'QUIT TO TITLE?\n\n(Z) YES  (X) NO')

    this.confirmBox.add([overlay, box, msg])
  },
  // Logic for handling input in the quit confirmation menu, either confirming the quit action or returning to the main menu
  handleConfirmInput: function (event) {
    if (event.code === 'KeyZ' || event.code === 'Enter') {
      Sfx.confirm()
      // the run goes on from here, so quitting can't undo anything
      saveSystem.saveGame(this.registry)
      this.scene.stop('WorldScene')
      this.scene.start('TitleScene')
    } else if (event.code === 'KeyX' || event.code === 'Escape') {
      Sfx.cancel()
      this.confirmBox.destroy()
      this.menuState = 'main'
    }
  },
  // Logic for showing feedback messages in the world menu, such as confirming a save action or invalid input
  showFeedback: function (text) {
    let feed = this.add.pixelText(100, 175, text)
    feed.setFont('pressstarty')
    this.time.delayedCall(1500, () => feed.destroy())
  },
})
