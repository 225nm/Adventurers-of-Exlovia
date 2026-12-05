# Documentation

What is in Adventurers of Exlovia and how it works. The history at the end lists what was added and when. For how to install and run the game, see [README.md](README.md).

## Contents

- [Combat](#combat)
- [Heroes and skills](#heroes-and-skills)
- [Talents](#talents)
- [Items and equipment](#items-and-equipment)
- [Enemies and bosses](#enemies-and-bosses)
- [The dungeon](#the-dungeon)
- [Gold and the camp](#gold-and-the-camp)
- [Menus, saving and sound](#menus-saving-and-sound)
- [Where things are in the code](#where-things-are-in-the-code)
- [History](#history)

## Combat

Each round, everyone acts in order of speed. The strip at the left edge of the screen shows who is next. On their turn a hero can:

- **Attack** one enemy with their weapon.
- Use a **skill**, which usually costs MP.
- Use an **item**.
- **Defend**, which halves the damage they take until their next turn and restores some MP.

Before you confirm a skill or a target, a yellow number shows how much damage it will do.

### Weaknesses, guard and stagger

Every attack has a kind: blade, arrow, fire, ice, lightning, light or dark. Under each enemy is a number, its **guard**, followed by its weaknesses. A weakness shows as "?" until you have tried that kind on that type of enemy, and after that the game remembers it.

Hitting a weakness does 50% more damage and lowers the guard by 1. Some skills lower it by more, or without hitting a weakness. At 0 the enemy **staggers**: it loses its turn and takes 50% more damage. Attacks an enemy resists do half damage.

### Critical hits

Every attack has a 5% chance to do 50% more damage. Some skills and equipment raise the chance.

### Charged attacks

Some enemies prepare their strongest attack a turn ahead, and a message warns you. Defend, or stun or stagger the enemy to cancel it.

### Burst

The thin gold gauge under each hero's name fills when they land hits, find weaknesses, use support skills and take damage. It carries over between battles. When it is full, a star appears beside Skills, and the hero's signature move is first in the skill list. It costs no MP and empties the gauge.

### Statuses

Statuses last for a number of the affected unit's own turns. Bosses act twice a round, so theirs last twice as many turns.

| Status  | Turns | Effect                                                                     |
| ------- | ----- | -------------------------------------------------------------------------- |
| Poison  | 3     | Loses 8% of max HP each turn                                               |
| Burn    | 2     | Loses 10% of max HP each turn                                              |
| Chill   | 3     | Half speed                                                                 |
| Stun    | 1     | Loses its turn                                                             |
| Weaken  | 3     | Does 30% less damage                                                       |
| Expose  | 3     | Takes 30% more damage                                                      |
| Power   | 3     | Does 30% more damage                                                       |
| Protect | 3     | Takes 35% less damage                                                      |
| Haste   | 3     | Acts sooner                                                                |
| Regen   | 3     | Regains 10% of max HP each turn                                            |
| Provoke | 2     | Enemies' single-target attacks go for this hero, who takes 20% less damage |

Poison, burn and regen have a quarter of their effect on bosses.

## Heroes and skills

You pick two of the three heroes at the start, and the third joins on floor 3. Skills are learned at the level shown. The signature move, in bold, needs a full Burst gauge.

### Warrior

Strong and tough, with a sword (blade attacks).

| Skill            | Level | MP  | Target      | What it does                      |
| ---------------- | ----- | --- | ----------- | --------------------------------- |
| Heavy Strike     | 1     | 4   | One foe     | A crushing blow on one foe        |
| Provoke          | 2     | 4   | Self        | Draw every attack, and brace      |
| Whirlwind        | 3     | 8   | All foes    | Spin and slash at every foe       |
| Shatter          | 4     | 8   | One foe     | Breaks guard and exposes a foe    |
| Cleave           | 5     | 10  | One foe     | A mighty strike that splits armor |
| War Cry          | 6     | 14  | Whole party | The party hits harder for a while |
| Quake            | 8     | 16  | All foes    | Shake all foes, may stun them     |
| Dragonfall       | 11    | 26  | One foe     | Leap high and break any guard     |
| **Titan Cleave** | Burst | 0   | One foe     | Smashes through any guard         |

### Mage

Spells of every element, healing and protection. The staff's basic attack is weak.

| Skill        | Level | MP  | Target      | What it does                     |
| ------------ | ----- | --- | ----------- | -------------------------------- |
| Fireball     | 1     | 5   | One foe     | A ball of fire, may burn one foe |
| Icebolt      | 2     | 7   | One foe     | A shard of ice, may slow one foe |
| Mend         | 2     | 7   | One ally    | Close the wounds of one ally     |
| Firestorm    | 3     | 12  | All foes    | Rain fire down on every foe      |
| Barrier      | 4     | 14  | Whole party | A shield of light for the party  |
| Thunder      | 5     | 14  | One foe     | Lightning that may stun one foe  |
| Radiance     | 6     | 15  | One foe     | Searing light that weakens a foe |
| Blizzard     | 7     | 20  | All foes    | Freeze every foe in a storm      |
| Raise        | 8     | 24  | Fallen ally | Call a fallen ally back          |
| Renewal      | 9     | 28  | Whole party | Heal and cure the whole party    |
| Meteor       | 10    | 35  | All foes    | Bring a falling star down on all |
| **Starfall** | Burst | 0   | All foes    | Stars rain on every foe          |

### Ranger

Fast, with a bow (arrow attacks) and a knack for critical hits.

| Skill           | Level | MP  | Target      | What it does                      |
| --------------- | ----- | --- | ----------- | --------------------------------- |
| Aimed Shot      | 1     | 4   | One foe     | A careful shot, often critical    |
| Volley          | 2     | 7   | All foes    | Loose arrows at every foe         |
| Venom Shot      | 3     | 6   | One foe     | A poisoned arrow for one foe      |
| First Aid       | 4     | 8   | One ally    | Bandage an ally, cures ailments   |
| Arrow Rain      | 5     | 14  | All foes    | A storm of arrows on all foes     |
| Tailwind        | 6     | 12  | Whole party | The party acts sooner for a while |
| Pin Down        | 7     | 11  | One foe     | Slows a foe and breaks its guard  |
| Snipe           | 8     | 14  | One foe     | A deadly shot from afar           |
| Star Arrow      | 11    | 26  | One foe     | An arrow of light through one foe |
| **Eagle Storm** | Burst | 0   | All foes    | A critical hit on every foe       |

## Talents

Every hero has three paths of five talents. They get a talent point at level 2 and one every third level after that, about 8 by the time they reach the Elder Dragon, so you have to choose: one whole path and part of another, or a little of each. Each path is learned from the top. Spend the points on the third page of a hero's stats (world menu or camp, Party). A gold star marks heroes with points to spend, and the camp can give the points back.

### Warrior talents

| Path      | Order | Talent       | What it does                                             |
| --------- | ----- | ------------ | -------------------------------------------------------- |
| Guardian  | 1     | Thick Skin   | Take 10% less damage                                     |
| Guardian  | 2     | Challenge    | Defending also draws the attacks of every foe            |
| Guardian  | 3     | Riposte      | A 50% chance to strike back when a foe hits you up close |
| Guardian  | 4     | Last Stand   | Survive one deadly blow in every battle                  |
| Guardian  | 5     | Aegis        | The whole party takes 15% less damage                    |
| Berserker | 1     | Brutality    | Do 10% more damage                                       |
| Berserker | 2     | Blood Rage   | Do 30% more damage while below half HP                   |
| Berserker | 3     | Guardbreaker | Hitting a weakness wears down guard by 1 more            |
| Berserker | 4     | Executioner  | Do 20% more damage to staggered or ailing foes           |
| Berserker | 5     | Relentless   | Breaking a foe's guard gives you another turn            |
| Warlord   | 1     | Battle Lust  | Your Burst gauge fills 30% faster                        |
| Warlord   | 2     | Second Wind  | Felling a foe restores 12% of your HP                    |
| Warlord   | 3     | Vanguard     | Start every battle with Power                            |
| Warlord   | 4     | Rallying Cry | Your Burst move gives the party Power and Protect        |
| Warlord   | 5     | Endless Fury | Your Burst gauge stays 40% full after a Burst move       |

### Mage talents

| Path         | Order | Talent         | What it does                                            |
| ------------ | ----- | -------------- | ------------------------------------------------------- |
| Elementalist | 1     | Attunement     | Do 25% more damage when hitting a weakness              |
| Elementalist | 2     | Lingering      | Your spells cause ailments more often                   |
| Elementalist | 3     | Wide Weave     | Spells that hit every foe do 20% more damage            |
| Elementalist | 4     | Siphon         | Hitting a weakness restores 5% of your MP               |
| Elementalist | 5     | Cataclysm      | Critical hits are 20% more likely, and far stronger     |
| Lightkeeper  | 1     | Kind Hands     | Your healing is 30% stronger                            |
| Lightkeeper  | 2     | Thrift         | Your skills cost 20% less MP                            |
| Lightkeeper  | 3     | Blessing       | The party starts every battle recovering HP             |
| Lightkeeper  | 4     | Mana Spring    | Regain 5% of your MP every turn                         |
| Lightkeeper  | 5     | Guardian Angel | The first ally to fall in a battle gets back up instead |
| Arcanist     | 1     | Arcane Bolt    | Attack with a free bolt of magic, not your staff        |
| Arcanist     | 2     | Full Well      | Do 20% more damage while above half MP                  |
| Arcanist     | 3     | Mana Shield    | MP absorbs 35% of the damage you take, at half cost     |
| Arcanist     | 4     | Stargazer      | Start battles with the Burst gauge at least half full   |
| Arcanist     | 5     | Echo           | A 30% chance to act again after an attack               |

### Ranger talents

| Path         | Order | Talent       | What it does                                   |
| ------------ | ----- | ------------ | ---------------------------------------------- |
| Sharpshooter | 1     | Keen Eye     | Critical hits are 15% more likely              |
| Sharpshooter | 2     | Weak Spot    | Do 20% more damage when hitting a weakness     |
| Sharpshooter | 3     | Deadeye      | Critical hits do far more damage               |
| Sharpshooter | 4     | Thrill       | Critical hits fill your Burst gauge faster     |
| Sharpshooter | 5     | Double Shot  | A 30% chance to act again after an attack      |
| Trickster    | 1     | Head Start   | Start every battle with Haste                  |
| Trickster    | 2     | Toxins       | Your attacks have a 40% chance to poison       |
| Trickster    | 3     | Scavenger    | Find 40% more gold                             |
| Trickster    | 4     | Opportunist  | Do 30% more damage to staggered or ailing foes |
| Trickster    | 5     | Phantom      | A 25% chance to dodge any attack               |
| Survivalist  | 1     | Know-how     | Items you use in battle are 50% stronger       |
| Survivalist  | 2     | Wild Heart   | Regain 5% of your HP every turn                |
| Survivalist  | 3     | Big Game     | Do 25% more damage to foes above half HP       |
| Survivalist  | 4     | Deep Pockets | A 50% chance not to use up an item in battle   |
| Survivalist  | 5     | Ambush       | Every foe starts the battle exposed            |

## Items and equipment

Items come from chests, defeated enemies and the trader at the camp. "Found from" is the first floor where chests can hold them.

### Healing and support

The Camp Kit only works outside battle, and the Antidote and Phoenix Plume only in battle.

| Item          | Found from | What it does                   |
| ------------- | ---------- | ------------------------------ |
| Antidote      | Floor 1    | Cures every ailment            |
| Phoenix Plume | Floor 1    | Revives a fallen ally          |
| Potion        | Floor 1    | Restores 40 HP                 |
| Elixir        | Floor 1    | Restores 20 MP                 |
| Camp Kit      | Floor 3    | Rest: restores the whole party |
| Hi-Potion     | Floor 3    | Restores 120 HP                |
| Hi-Elixir     | Floor 3    | Restores 60 MP                 |
| X-Potion      | Floor 6    | Restores all HP                |
| Ambrosia      | Floor 6    | Restores all HP and MP         |

### Battle items

These only work in battle. Thrown items do 12% more damage for every level of the hero who throws them.

| Item        | Found from | What it does                |
| ----------- | ---------- | --------------------------- |
| Fire Bomb   | Floor 1    | Burns every foe             |
| Frost Bomb  | Floor 1    | Freezes every foe           |
| Stone Tonic | Floor 3    | The party takes less damage |
| Storm Jar   | Floor 3    | Lightning strikes every foe |
| War Drum    | Floor 3    | The party hits harder       |
| Holy Water  | Floor 6    | Light burns every foe       |

### Seeds

Rare. They raise a hero's stats permanently, and are used from the inventory.

| Item        | Found from | What it does         |
| ----------- | ---------- | -------------------- |
| Life Seed   | Floor 1    | Max HP +12, for good |
| Spirit Seed | Floor 1    | Max MP +8, for good  |
| Power Seed  | Floor 3    | Damage +2, for good  |
| Swift Seed  | Floor 3    | Speed +1, for good   |
| Wisdom Seed | Floor 3    | Magic +2, for good   |

### Weapons

| Item           | Found from | What it does                   |
| -------------- | ---------- | ------------------------------ |
| Hunting Bow    | Floor 1    | Attack +3                      |
| Iron Sword     | Floor 1    | Attack +4                      |
| Oak Staff      | Floor 1    | Magic +3                       |
| Crystal Staff  | Floor 3    | Magic +7                       |
| Flame Sword    | Floor 3    | Attack +7, strikes with fire   |
| Frost Bow      | Floor 3    | Attack +6, strikes with ice    |
| Longbow        | Floor 3    | Attack +7                      |
| Steel Sword    | Floor 3    | Attack +9                      |
| Venom Fang     | Floor 3    | Attack +6, attacks may poison  |
| Archmage Staff | Floor 6    | Magic +13                      |
| Dawn Bow       | Floor 6    | Attack +12, strikes with light |
| Elven Bow      | Floor 6    | Attack +13, Speed +3           |
| Mythril Blade  | Floor 6    | Attack +16                     |
| Storm Blade    | Floor 6    | Attack +13, adds lightning     |

### Armor

| Item          | Found from | What it does                  |
| ------------- | ---------- | ----------------------------- |
| Chain Mail    | Floor 1    | Defense +3                    |
| Leather Armor | Floor 1    | Defense +1, Speed +1          |
| Mage Robe     | Floor 1    | Magic Defense +3              |
| Flame Cloak   | Floor 3    | DEF +3, M.Def +3, halves fire |
| Frost Cloak   | Floor 3    | DEF +3, M.Def +3, halves ice  |
| Iron Plate    | Floor 3    | Defense +6                    |
| Silk Robe     | Floor 3    | M.Def +6, Defense +1          |
| Dragon Scale  | Floor 6    | DEF +7, M.Def +6, halves fire |
| Mythril Mail  | Floor 6    | Defense +10, M.Def +2         |
| Sage Robe     | Floor 6    | M.Def +10, Magic +3           |

### Accessories

| Item         | Found from | What it does                   |
| ------------ | ---------- | ------------------------------ |
| Focus Ring   | Floor 1    | Magic +3                       |
| Power Ring   | Floor 1    | Attack +3                      |
| Swift Boots  | Floor 1    | Speed +4                       |
| Lucky Coin   | Floor 3    | Critical hits +15%             |
| Mana Stone   | Floor 3    | Magic +2, restores 3 MP a turn |
| Purity Charm | Floor 3    | No poison, burn or chill       |
| Troll Band   | Floor 3    | Defense +2, heals 5 HP a turn  |
| Hawk Eye     | Floor 6    | Critical hits +25%, Speed +3   |
| Hero Medal   | Floor 6    | Attack +6, Magic +6            |
| Chief's Belt | Boss       | Attack +7, Defense +5          |
| Crimson Eye  | Boss       | Magic +10, 4 MP a turn         |
| Dragon Heart | Boss       | ATK +9, MAG +9, 15 HP a turn   |

## Enemies and bosses

HP is for floor 1 and grows with every floor. Skills marked (charged) are prepared a turn ahead.

| Enemy      | From floor | HP  | Weak to                | Resists | Guard | Skills                                |
| ---------- | ---------- | --- | ---------------------- | ------- | ----- | ------------------------------------- |
| Bat        | 1          | 35  | Arrow, Lightning, Ice  | -       | 2     | Bite                                  |
| Slime      | 1          | 45  | Fire, Arrow            | -       | 2     | Acid Slam                             |
| Fire Wisp  | 2          | 60  | Ice, Blade             | Fire    | 2     | Ember                                 |
| Goblin     | 2          | 80  | Blade, Ice             | -       | 2     | Twin Slash                            |
| Ogre       | 2          | 100 | Arrow, Fire            | -       | 3     | Smash (charged)                       |
| Frost Wisp | 3          | 75  | Fire, Blade            | Ice     | 2     | Frost, Hailstorm                      |
| O. Dragon  | 3          | 175 | Ice, Arrow             | Fire    | 4     | Scorch, Inferno (charged)             |
| Dark Mage  | 4          | 125 | Light, Arrow, Blade    | Dark    | 3     | Shadow Bolt, Hex Storm, Dark Mending  |
| B. Dragon  | 5          | 240 | Lightning, Blade, Fire | Ice     | 5     | Frost Breath, Absolute Zero (charged) |

### Bosses

On every 5th floor a boss guards the stairs, which stay closed until it is beaten. After floor 15 the same three return, stronger. HP is for the floor listed.

A boss acts twice a round. At half its HP it rages: it shakes off its ailments, restores its guard, hits harder and unlocks the skills marked (rage).

| Boss         | Floor | HP    | Weak to                | Resists     | Guard | Skills                                                              | Always drops            |
| ------------ | ----- | ----- | ---------------------- | ----------- | ----- | ------------------------------------------------------------------- | ----------------------- |
| Ogre Chief   | 5     | 2352  | Arrow, Fire, Lightning | Dark        | 5     | Cleave, Skull Smash (charged), War Cry, Earthsplit (charged) (rage) | Chief's Belt, Hi-Potion |
| Crimson Sage | 10    | 8288  | Light, Blade, Ice      | Dark, Fire  | 6     | Fire Lance, Frost Ring, Hex, Barrier, Crimson Star (charged) (rage) | Crimson Eye, Hi-Elixir  |
| Elder Dragon | 15    | 12844 | Ice, Arrow, Dark       | Fire, Light | 7     | Tail Sweep, Rend, Golden Breath (charged), Ancient Rite (rage)      | Dragon Heart, Ambrosia  |

## The dungeon

- The goal is to slay the Elder Dragon on floor 15, which brings the ending. You can go on after it, and the floors below are endless.
- Every floor is a map with chests, roaming enemies and stairs down. The enemy you touch leads the battle.
- The stairs lead to the camp, which restores half the party's HP and MP and saves the game. From there you go down to the next floor. Enemies get stronger and loot gets better with each floor.
- Winning a battle restores 10% of max MP, and the game saves.
- Heroes who fell in a battle you won get up with 1 HP. If everyone falls the game is over, and Continue loads the last save.
- Floors have their own light and weather: day, afternoon, dusk, night and rain, and a violet abyss from floor 10.

## Gold and the camp

Enemies carry gold, more on deeper floors, and bosses carry 12 times as much. Between two floors the party rests at a camp, where you can:

- **Party** and **Items**: the same pages as in the world menu.
- **Trade**: buy consumables, a few pieces of equipment and a seed. The equipment and the seed change with each floor. Things sell for half their price.
- **Forge**: upgrade a hero's weapon or armor, up to 10 times each. The first upgrade costs 60 gold, and each one after it 60 more than the last. A weapon upgrade gives +2 attack (+2 magic for the Mage) and an armor upgrade +1 defense and +1 magic defense. Upgrades belong to the hero, so they stay when you change equipment.
- **Retrain**: forget a hero's talents and get the points back, for 30 gold and 10 more per level.
- **Go down** to the next floor.

There isn't enough gold for everything, so choose what your party needs most.

| Found from | Consumables | Equipment |
| ---------- | ----------- | --------- |
| Floor 1    | 25 gold     | 70 gold   |
| Floor 3    | 70 gold     | 240 gold  |
| Floor 6    | 180 gold    | 700 gold  |

Seeds cost 260 gold, the Camp Kit 160 and the Phoenix Plume 60.

## Menus, saving and sound

- **World menu** (C): party, items, save, options and quit, and the party's gold. The party page leads to each hero's stats, skills and talents.
- **Saving**: the game saves after each victory, when you reach the camp or leave it, and from the menu. Saves from older versions still load.
- **Sound**: all music and sound effects are made by the game itself, and the volumes are in the options.

## Where things are in the code

Everything is in `src/game/`. [CLAUDE.md](CLAUDE.md) describes the architecture in detail.

| What                                  | Where                                |
| ------------------------------------- | ------------------------------------ |
| Combat rules and numbers              | `combat.js`, `units.js`              |
| Battle flow and battle menus          | `scenes/battle.js`                   |
| Battle animations                     | `battleAnimations.js`                |
| Skills and signature moves            | `skills/`                            |
| Items and equipment                   | `items/`, `equipment.js`             |
| Enemies and bosses                    | `units/enemies/`                     |
| Floors, enemy strength and boss order | `progression.js`                     |
| Talents                               | `talents.js`                         |
| Gold, prices and the forge            | `gold.js`                            |
| Camp and ending                       | `scenes/camp.js`, `scenes/ending.js` |
| Loot                                  | `loot.js`                            |
| Map                                   | `scenes/world.js`                    |
| Pictures                              | `art/`                               |
| Light, weather and effects            | `fx/`                                |
| Music and sound                       | `audio/`                             |
| Saving                                | `save.js`                            |

## History

Newest first.

### 2026-12-05

- Talents: three paths for each hero
- Gold, and a camp between floors with a trader, a forge and retraining
- An ending: slay the Elder Dragon on floor 15
- Enemies and bosses on deeper floors are tougher, to match the stronger heroes
- Meteor is weaker and Blizzard stronger, and thrown items grow with the hero's level
- Burst gauge and a signature move for each hero
- Three bosses guarding the stairs, with their own music and accessories
- Tougher enemies, so battles last longer, and some MP back after each win
- Shatter, Pin Down and Dragonfall wear down any guard, as their descriptions say
- This documentation

### 2026-12-04

- Weaknesses, guard and stagger, statuses, critical hits, charged attacks and Defend
- Items can be used in battle, and the turn order is shown
- New skills for every hero, including healing, support and reviving
- Battle items, seeds, accessories, and more weapons, armor and potions
- The heroes and all nine monsters repainted as finer pixel art

### 2026-11-27

- Hand-placed pixel art for the heroes and monsters
- Glass menu windows and a new battle screen

### 2026-11-25

- The game is drawn at 1920x1080 with smooth text
- Painted backdrops and map
- Lighting, glow and weather, with a mood for each floor
- Reworked battle effects

### 2026-10-30

- Dungeon floors that get harder, and a game over screen
- Choice of starting party
- New enemies, and loot that gets better with each floor
- Skills that grow with the hero's stats, a speed stat, and damage shown before you attack
- Original art in place of the old graphics

### 2026-10-29

- Equipment, and separate physical and magic damage
- Music, sound effects and an options menu
- Battle animations
- Saves from older versions can be loaded
