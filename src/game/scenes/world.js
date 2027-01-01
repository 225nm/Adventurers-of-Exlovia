import Phaser from 'phaser'
import { heroKey } from '../units/heroes/heroesIndex'
import { Music } from '../audio/music.js'
import { Sfx } from '../audio/sfx.js'
import { Progression } from '../progression.js'
import { Loot } from '../loot.js'
import { Run, AREA_KINDS } from '../run.js'
import { SPIRITS } from '../boons'
import { Legacy } from '../legacy.js'
import { Town } from '../town'
import { generateMap, TILE } from '../mapgen.js'
import { saveSystem } from '../save.js'
import { enemiesIndex } from '../units/enemies/enemiesIndex.js'
import { seededRandom, DECORATION_KINDS } from '../art/world'
import { paintGround } from '../art/ground'
import { PixelSprites } from '../art/pixel'
import { Ui } from '../ui'
import { Fx } from '../fx'
import { HD } from '../hd'
import { Events } from '../events'

// map objects are drawn in order of their feet's y position, the HUD above all of them
const HUD_DEPTH = 10000
// ground shadows lie on the grass under everything standing on it, the air (clouds, sun shafts,
// pollen, fireflies) floats over everything on the map
const SHADOW_DEPTH = 0.5
const AIR_DEPTH = HUD_DEPTH - 10
// milliseconds the leader takes for two steps
const WALK_CYCLE = 520

export var WorldScene = new Phaser.Class({
  Extends: Phaser.Scene,

  initialize: function WorldScene() {
    Phaser.Scene.call(this, { key: 'WorldScene' })
  },

  preload: function () {},

  create: function () {
    // every area has a map of its own (see mapgen.js), and what the party has done there is kept
    this.area = Run.area(this.registry)
    this.done = Run.of(this.registry).done
    // saves from before there were wayside events
    this.done.events = this.done.events || []
    const layout = generateMap(this.area)
    var map = this.make.tilemap({
      data: layout.tiles,
      tileWidth: TILE,
      tileHeight: TILE,
    })
    var tiles = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0, 1)
    var obstacles = map.createLayer(0, tiles, 0, 0)

    // make all tiles in obstacles collidable
    obstacles.setCollisionByExclusion([-1])

    // the map only marks where the trees are: the grass is a meadow painted for each area, and the
    // trees are drawn as taller sprites, so their crowns overlap and the player can walk behind them
    this.floor = this.registry.get('floor') || 1
    this.mood = Fx.mood(this.area.light, this.area.rain)
    Fx.look(this, this.mood.look)
    // the static shadows (trees, bushes, rocks) are stamped into one layer, so where they overlap
    // they don't get darker than a single shadow
    this.groundShadows = this.add
      .renderTexture(0, 0, map.widthInPixels, map.heightInPixels)
      .setOrigin(0, 0)
      .setDepth(SHADOW_DEPTH)
      .setAlpha(0.36)
    // the ground darkens into forest floor under the woods
    const woods = []
    obstacles.forEachTile((tile) => {
      if (tile.index > 0) woods.push([tile.pixelX + 8, tile.pixelY + 8])
    })
    this.add
      .image(
        0,
        0,
        paintGround(
          this,
          map.widthInPixels,
          map.heightInPixels,
          this.area.seed,
          woods,
          // trodden earth where travelers stop
          [layout.stairs, ...layout.shrines, ...layout.events].map(
            ({ x, y }) => [x, y]
          )
        )
      )
      .setOrigin(0, 0)
      .setDepth(-1)
    PixelSprites.map(this)
    this.plantTrees(obstacles)
    this.scatterDecorations(obstacles)

    // Clean up old listeners
    this.input.keyboard.off('keydown-C')
    this.input.keyboard.off('keydown-ESC')

    // the pause menu opens with C or escape
    this.input.keyboard.on('keydown-C', this.openMenu, this)
    this.input.keyboard.on('keydown-ESC', this.openMenu, this)

    // the party leader walks the map, drawn small and facing right, flipped to walk left (see walk)
    let leader = this.registry.get('partyData')[0].type
    this.walker = PixelSprites.walker(this, heroKey(leader))
    // a continued game starts where it was saved
    this.player = this.physics.add.sprite(
      this.done.x || layout.start.x,
      this.done.y || layout.start.y,
      this.walker.stand
    )
    // collide with the feet only, so the head can overlap trees above
    const { width, height } = this.player
    this.player.body.setSize(10, 6).setOffset((width - 10) / 2, height - 7)
    this.walkTime = 0

    // don't go out of the map
    this.physics.world.bounds.width = map.widthInPixels
    this.physics.world.bounds.height = map.heightInPixels
    this.player.setCollideWorldBounds(true)

    // don't walk on trees
    this.physics.add.collider(this.player, obstacles)

    // the camera follows the leader, kept inside the map (see followCamera)
    this.dive = null
    this.followCamera()

    // --------------------------- MAP OBJECTS ----------------------------------------------------------------

    // Chests
    this.chests = this.physics.add.staticGroup()
    layout.chests.forEach(({ x, y }, id) => {
      if (this.done.chests.includes(id)) return
      let chest = this.add.sprite(x, y, 'chest').setDepth(y + 8)
      chest.id = id
      // chest contents get better the deeper the party is
      chest.itemName = Loot.rollChest(this.floor)
      this.chests.add(chest)
    })
    // Chest collider physics
    this.physics.add.overlap(
      this.player,
      this.chests,
      this.onOpenChest,
      null,
      this
    )

    // Stairs
    this.stairs = this.physics.add.staticSprite(
      layout.stairs.x,
      layout.stairs.y,
      'stairs'
    )
    this.physics.add.overlap(
      this.player,
      this.stairs,
      this.onTakeStairs,
      null,
      this
    )

    this.placeBoss()

    this.placeShrines(layout.shrines)
    this.placeEvents(layout.events)

    //--------------------------------------- user input --------------------------------------------
    this.cursors = this.input.keyboard.createCursorKeys()

    //--------------------------------- Enemy overworld logic -----------------------------------------
    this.spawns = this.physics.add.group({
      classType: Phaser.Physics.Arcade.Sprite,
    })
    const random = seededRandom(this.area.seed + 1)
    const elites = Run.elites(this.area)
    layout.foes.forEach(({ x, y }, id) => {
      // each roaming enemy shows the enemy type that leads the battle when touched
      let enemyType = Progression.pickEnemy(this.area.natives, random)
      if (this.done.foes.includes(id)) return
      let sprite = enemiesIndex[enemyType].sprite
      let enemy = this.spawns.create(x, y, sprite.world || sprite.texture)
      enemy.id = id
      enemy.enemyType = enemyType
      enemy.setScale(sprite.worldScale || 1)
      enemy.flipX = !!sprite.flipX
      // touched at the body near the ground, not at the wings or weapons around it
      enemy.body
        .setSize(enemy.width * 0.7, enemy.height * 0.6)
        .setOffset(enemy.width * 0.15, enemy.height * 0.4)

      // elites are marked by a star over their head and a red glow (see createAtmosphere)
      if (elites.includes(id)) {
        enemy.elite = true
        enemy.mark = this.add.image(x, y, 'icon-burst').setTint(0xff7058)
      }
      enemy.setCollideWorldBounds(true)
      enemy.setBounce(1)
      enemy.setVelocity(
        Phaser.Math.RND.between(-20, 20),
        Phaser.Math.RND.between(-20, 20)
      )
    })
    // more colliders for enemies
    this.physics.add.collider(this.spawns, obstacles)
    this.physics.add.collider(this.spawns, this.spawns)
    this.physics.add.collider(this.spawns, this.chests)
    this.physics.add.collider(this.spawns, this.stairs)
    if (this.boss) this.physics.add.collider(this.spawns, this.boss.zone)
    // add collider
    this.physics.add.overlap(
      this.player,
      this.spawns,
      this.onMeetEnemy,
      false,
      this
    )
    // keys let go of in a menu would otherwise keep the leader walking
    this.sys.events.off('resume', this.onResume, this)
    this.sys.events.on('resume', this.onResume, this)
    // we listen for 'wake' event
    // remove the listener from before a restart (stairs), or wake would run once per area visited
    // the leader never freezes in the middle of a step behind a menu
    this.sys.events.off('pause', this.rest, this)
    this.sys.events.on('pause', this.rest, this)
    this.sys.events.off('wake', this.wake, this)
    this.sys.events.on('wake', this.wake, this)

    this.transitioning = false
    this.invulnerable = false
    this.graceBlink = null
    this.graceTimer = null
    this.descending = false
    Music.play('overworld')

    this.fighting = null
    this.createAtmosphere()
    this.createAreaHud()
    // foes may be near where a continued game starts
    if (this.done.x) this.startGracePeriod()
  },

  openMenu: function () {
    if (
      [
        'WorldMenuScene',
        'ItemScene',
        'PartyScene',
        'BoonScene',
        'EventScene',
      ].some((key) => this.scene.isActive(key)) ||
      this.transitioning ||
      this.descending
    ) {
      return
    }
    Sfx.confirm()
    this.rememberPlace()
    this.scene.pause()
    this.scene.launch('WorldMenuScene')
  },
  // Where a game saved from now on continues
  rememberPlace: function () {
    this.done.x = Math.round(this.player.x)
    this.done.y = Math.round(this.player.y)
  },
  onResume: function () {
    this.resetKeys()
    this.refreshShrines()
    this.refreshEvents()
  },
  resetKeys: function () {
    Object.values(this.cursors).forEach((key) => key.reset())
  },

  // Stands a static image with its foot at y, and only that foot, w wide and h high, in the way
  standOn: function (image, y, w, h) {
    image.y = y - image.height / 2
    image.refreshBody()
    image.body
      .setSize(w, h, false)
      .setOffset((image.width - w) / 2, image.height - h - 1)
  },

  // Standing stones that offer a boon, once each
  placeShrines: function (places) {
    this.shrines = places.map(({ x, y }, id) => {
      const shrine = this.physics.add
        .staticImage(x, y, 'shrine')
        .setDepth(y + 6)
      shrine.id = id
      // only the foot is in the way
      this.standOn(shrine, y + 8, 16, 9)
      this.physics.add.collider(this.player, shrine, () =>
        this.openShrine(shrine)
      )
      this.stampShadow(x + 3, y + 7, 22)
      return shrine
    })
  },
  openShrine: function (shrine) {
    const busy = this.transitioning || this.descending || shrine.asked
    if (busy || this.done.shrines.includes(shrine.id)) return
    // not again until the leader has stepped away
    shrine.asked = true
    this.player.body.setVelocity(0)
    this.walk(0)
    this.rememberPlace()
    Sfx.itemGet()
    this.scene.pause()
    this.scene.launch('BoonScene', {
      shrine: shrine.id,
      returnTo: 'WorldScene',
    })
  },
  // Used shrines go dark
  refreshShrines: function () {
    this.shrines.forEach((shrine) => {
      if (!this.done.shrines.includes(shrine.id)) return
      shrine.setTint(0x8088a0)
      Fx.removeLight(this, shrine.light)
      shrine.light = null
    })
  },

  // Lanterns where something waits by the road (events.js), once each
  placeEvents: function (places) {
    this.lanterns = places.map(({ x, y }, id) => {
      const lantern = this.physics.add
        .staticImage(x, y, 'wayside')
        .setDepth(y + 6)
      lantern.id = id
      lantern.event = Events.at(Run.of(this.registry), this.area, id)
      // only the post and the bundle at its foot are in the way
      this.standOn(lantern, y + 8, 12, 6)
      this.physics.add.collider(this.player, lantern, () =>
        this.openEvent(lantern)
      )
      this.stampShadow(x + 2, y + 7, 18)
      return lantern
    })
  },
  openEvent: function (lantern) {
    const busy = this.transitioning || this.descending || lantern.asked
    if (busy || this.done.events.includes(lantern.id) || !lantern.event) return
    // not again until the leader has stepped away
    lantern.asked = true
    this.player.body.setVelocity(0)
    this.walk(0)
    this.rememberPlace()
    Sfx.confirm()
    this.scene.pause()
    this.scene.launch('EventScene', {
      id: lantern.id,
      key: lantern.event.key,
      returnTo: 'WorldScene',
    })
  },
  // Lanterns of events already met go out
  refreshEvents: function () {
    this.lanterns.forEach((lantern) => {
      if (!this.done.events.includes(lantern.id)) return
      lantern.setTint(0x8a8090)
      Fx.removeLight(this, lantern.light)
      lantern.light = null
    })
  },

  // In a lair a boss stands at the stairs, which stay closed until it is beaten
  placeBoss: function () {
    this.boss = null
    const type = Run.bossHere(this.registry)
    if (!type) return
    const { x, y } = this.stairs
    // it stands right behind the stairs
    this.boss = this.add.image(x, y, enemiesIndex[type].sprite.world)
    this.boss.y = y - 4 - this.boss.displayHeight / 2
    this.boss.setDepth(y - 4)
    this.boss.enemyType = type
    // and meets the party wherever they come from
    this.boss.zone = this.add.zone(x, y - 8, 64, 48)
    this.physics.add.existing(this.boss.zone, true)
    this.physics.add.overlap(this.player, this.boss.zone, () => {
      if (this.transitioning || this.invulnerable || this.descending) return
      this.startEncounter(type)
    })
  },
  // Back from beating the boss: it is gone and the way down is open
  removeBoss: function () {
    if (!this.boss || !this.done.boss) return
    this.boss.zone.destroy()
    this.removeFoe(this.boss)
    this.boss = null
    const message = this.add
      .colorText(
        this.stairs.x,
        this.stairs.y - 20,
        'The way is open!',
        '#ffe27a'
      )
      .setDepth(HUD_DEPTH)
    this.tweens.add({
      targets: message,
      y: message.y - 14,
      alpha: 0,
      delay: 1600,
      duration: 800,
      onComplete: () => message.destroy(),
    })
  },

  // Takes a beaten enemy off the map, with its light and shadow
  removeFoe: function (foe) {
    Fx.removeLight(this, foe.glow)
    Fx.removeLight(this, foe.eliteLight)
    if (foe.mark) foe.mark.destroy()
    this.movingShadows = this.movingShadows.filter(({ target, shadow }) => {
      if (target === foe) shadow.destroy()
      return target !== foe
    })
    foe.destroy()
  },

  // Shadows under everything that moves, the lights (the party's lantern on dark floors, the stairs'
  // glow, glinting chests), and the air: drifting cloud shadows, sun shafts, pollen or fireflies
  createAtmosphere: function () {
    const mood = this.mood
    // 0 on bright floors, close to 1 on the darkest
    const dark = 1 - (mood.look.ambient ?? 1)

    this.movingShadows = []
    const addShadow = (target, width, lift = 0) => {
      const shadow = Fx.shadow(this, target.x, target.y, width).setDepth(
        SHADOW_DEPTH + 0.1
      )
      this.movingShadows.push({ target, shadow, lift })
      return shadow
    }
    addShadow(this.player, 18)
    this.spawns.getChildren().forEach((enemy) => {
      const hover = enemiesIndex[enemy.enemyType].sprite.hover
      addShadow(enemy, Math.max(10, enemy.displayWidth * 0.8), hover ? 5 : 0)
    })
    this.chests.getChildren().forEach((chest) => {
      chest.shadow = Fx.shadow(this, chest.x + 1, chest.y + 7, 18).setDepth(
        SHADOW_DEPTH + 0.1
      )
    })
    Fx.shadow(this, this.stairs.x, this.stairs.y + 6, 20).setDepth(
      SHADOW_DEPTH + 0.1
    )

    if (this.boss) {
      addShadow(this.boss, 44)
      this.boss.glow = Fx.creatureGlow(
        this,
        this.boss,
        enemiesIndex[this.boss.enemyType].sprite.texture
      )
    }

    if (mood.lantern) {
      this.lantern = Fx.addLight(this, {
        follow: this.player,
        offsetY: -6,
        radius: 92,
        intensity: mood.lantern,
        color: [1, 0.78, 0.5],
        flicker: true,
        priority: 2,
      })
    }
    // the stairs shimmer blue so they can be found in the dark
    const stairsLight = Fx.addLight(this, {
      x: this.stairs.x,
      y: this.stairs.y,
      radius: 46,
      intensity: 0.25 + dark * 0.9,
      color: [0.45, 0.7, 1],
      priority: 1,
    })
    if (stairsLight) {
      this.tweens.add({
        targets: stairsLight,
        radius: 36,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }
    if (dark > 0.2) {
      this.chests.getChildren().forEach((chest) => {
        chest.light = Fx.addLight(this, {
          x: chest.x,
          y: chest.y,
          radius: 22,
          intensity: 0.7 * dark,
          color: [1, 0.85, 0.4],
        })
      })
    }

    this.shrines.forEach((shrine) => {
      const { spirit } = Run.area(this.registry)
      shrine.light = Fx.addLight(this, {
        x: shrine.x,
        y: shrine.y - 2,
        radius: 40,
        intensity: 0.3 + dark * 0.8,
        // in the color of the spirit they belong to
        color: spirit ? SPIRITS[spirit].color : [0.4, 0.85, 1],
        priority: 1,
      })
    })
    this.refreshShrines()
    this.lanterns.forEach((lantern) => {
      lantern.light = Fx.addLight(this, {
        x: lantern.x + 4,
        y: lantern.y - 4,
        radius: 34,
        intensity: 0.35 + dark * 0.8,
        color: [1, 0.78, 0.4],
        flicker: true,
        priority: 1,
      })
    })
    this.refreshEvents()
    this.spawns
      .getChildren()
      .filter((enemy) => enemy.elite)
      .forEach((enemy) => {
        enemy.eliteLight = Fx.addLight(this, {
          x: enemy.x,
          y: enemy.y,
          radius: 30,
          intensity: 0.4 + dark * 0.6,
          color: [1, 0.3, 0.2],
          priority: 1,
        })
      })

    // wisps and the like glow in the dark
    this.spawns.getChildren().forEach((enemy) => {
      enemy.glow = Fx.creatureGlow(
        this,
        enemy,
        enemiesIndex[enemy.enemyType].sprite.texture
      )
    })

    Fx.cloudShadows(this, mood.clouds, AIR_DEPTH)
    Fx.sunRays(this, mood.rays, mood.rayColor, AIR_DEPTH + 1)
    if (mood.motes === 'pollen') Fx.pollen(this, AIR_DEPTH + 2)
    if (mood.motes === 'fireflies') {
      Fx.fireflies(this, mood.fireflies, AIR_DEPTH + 2, mood.fireflyColor)
    }
    if (mood.rain) Fx.rain(this, AIR_DEPTH + 3, null, () => Sfx.thunder())

    // little puffs of dust kicked up by the leader's feet while walking
    if (Fx.enabled(this)) {
      this.dust = this.add.particles(0, 0, 'fx-mote', {
        lifespan: 380,
        speedX: { min: -10, max: 10 },
        speedY: { min: -10, max: -2 },
        scale: { start: 1.2, end: 0.4 },
        alpha: { start: 0.55, end: 0 },
        tint: [0xd8c8a0, 0xc0b088],
        emitting: false,
      })
      this.dustTimer = 0
    }
    // chests catch the light now and then
    this.time.addEvent({
      delay: 1300,
      loop: true,
      callback: () => {
        const chests = this.chests.getChildren()
        if (!chests.length) return
        const chest = Phaser.Utils.Array.GetRandom(chests)
        const glint = this.add
          .image(
            chest.x + Phaser.Math.Between(-5, 5),
            chest.y - Phaser.Math.Between(0, 5),
            'ui-sparkle'
          )
          .setScale(0.2)
          .setDepth(chest.depth + 1)
        this.tweens.add({
          targets: glint,
          scale: 0.9,
          duration: 220,
          yoyo: true,
          onComplete: () => glint.destroy(),
        })
      },
    })
  },

  // Puffs dust at the leader's feet every few steps while walking
  kickDust: function (delta) {
    if (!this.dust) return
    this.dustTimer -= delta
    if (this.dustTimer > 0) return
    this.dustTimer = 170
    this.dust.setDepth(this.player.depth - 0.5)
    this.dust.explode(
      2,
      this.player.x,
      this.player.y + this.player.displayHeight / 2
    )
  },

  // The area's name in the corner, and a banner announcing it when the party arrives
  createAreaHud: function () {
    const { name, kind, boss } = this.area
    const pin = (thing) => thing.setScrollFactor(0).setDepth(HUD_DEPTH)
    const label = pin(this.add.pixelText(10, 11, name).setOrigin(0, 0.5))
    const hud = [
      pin(Ui.window(this, 2, 2, Math.ceil(label.width) + 17, 18)),
      label.setDepth(HUD_DEPTH + 1),
    ]

    // what there is to know about the place, under its name
    const trial = Run.of(this.registry).trial
    const lines = [
      [
        `Area ${this.floor}: ${AREA_KINDS[kind].label}` +
          (trial ? `   Trial ${trial}` : ''),
        '#ffe27a',
      ],
    ]
    const message = this.registry.get('floorMessage')
    if (message) lines.push([message, '#ffffff'])
    this.registry.set('floorMessage', null)
    if (this.boss) {
      const foe = enemiesIndex[boss].stats.name
      lines.push([`The ${foe} guards the stairs`, '#ff8a6a'])
    }
    const parts = [
      pin(this.add.pixelText(HD.VIEW_W / 2, 100, name.toUpperCase(), 16)),
      ...lines.map(([text, color], i) =>
        pin(this.add.colorText(HD.VIEW_W / 2, 125 + i * 16, text, color))
      ),
    ]
    this.tweens.add({
      targets: parts,
      alpha: 0,
      delay: 1800,
      duration: 600,
      onComplete: () => parts.forEach((part) => part.destroy()),
    })
    // the HUD gets a camera of its own, so the map's lighting and effects leave it alone
    this.hudCam = Fx.uiCamera(this, hud.concat(parts))
  },

  // Fades the HUD along with the map during transitions, it has a camera of its own
  fadeHud: function (fadeIn, duration) {
    if (!this.hudCam) return
    if (fadeIn) {
      this.hudCam.resetFX()
      this.hudCam.fadeIn(duration)
    } else {
      this.hudCam.fadeOut(duration, 0, 0, 0)
    }
  },

  // ------------------------------     END OF CREATE ---------------------------------------------------------------

  wake: function () {
    this.resetKeys()

    this.input.keyboard.clearCaptures()

    // undo the battle transition and fade back in
    this.transitioning = false
    const cam = this.cameras.main
    // the battle starts when the fade ends, which can be a frame before the swirl tween ends,
    // and a paused tween would resume on wake and zoom/rotate the camera again
    this.tweens.killTweensOf(cam)
    cam.resetFX()
    if (this.dive) this.tweens.killTweensOf(this.dive)
    this.dive = null
    this.followCamera()
    cam.fadeIn(400)
    if (this.warp) {
      this.tweens.killTweensOf(this.warp)
      cam.postFX.remove(this.warp)
      this.warp = null
    }
    this.fadeHud(true, 400)
    Music.play('overworld')
    this.removeBoss()
    if (this.fighting) this.removeFoe(this.fighting)
    this.fighting = null

    this.startGracePeriod()
    // a beaten elite leaves a boon to choose
    const spoils = this.registry.get('eliteSpoils')
    if (spoils !== null && spoils !== undefined) {
      this.registry.set('eliteSpoils', null)
      this.time.delayedCall(450, () => {
        this.rememberPlace()
        this.scene.pause()
        this.scene.launch('BoonScene', {
          shrine: 100 + spoils,
          elite: true,
          returnTo: 'WorldScene',
        })
      })
    }
  },
  // After a battle the player can't be attacked for a moment and blinks to show it
  startGracePeriod: function () {
    const duration = 1400
    this.invulnerable = true
    // restart cleanly if a grace period is already running
    if (this.graceBlink) this.graceBlink.stop()
    if (this.graceTimer) this.graceTimer.remove()
    this.graceBlink = this.tweens.add({
      targets: this.player,
      alpha: 0.3,
      duration: 125,
      yoyo: true,
      repeat: -1,
    })
    this.graceTimer = this.time.delayedCall(duration, () => {
      this.invulnerable = false
      this.graceBlink.stop()
      this.graceBlink = null
      this.graceTimer = null
      this.player.alpha = 1
    })
  },
  // When an enemy object is touched by the player
  onMeetEnemy: function (player, zone) {
    // ignore enemies touched while the transition plays or during the grace period after a battle
    if (this.transitioning || this.invulnerable || this.descending) return
    // beaten foes don't come back
    this.fighting = zone
    this.done.foes.push(zone.id)
    this.startEncounter(zone.enemyType, zone.elite ? zone.id : null)
  },
  // The transition into a battle led by this type of enemy. elite is the number of an elite foe
  startEncounter: function (enemyType, elite = null) {
    this.transitioning = true
    this.registry.set('encounter', enemyType)
    this.registry.set('elite', elite)
    this.rememberPlace()

    // SNES-style battle transition: flash, then the screen swirls and zooms into darkness
    Music.stop()
    Sfx.encounter()
    this.player.body.setVelocity(0)
    this.walk(0)

    const cam = this.cameras.main
    Fx.flash(this, 0xffffff, 0.9, 180)
    // the camera dives toward the leader while the picture bulges and warps away
    this.dive = { t: 0 }
    this.tweens.add({
      targets: this.dive,
      t: 1,
      duration: 700,
      ease: 'Cubic.easeIn',
    })
    this.warp = cam.postFX.addBarrel(1)
    this.tweens.add({
      targets: this.warp,
      amount: 2.4,
      duration: 700,
      ease: 'Quad.easeIn',
    })
    cam.fadeOut(700, 0, 0, 0)
    this.fadeHud(false, 500)
    // start battle once the screen is black
    cam.once('camerafadeoutcomplete', () => {
      this.scene.switch('BattleScene')
    })
  },

  // Logic when player collides with chest object, add item to inventory and show message
  onOpenChest: function (player, chest) {
    if (this.game.inventory) {
      this.game.inventory.addItem(chest.itemName, 1)
    }
    Sfx.itemGet()
    // AI generated message animation
    let msg = this.add.pixelText(
      chest.x,
      chest.y - 8,
      `Found one ${chest.itemName}!`
    )
    msg.setOrigin(0.5).setDepth(HUD_DEPTH)
    this.tweens.add({
      targets: msg,
      y: chest.y - 40, // Move 24 pixels upwards
      alpha: 0, // Fade out to completely transparent
      duration: 1500, // Animation takes 1.5 seconds
      ease: 'Linear',
      onComplete: function () {
        msg.destroy()
      },
    })
    // a burst of golden light as the chest opens
    Fx.pulseLight(this, chest.x, chest.y, [1, 0.85, 0.4], 50, 600)
    this.done.chests.push(chest.id)
    Legacy.count('chests')
    this.rememberPlace()
    saveSystem.saveGame(this.registry)
    Fx.removeLight(this, chest.light)
    if (chest.shadow) chest.shadow.destroy()
    chest.destroy()
  },

  // Taking the stairs: the party rests at a camp, where they pick where to go next. The game autosaves
  onTakeStairs: function () {
    if (this.descending || this.transitioning || this.boss) return
    this.descending = true
    // renown for the area just cleared, kept by the town
    const renown = Town.earn(
      this.registry,
      Town.areaRenown(this.registry.get('floor'))
    )
    const message = Run.leaveArea(this.registry)
    this.registry.set('floorMessage', `${message}   +${renown} renown`)
    const deepest = this.registry.get('floor')
    const earned = Legacy.record((legacy) => {
      legacy.deepest = Math.max(legacy.deepest, deepest)
      legacy.stats.areas = (legacy.stats.areas || 0) + 1
    })
    this.registry.set(
      'earned',
      (this.registry.get('earned') || []).concat(earned)
    )
    saveSystem.saveGame(this.registry)

    Sfx.descend()
    this.player.body.setVelocity(0)
    this.cameras.main.fadeOut(500, 0, 0, 0)
    this.fadeHud(false, 500)
    this.cameras.main.once('camerafadeoutcomplete', () =>
      this.scene.start('CampScene')
    )
  },
  // Keeps the leader in the middle of the screen without showing past the map's edges. During the
  // battle transition the camera zooms in on them
  followCamera: function () {
    const cam = this.cameras.main
    const zoom = HD.ZOOM * (1 + 2.5 * (this.dive ? this.dive.t : 0))
    cam.setZoom(zoom)
    const viewW = cam.width / zoom
    const viewH = cam.height / zoom
    const { width, height } = this.physics.world.bounds
    cam.setScroll(
      Phaser.Math.Clamp(
        this.player.x - viewW / 2,
        0,
        Math.max(0, width - viewW)
      ),
      Phaser.Math.Clamp(
        this.player.y - 4 - viewH / 2,
        0,
        Math.max(0, height - viewH)
      )
    )
  },
  update: function (time, delta) {
    this.followCamera()
    // nearer things (further down the map) are drawn in front
    this.player.setDepth(this.player.y + this.player.displayHeight / 2 + 2)
    // shadows stay under the feet of whatever moves, flyers' shadows a little further down
    this.movingShadows.forEach(({ target, shadow, lift }) => {
      shadow.setPosition(
        Math.round(target.x + 1),
        Math.round(target.y + target.displayHeight / 2 - 1 + lift)
      )
      shadow.setVisible(target.visible).setAlpha(0.35 * target.alpha)
    })
    this.spawns.getChildren().forEach((enemy) => {
      enemy.setDepth(enemy.y + enemy.displayHeight / 2)
      // an elite's star floats over its head, its glow follows it
      if (enemy.mark) {
        enemy.mark
          .setPosition(
            Math.round(enemy.x),
            Math.round(
              enemy.y - enemy.displayHeight / 2 - 5 + Math.sin(time / 300)
            )
          )
          .setDepth(enemy.depth + 1)
      }
      if (enemy.eliteLight) {
        enemy.eliteLight.x = enemy.x
        enemy.eliteLight.y = enemy.y
      }
    })
    this.player.body.setVelocity(0)
    // player can't move during the battle transition or while going down the stairs
    if (this.transitioning || this.descending) return

    // Horizontal movement
    if (this.cursors.left.isDown) {
      this.player.body.setVelocityX(-80)
    } else if (this.cursors.right.isDown) {
      this.player.body.setVelocityX(80)
    }
    // Vertical movement
    if (this.cursors.up.isDown) {
      this.player.body.setVelocityY(-80)
    } else if (this.cursors.down.isDown) {
      this.player.body.setVelocityY(80)
    }
    this.shrines.forEach((shrine) => {
      const { x, y } = this.player
      const away = Phaser.Math.Distance.Between(x, y, shrine.x, shrine.y)
      if (away > 26) shrine.asked = false
    })
    this.lanterns.forEach((lantern) => {
      const { x, y } = this.player
      const away = Phaser.Math.Distance.Between(x, y, lantern.x, lantern.y)
      if (away > 26) lantern.asked = false
    })
    const velocity = this.player.body.velocity
    if (velocity.x || velocity.y) this.kickDust(delta)

    // face the way they walk, and step while moving
    if (this.cursors.left.isDown) this.player.flipX = true
    else if (this.cursors.right.isDown) this.player.flipX = false
    this.walk(velocity.x || velocity.y ? delta : 0)
  },
  // Hides the tree tiles (they still block the way) and stands a tree sprite on each one, nudged and
  // mirrored at random and in one of its painted sizes, so a wood doesn't look like a grid. The
  // trees are bigger than a tile, so the crowns of a wood close into one canopy
  plantTrees: function (layer) {
    const kinds = {
      2: 'tree-pine',
      4: 'tree-round',
      5: 'tree-dark',
      6: 'tree-round',
    }
    const random = seededRandom(this.area.seed + 2)
    layer.setVisible(false)
    layer.forEachTile((tile) => {
      const key = kinds[tile.index]
      if (!key) return
      const x = tile.pixelX + 8 + Math.round((random() - 0.5) * 4)
      const y = tile.pixelY + 15 + Math.round(random() * 2)
      const tree = Fx.sway(
        this,
        this.add
          .image(x, y, PixelSprites.variant(key, random()))
          .setOrigin(0.5, 1)
          .setDepth(y)
          .setFlipX(random() < 0.5)
      )
      // the sun is to the upper left, so shadows fall to the lower right
      this.stampShadow(x + 4, y, tree.width * 1.15)
    })
  },

  // Adds a soft ground shadow to the static shadow layer
  stampShadow: function (x, y, width) {
    this.groundShadows.stamp('fx-shadow', null, x, y, {
      scaleX: width / 32,
      scaleY: (width * 0.34) / 12,
    })
  },

  // Bushes, rocks, flowers and tufts on open grass, away from the trees. They are only scenery,
  // nothing collides with them
  scatterDecorations: function (obstacles) {
    const random = seededRandom(this.area.seed + 3)
    const total = DECORATION_KINDS.reduce((sum, [, weight]) => sum + weight, 0)
    const { widthInPixels, heightInPixels } = obstacles.tilemap
    for (let i = 0; i < 70; i++) {
      const x = 8 + Math.floor(random() * (widthInPixels - 16))
      const y = 8 + Math.floor(random() * (heightInPixels - 16))
      if (
        obstacles.getTileAtWorldXY(x, y) ||
        obstacles.getTileAtWorldXY(x, y + 8)
      ) {
        continue
      }
      let roll = random() * total
      const [key] = DECORATION_KINDS.find(([, weight]) => (roll -= weight) < 0)
      const deco = this.add
        .image(x, y, PixelSprites.variant(key, random()))
        .setOrigin(0.5, 1)
        .setDepth(y)
        .setFlipX(random() < 0.5)
      // plants move in the wind, rocks and mushrooms stay still
      if (['deco-tuft', 'deco-flowers', 'deco-bush'].includes(key)) {
        Fx.sway(this, deco)
      }
      // flat things (tufts, flowers) don't cast a visible shadow
      if (!['deco-tuft', 'deco-flowers'].includes(key))
        this.stampShadow(x + 1, y - 1, deco.width * 1.1)
    }
  },

  rest: function () {
    this.walk(0)
  },
  // The leader's walk: plays the frames of their walk cycle. delta is the time since the last frame
  // while walking, 0 to come to a stand
  walk: function (delta) {
    const { stand, steps } = this.walker
    this.walkTime = delta ? this.walkTime + delta : 0
    const step = Math.floor((this.walkTime / WALK_CYCLE) * steps.length)
    const key = delta ? steps[step % steps.length] : stand
    if (this.player.texture.key !== key) this.player.setTexture(key)
  },
})
