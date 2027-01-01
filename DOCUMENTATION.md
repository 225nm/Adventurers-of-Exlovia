# Documentation

What is in Adventurers of Exlovia and how it works. The history at the end lists what was added and when. For how to install and run the game, see [README.md](README.md).

## Contents

- [Runs](#runs)
- [The town](#the-town)
- [Combat](#combat)
- [Heroes and skills](#heroes-and-skills)
- [Talents](#talents)
- [Items and equipment](#items-and-equipment)
- [Enemies and bosses](#enemies-and-bosses)
- [Gold and the camp](#gold-and-the-camp)
- [Menus, saving and sound](#menus-saving-and-sound)
- [Where things are in the code](#where-things-are-in-the-code)
- [History](#history)

## Runs

Every adventure is a run. No two are alike: the areas, their foes, their treasure and the way through them are different each time. The goal is to slay the Elder Dragon, which is 9 to 12 areas in. You can go on after the ending for as long as the party lasts.

**If the whole party falls, the run is over and its save is deleted.** Only your keepsakes and the renown it earned for the town remain. Heroes who fall in a battle you win get up with 1 HP.

### Areas and paths

Every area is a newly made map: open meadows, clearings in a wood, a tangled thicket or a maze of trails, with its own light and weather. Three types of enemies live in each. Roaming enemies stay beaten, so an area has only so much XP and gold to give.

The stairs lead to the camp. From there you choose between two or three paths, and see what kind of area each leads to, whose shrines it has (see [Shrines and boons](#shrines-and-boons)) and who lives there:

| Area           | Enemies | Chests | Shrines | Events | Elites | Worth knowing                                                                        |
| -------------- | ------- | ------ | ------- | ------ | ------ | ------------------------------------------------------------------------------------ |
| Wilds          | 7       | 3      | 1       | 1      | 1      | A bit of everything                                                                  |
| Hunting ground | 7       | 2      | 1       | 0      | 1      | Enemies have 30% more HP, do 15% more damage and give twice the gold and 40% more XP |
| Hidden hoard   | 5       | 7      | 0       | 0      | 0      | The most treasure                                                                    |
| Sanctum        | 4       | 1      | 2       | 0      | 0      | The most boons                                                                       |
| Crossroads     | 4       | 1      | 0       | 3      | 0      | The most wayside events                                                              |
| Boss lair      | 4       | 2      | 1       | 0      | 0      | A boss guards the stairs                                                             |

A run has parts of 3 or 4 areas, and each part ends in a boss lair. The first time you choose which of two bosses to fight, the other one ends the second part, and the Elder Dragon ends the third.

Enemies get stronger and loot gets better with every area.

### Wayside events

A lantern on a post marks something waiting by the road. Walk into it to see what it is and choose what to do: every choice trades something (HP, gold, a Potion) for something else. With X you can come back later. Once you have chosen, the lantern goes out. Some choices start a battle. Each kind of event comes at most once a run while there are others, and the gold they ask grows with every area.

| Event             | Choices                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Healing Spring    | Drink (restore 40% of HP and MP), fill flasks (2 Potions, a Hi-Potion from area 4), or bathe to wash away the oldest bane                  |
| Chained Chest     | Break the chains: a fine piece of gear, but everyone loses 15% of their max HP                                                             |
| Blood Altar       | Offer blood (a random boon, everyone loses 25% of their max HP) or gold (a random boon for 70 gold and 25 more per area)                   |
| Wandering Peddler | Unknown gear for 50 gold and 15 more per area, or 2 Potions and an Elixir for 25 gold and 8 more per area                                  |
| Dice by the Fire  | Bet 20 gold and 10 more per area to win or lose as much, or three times that bet for a 40% chance to win twice it                          |
| Old Veteran       | Spar (everyone gains 45% of a level's XP and loses 20% of their max HP) or listen (18% of a level's XP)                                    |
| Ember Anvil       | Forge the least forged weapon or armor of the party once, for free                                                                         |
| Lost Traveler     | Give a Potion or 20 gold and 6 more per area, and the town hears of it: renown, 8 and 2 more per area                                      |
| Starlit Pool      | Toss 25 gold and 10 more per area: a 30% chance of a random boon, 35% of restoring the party fully, otherwise nothing                      |
| Bandit Camp       | Raid it and fight an elite leader (a boon if you win), or sneak in: a 60% chance to steal 30 gold and 12 more per area, otherwise a battle |
| Caravan Ambush    | Help the merchants: they pay 40 gold and 15 more per area, then you fight the monsters around them                                         |
| Cursed Idol       | Take it (60 gold and 20 more per area, and a bane), or smash it to lift the oldest bane                                                    |
| Ruined Library    | Study (the hero lowest in level gains a level), or take a Fire Bomb and a Frost Bomb                                                       |
| Wounded Knight    | Give her a Potion and she gives you a piece of gear                                                                                        |
| Wheel of Fate     | Spin it: even odds of a random boon or a random bane                                                                                       |

HP lost to an event never takes a hero's last HP. A battle an event starts is fought with the area's foes, and Raid's elite leaves a boon like any elite.

### Banes

Some choices lay a bane on the party: a curse that lasts for the rest of the run, like a boon working against you. Banes are listed in red with the boons. Beating a boss lifts the oldest one, and the Healing Spring and the Cursed Idol can wash one away.

| Bane          | What it does                        |
| ------------- | ----------------------------------- |
| Brittle Bones | Everyone takes 10% more damage      |
| Dull Edge     | Everyone does 10% less damage       |
| Thin Blood    | Healing skills are 25% weaker       |
| Mana Leak     | Skills cost 20% more MP             |
| Bold Foes     | Every foe starts battles with Power |
| Leaden Limbs  | Everyone starts battles chilled     |
| Hexed Purse   | 40% less gold from battles          |

### Elite foes

Wilds and hunting grounds each have one elite: a roaming enemy with a red star over its head and a red glow around it. In battle its name starts with Elite and a red star stands beside its HP gauge. An elite has 2.4 times the HP, does 40% more damage, has one more guard and gives 1.5 times the XP and twice the gold. Beat it and it leaves a boon to choose, like a shrine's but of any spirit and more often rare or epic (X takes none). Elites are never in the way of the stairs, so you can leave them be when the party is worn out.

### Shrines and boons

A shrine offers three boons, and you take one. Boons help the whole party and last for the run. Walk into a shrine to use it. With X you can leave it for later, and it will offer the same three. The party's boons are listed in the world menu and at the camp.

**Spirits.** Every boon belongs to one of six spirits: Ember, Frost, Storm, Grove, Shade and Stone. The shrines of an area belong to one as well and glow in its color, and two of the boons they offer are that spirit's. The camp shows whose shrines lie ahead ("Wilds of Frost"), so you can walk toward the boons you are after.

**Ranks.** A boon can be common, rare (its numbers are one and a half times as high) or epic (twice as high). At a shrine about one in four is rare and one in fourteen epic. An elite's are better: almost half are rare and one in five epic. Now and then a boon you already have is offered a rank higher. Boons marked "fixed" in the table only come in one rank.

**Other boons for gold.** Press C at a shrine, or at what an elite leaves behind, to be offered other boons. It costs 20 gold and 10 more per area, and twice as much each time at the same shrine.

**Pacts.** Once the party has a boon from each of two spirits, half of the offers hold the pact of two such spirits: a boon stronger than others that works in a way of its own.

| Boon            | Spirit | What it does                                        | Ranks |
| --------------- | ------ | --------------------------------------------------- | ----- |
| Ember Idol      | Ember  | Everyone does 12% more damage                       | all   |
| Undying Ember   | Ember  | Burst gauges stay 25% full after a Burst move       | all   |
| War Banner      | Ember  | Everyone starts battles with Power                  | fixed |
| Lion Heart      | Ember  | 35% more damage while below half HP                 | all   |
| Kindling        | Ember  | Attacks have a 20% chance to burn                   | all   |
| Battle Rhythm   | Ember  | Each attack that lands adds 2% damage, up to 10%    | all   |
| Glass Blade     | Ember  | 25% more damage, but take 15% more                  | fixed |
| Prism           | Frost  | 20% more damage when hitting a weakness             | all   |
| Moon Veil       | Frost  | A 10% chance to dodge any attack                    | all   |
| Star Shard      | Frost  | Everyone regains 4% of their MP each turn           | all   |
| Quill of Thrift | Frost  | Skills cost 15% less MP                             | all   |
| Frost Lily      | Frost  | Every foe starts battles chilled                    | fixed |
| Winter's Bite   | Frost  | 30% more damage to chilled foes                     | all   |
| Hunter's Horn   | Storm  | 20% more damage to foes above half HP               | all   |
| Storm Drum      | Storm  | Burst gauges fill 30% faster                        | all   |
| Clover Crown    | Storm  | Critical hits are 12% more likely                   | all   |
| Quick Wind      | Storm  | A 12% chance to act twice in a row                  | all   |
| Spell Ink       | Storm  | 30% more damage with skills that hit all foes       | all   |
| Comet Shard     | Storm  | Burst gauges start battles at least 50% full        | all   |
| Spring Water    | Grove  | Everyone regains 4% of their HP each turn           | all   |
| Second Chance   | Grove  | Everyone survives one deadly blow a battle          | fixed |
| Lucky Rabbit    | Grove  | 40% more gold, critical hits 6% more likely         | all   |
| Healer's Bell   | Grove  | Healing 30% stronger, regain 3% HP a turn           | all   |
| Twin Charm      | Grove  | Items work 40% better, 25% chance to keep them      | all   |
| Thorned Crown   | Grove  | 40% chance to strike back, but take 5% more damage  | fixed |
| Crow Feather    | Shade  | 20% more damage to staggered or ailing foes         | all   |
| Blood Chalice   | Shade  | Felling a foe restores 10% HP                       | all   |
| Broken Crown    | Shade  | Critical hits do 50% more damage                    | all   |
| Serpent Tooth   | Shade  | Attacks have a 25% chance to poison                 | all   |
| Bat Fang        | Shade  | Heal 12% of the damage you deal                     | all   |
| Reaper's Mark   | Shade  | 25% more damage to foes below a third of HP         | all   |
| Red Covenant    | Shade  | Heal 15% of damage dealt, but healing is 30% weaker | fixed |
| Stone Heart     | Stone  | Everyone takes 12% less damage                      | all   |
| Cracked Shield  | Stone  | Hitting a weakness wears down guard by 1 more       | fixed |
| Silver Thorn    | Stone  | A 30% chance to strike back at foes up close        | all   |
| Tower Banner    | Stone  | Everyone starts battles with Protect                | fixed |
| Iron Vow        | Stone  | Take 20% less damage, but do 10% less               | fixed |
| Miser's Oath    | Stone  | 80% more gold, but skills cost 15% more MP          | fixed |

| Pact            | Spirits         | What it does                                     |
| --------------- | --------------- | ------------------------------------------------ |
| Thermal Shock   | Ember and Frost | Fire and frost meeting on a foe take 15% HP      |
| Wildfire        | Ember and Storm | Burst moves set every foe ablaze                 |
| Warm Hearth     | Ember and Grove | Half the healing beyond full HP becomes a shield |
| Funeral Pyre    | Ember and Shade | A felled foe burns the rest for 15% of its HP    |
| Forge Heart     | Ember and Stone | Staggered foes take 40% more damage              |
| Thundersnow     | Frost and Storm | Each round lightning strikes and chills a foe    |
| Meltwater       | Frost and Grove | Defending cures ailments and restores 10% HP     |
| Frozen Fear     | Frost and Shade | Chilled foes lose 25% of their turns, bosses 10% |
| Rime Armor      | Frost and Stone | Hitting a defending hero chills and weakens foes |
| Summer Storm    | Storm and Grove | Burst moves heal everyone for 15% HP             |
| Chain Lightning | Storm and Shade | Staggering a foe sends lightning at the rest     |
| Lightning Rod   | Storm and Stone | Defending fills the Burst gauge by 20%           |
| Circle of Life  | Grove and Shade | Each felled foe restores 6% HP and MP to all     |
| Mossy Wall      | Grove and Stone | Everyone starts battles with a 20% HP shield     |
| Barbed Mail     | Shade and Stone | Foes take back 30% of the damage they do         |

Thermal Shock takes a quarter as much from bosses, and uses up the ailment that was there first. The shield of Mossy Wall lasts three turns.

### Keepsakes

At the start of a run you pick one keepsake to bring along. They are earned by how well your runs go, and you keep them forever.

| Keepsake      | What it does                               | How to earn it                         |
| ------------- | ------------------------------------------ | -------------------------------------- |
| Old Satchel   | Start with 3 Potions and an Elixir         | Yours from the start                   |
| Miner's Purse | Start with 150 gold                        | Reach the 3rd area of a run            |
| Phoenix Nest  | Start with 3 Phoenix Plumes                | Reach the 6th area of a run            |
| Shrine Stone  | Start with a random boon                   | Beat a boss                            |
| Torn Map      | One more path to choose from at every camp | Beat 3 bosses, over any number of runs |
| Dragon Crown  | Start with two random boons                | Slay the Elder Dragon                  |

### Trials

Slaying the Elder Dragon opens the first **trial**: a harder run for a party that has won before. When trials are open, the signpost in town asks which one to take on before you choose your party. Each trial brings its own hardship on top of those of every trial before it, so trial 5 has the hardships of trials 1 to 5. Slaying the Elder Dragon on a trial opens the next one, up to trial 10. Every trial makes the run earn 10% more renown, so trial 10 earns twice as much.

The trial is shown under the area's name when the party arrives, on the party selection screen and on the game over screen. The ending says which trial was cleared and which one it opened.

| Trial | Name            | Its hardship                       |
| ----- | --------------- | ---------------------------------- |
| 1     | Hardened Foes   | Foes have 15% more HP              |
| 2     | Sharp Claws     | Foes do 5% more damage             |
| 3     | Lean Purses     | Battles give 25% less gold         |
| 4     | Fierce Bosses   | Bosses have 20% more HP            |
| 5     | Restless Nights | Camps restore a third of HP and MP |
| 6     | Cunning Foes    | Foes use their skills more often   |
| 7     | Costly Trade    | The camp's trader asks 25% more    |
| 8     | Iron Hides      | Foes have another 15% more HP      |
| 9     | Swift Foes      | Foes are 15% faster                |
| 10    | Dragon's Wrath  | Bosses do 10% more damage          |

"Foes use their skills more often" means 15% more often than usual: a foe that would use a skill 35% of the time uses one 50% of the time.

With a fully built town about four runs in ten are won on trial 1, fewer on every trial after it, and about one in twelve on trial 10.

If you slew the Elder Dragon before trials were added, trial 1 is already open.

## The town

Between runs your heroes live in the town of Hearthvale. New Game takes you there, and so does the end of every run. Walk to the signpost on the right to choose your party and set out (and a trial, once you have slain the Elder Dragon, see [Trials](#trials)). The notice board in front of the Armory lists the town's bounties. Use left and right to pick a building and Z to build it or look inside.

Every run earns **renown**, which the town keeps even when the party falls:

- clearing an area: 4, and 2 more for each area deep (6 for the first area, 8 for the second, and so on)
- each battle won: 1
- each boss: 30 in the first part of a run, 60 in the second and 90 from the third part on

The camp shows what each area earned, and the game over screen what the whole run did. A run that falls in the second part earns about 100, a run that slays the Elder Dragon about 350.

Renown builds the town's buildings and buys their upgrades. An upgrade with several ranks does what it says once for each rank. Everything you buy lasts for every run after. In automated test runs with random parties that fight every foe, a bare town (only the Warrior, Mage and Ranger) wins about one run in five, and about two in five of the runs that fall end at the first boss. A fully built town wins a bit under half, and the tenth trial about one run in ten. Playing run after run and spending the renown, the first win usually comes around the fourth run (nearly always by the tenth) and the whole town is built after about twenty. That is the rhythm of roguelikes like Hades and Slay the Spire, where most players who get past the first boss win at least once. Everything together costs 6210 renown.

| Building      | Cost to build         | What it offers                       |
| ------------- | --------------------- | ------------------------------------ |
| Guild Hall    | Stands from the start | Heroes join the guild here           |
| Training Yard | 110                   | Drills that make every hero stronger |
| Armory        | 110                   | Gear for heroes to set out with      |
| Market        | 70                    | Supplies and gold to set out with    |

### Guild Hall

| Upgrade            | Price of each rank | What each rank does                    |
| ------------------ | ------------------ | -------------------------------------- |
| Priest             | 110                | The Priest joins the guild             |
| Warlock            | 110                | The Warlock joins the guild            |
| Knight             | 110                | The Knight joins the guild             |
| Paladin            | 145                | The Paladin joins the guild            |
| Monk               | 145                | The Monk joins the guild               |
| Beastmaster        | 180                | The Beastmaster joins the guild        |
| Death Knight       | 180                | The Death Knight joins the guild       |
| Shaman             | 145                | The Shaman joins the guild             |
| Druid              | 145                | The Druid joins the guild              |
| Veterans           | 360                | New parties set out a level higher     |
| Seasoned Travelers | 180                | Heroes met at camp are a level higher  |
| Pathfinders        | 215                | One more path to choose at every camp  |
| Shrine Keepers     | 235                | Shrines and elites offer a fourth boon |

### Training Yard

| Upgrade        | Price of each rank | What each rank does                       |
| -------------- | ------------------ | ----------------------------------------- |
| Hearty Meals   | 90, 180            | Every hero has 6 more max HP              |
| Sword Drills   | 125, 250           | Everyone does 2% more damage              |
| Shield Drills  | 125, 250           | Everyone takes 2% less damage             |
| Battle Focus   | 160                | Burst gauges start battles 10% full       |
| Study Hall     | 180                | 5% more XP from battles                   |
| Fireside Tales | 145                | Campfire choices are half as strong again |

### Armory

| Upgrade        | Price of each rank | What each rank does                      |
| -------------- | ------------------ | ---------------------------------------- |
| Starter Arms   | 90                 | Heroes set out with a fitting weapon     |
| Starter Armor  | 90                 | Heroes set out with fitting armor        |
| Tempered Steel | 180                | Weapons start forged once                |
| Fitted Plates  | 160                | Armor starts forged once                 |
| Trophy Hunters | 160                | Beaten elites also leave a piece of gear |

### Market

| Upgrade        | Price of each rank | What each rank does             |
| -------------- | ------------------ | ------------------------------- |
| Provisions     | 45, 90, 135        | Set out with 2 more Potions     |
| Mana Stores    | 70, 145            | Set out with another Elixir     |
| Full Purse     | 70, 145, 215       | Set out with 50 more gold       |
| Phoenix Plumes | 125                | Set out with a Phoenix Plume    |
| Guild Prices   | 145, 290           | The camp's trader asks 10% less |

The Armory's weapons and armor depend on the hero: the Warrior gets an Iron Sword and Chain Mail, the Ranger a Hunting Bow and Leather Armor, the Mage, Warlock and Priest an Oak Staff and a Mage Robe, the Knight, Paladin and Death Knight an Iron Sword and Chain Mail, the Monk Hand Wraps and Leather Armor, and the Beastmaster an Iron Sword and Leather Armor. The Market's supplies come on top of your keepsake.

If you played before the town was built, you start with renown for your past runs: 25 for each run, 40 for each boss beaten, 120 for each win and 5 for each area of your deepest run.

### Notice board

The notice board stands from the start. It posts 31 bounties: goals reached over any number of runs, each paying renown once. A gold ! bobs over the board when a bounty is done, and Z on it claims the renown. Bounties to claim are listed first and claimed ones last. Selecting the board shows how many runs you have made and how many times you have slain the Elder Dragon.

| Bounty               | Goal                                      | Renown |
| -------------------- | ----------------------------------------- | ------ |
| Pest Control         | Slay 50 foes                              | 25     |
| Monster Hunter       | Slay 250 foes                             | 60     |
| Scourge of Beasts    | Slay 1000 foes                            | 150    |
| Champion Slayer      | Beat 10 elite foes                        | 40     |
| Curious Soul         | Answer 15 wayside events                  | 35     |
| Wayfarer             | Clear 15 areas                            | 25     |
| Pathfinder           | Clear 60 areas                            | 70     |
| Treasure Seeker      | Open 25 chests                            | 25     |
| Hoarder              | Open 120 chests                           | 70     |
| Pilgrim              | Take 10 boons at shrines                  | 25     |
| Devout               | Take 50 boons at shrines                  | 70     |
| Coin Purse           | Win 2000 gold in battle                   | 30     |
| Dragon's Hoard       | Win 15000 gold in battle                  | 80     |
| Giant Slayer         | Beat 5 bosses                             | 40     |
| Bane of Tyrants      | Beat 25 bosses                            | 120    |
| Full Gallery         | Beat every boss at least once (6)         | 100    |
| Dragonslayer         | Slay the Elder Dragon                     | 100    |
| Warrior's Glory      | Slay the Elder Dragon with a Warrior      | 50     |
| Mage's Glory         | Slay the Elder Dragon with a Mage         | 50     |
| Ranger's Glory       | Slay the Elder Dragon with a Ranger       | 50     |
| Warlock's Glory      | Slay the Elder Dragon with a Warlock      | 50     |
| Priest's Glory       | Slay the Elder Dragon with a Priest       | 50     |
| Knight's Glory       | Slay the Elder Dragon with a Knight       | 50     |
| Paladin's Glory      | Slay the Elder Dragon with a Paladin      | 50     |
| Death Knight's Glory | Slay the Elder Dragon with a Death Knight | 50     |
| Monk's Glory         | Slay the Elder Dragon with a Monk         | 50     |
| Beastmaster's Glory  | Slay the Elder Dragon with a Beastmaster  | 50     |
| Trial 1              | Slay the Elder Dragon on trial 1          | 80     |
| Trial 3              | Slay the Elder Dragon on trial 3          | 150    |
| Trial 5              | Slay the Elder Dragon on trial 5          | 250    |
| Trial 10             | Slay the Elder Dragon on trial 10         | 500    |

All of them together pay 2545 renown. "Win gold in battle" counts the gold battles give, not what you spend. A hero's Glory counts for every hero in the party when the dragon falls. The counts of foes, areas, chests, boons, gold, elites and events start from your first run after the notice board was added, while bosses beaten and dragons slain count from the beginning.

## Combat

Each round, everyone acts in order of speed. The strip at the left edge of the screen shows who is next. On their turn a hero can:

- **Attack** one enemy with their weapon.
- Use a **skill**, which usually costs MP.
- Use an **item**.
- **Defend**, which halves the damage they take until their next turn and restores some MP.

Before you confirm a skill or a target, a yellow number shows how much damage it will do.

The cursor starts on what each hero did last, and on the last enemy you picked.

### What enemies are about to do

Every enemy has decided its next turn in advance, and a small plate over its head shows it: what it strikes with, the damage it will do, any ailment it may cause, and the hero it is after (or ALL). The party window shows what that means for you: the HP each hero stands to lose blinks on their gauge, with the number beside it, and turns red if it would fell them.

The numbers follow everything you do. Defend, shield or protect the hero and the number falls, cover them with the Knight or draw the enemy with Provoke and the plate shows its new target, and weaken the enemy and it hits softer. An enemy never does more than it showed, unless something changes before its turn: enemies have no critical hits. Attacks can still be dodged.

| Plate               | What the enemy does                                                  |
| ------------------- | -------------------------------------------------------------------- |
| A number and a hero | Attacks that hero for that much                                      |
| A number and ALL    | Attacks the whole party                                              |
| A red plate         | The charged attack it prepared comes now, or a boss is about to rage |
| A red !             | Prepares a charged attack, which comes the turn after                |
| A green plate       | Heals or strengthens itself or its allies                            |
| A horn              | Calls another enemy to the battle                                    |
| A purse             | The attack also steals gold                                          |
| Two arrows          | Runs away with the gold it stole                                     |
| A gold star         | Loses its turn, because it is stunned or staggered                   |

### Weaknesses, guard and stagger

Every attack has a kind: blade, arrow, fire, ice, lightning, light or dark. Under each enemy is a number, its **guard**, followed by its weaknesses. A weakness shows as "?" until you have tried that kind on that type of enemy, and after that the game remembers it.

Hitting a weakness does 50% more damage and lowers the guard by 1. Some skills lower it by more, or without hitting a weakness. At 0 the enemy **staggers**: it loses its turn and takes 50% more damage. Attacks an enemy resists do half damage.

### Critical hits

Every attack of your heroes has a 5% chance to do 50% more damage. Some skills and equipment raise the chance. Enemies have no critical hits.

### Charged attacks

Some enemies prepare their strongest attack a turn ahead, and a message warns you. Defend, or stun, silence or stagger the enemy to cancel it, which also counts as a feat.

### Feats

Battles won well pay more gold. The feats you managed are shown on the victory screen, and their bonuses add up.

| Feat              | How                                                                          | Gold |
| ----------------- | ---------------------------------------------------------------------------- | ---- |
| Flawless          | No enemy took HP from anyone, with attacks or ailments                       | +50% |
| Last One Standing | Win with only one hero on their feet                                         | +40% |
| Cut Short         | Cancel a charged attack by stunning, silencing or staggering the enemy       | +25% |
| Guard Breaker     | Stagger every enemy in the battle                                            | +25% |
| Swift             | Win in one round, two against an elite, or six against a boss                | +15% |
| Overkill          | Fell an enemy with a blow that goes beyond its last HP by half of its max HP | +10% |

### Burst

The thin gold gauge under each hero's name fills when they land hits, find weaknesses, use support skills and take damage. It carries over between battles. When it is full, a star appears beside Skills, and the hero's signature move is first in the skill list. It costs no MP and empties the gauge.

### Statuses

Statuses last for a number of the affected unit's own turns. Bosses act twice a round, so theirs last twice as many turns.

| Status    | Turns | Effect                                                                     |
| --------- | ----- | -------------------------------------------------------------------------- |
| Poison    | 3     | Loses 8% of max HP each turn                                               |
| Burn      | 2     | Loses 10% of max HP each turn                                              |
| Chill     | 3     | Half speed                                                                 |
| Stun      | 1     | Loses its turn                                                             |
| Weaken    | 3     | Does 30% less damage                                                       |
| Expose    | 3     | Takes 30% more damage                                                      |
| Power     | 3     | Does 30% more damage                                                       |
| Protect   | 3     | Takes 35% less damage                                                      |
| Haste     | 3     | Acts sooner                                                                |
| Regen     | 3     | Regains 10% of max HP each turn                                            |
| Renew     | 3     | Regains HP each turn, as much as the Druid cast it with                    |
| Bloom     | 3     | Like Renew, and heals three times as much again when it ends               |
| Stoneskin | 1     | Takes 25% less damage (from the Shaman's Stone Totem)                      |
| Cover     | 3     | The Knight takes the single-target attacks meant for this hero             |
| Provoke   | 2     | Enemies' single-target attacks go for this hero, who takes 20% less damage |
| Curse     | 4     | Loses 6% of max HP each turn                                               |
| Silence   | 2     | Can't use skills, and loses an attack it was preparing                     |
| Shield    | 3     | A barrier takes the damage until it breaks                                 |
| Grace     | 3     | Can't be given ailments                                                    |

Poison, burn, curse and regen have a quarter of their effect on bosses. Poison, burn and curse can all drain a unit at once.

## Heroes and skills

There are twelve heroes. The Warrior, Mage and Ranger are in the guild from the start, and the others join it through the Guild Hall in town. You pick two at the start (party selection shows five at a time, left and right scroll), and at the first or second camp three other heroes from the guild offer to join, and you choose one as the third, at the party's level. Skills are learned at the level shown. The signature move, in bold, needs a full Burst gauge.

### Warrior

Strong and tough, with a sword (blade attacks). The Warrior heals by bracing: Defend also restores a fifth of their max HP. Rampage hits harder the more HP the Warrior has lost: two and a half times as hard at 0 HP.

| Skill            | Level | MP  | Target      | What it does                      |
| ---------------- | ----- | --- | ----------- | --------------------------------- |
| Heavy Strike     | 1     | 4   | One foe     | A crushing blow on one foe        |
| Provoke          | 2     | 4   | Self        | Draw every attack, and brace      |
| Whirlwind        | 3     | 8   | All foes    | Spin and slash at every foe       |
| Shatter          | 4     | 8   | One foe     | Breaks guard and exposes a foe    |
| Cleave           | 5     | 10  | One foe     | A mighty strike that splits armor |
| War Cry          | 6     | 14  | Whole party | The party hits harder for a while |
| Rampage          | 7     | 10  | One foe     | Hits harder the more HP you lack  |
| Quake            | 8     | 16  | All foes    | Shake all foes, may stun them     |
| Dragonfall       | 11    | 26  | One foe     | Leap high and break any guard     |
| **Titan Cleave** | Burst | 0   | One foe     | Smashes through any guard         |

### Mage

Spells of every element, healing and protection. The staff's basic attack is weak. The Mage knows the elements: hits on a weakness do 25% more damage, and Spectrum strikes with whatever element the foe is weak to.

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
| Spectrum     | 8     | 12  | One foe     | Strikes with the foe's weakness  |
| Renewal      | 9     | 28  | Whole party | Heal and cure the whole party    |
| Meteor       | 10    | 35  | All foes    | Bring a falling star down on all |
| **Starfall** | Burst | 0   | All foes    | Stars rain on every foe          |

### Ranger

Fast, with a bow (arrow attacks) and a knack for critical hits. Kill Shot does double damage to a foe below a third of its HP.

| Skill           | Level | MP  | Target      | What it does                       |
| --------------- | ----- | --- | ----------- | ---------------------------------- |
| Aimed Shot      | 1     | 4   | One foe     | A careful shot, often critical     |
| Volley          | 2     | 7   | All foes    | Loose arrows at every foe          |
| Venom Shot      | 3     | 6   | One foe     | A poisoned arrow for one foe       |
| First Aid       | 4     | 8   | One ally    | Bandage an ally, cures ailments    |
| Arrow Rain      | 5     | 14  | All foes    | A storm of arrows on all foes      |
| Tailwind        | 6     | 12  | Whole party | The party acts sooner for a while  |
| Pin Down        | 7     | 11  | One foe     | Slows a foe and breaks its guard   |
| Snipe           | 8     | 14  | One foe     | A deadly shot from afar            |
| Kill Shot       | 9     | 9   | One foe     | Double damage to foes below 1/3 HP |
| Star Arrow      | 11    | 26  | One foe     | An arrow of light through one foe  |
| **Eagle Storm** | Burst | 0   | All foes    | A critical hit on every foe        |

### Warlock

Frail, with dark spells that hurt a little at first and much more over time: curses that drain foes, ailments that weaken them, and Void, which tears harder at a foe for every ailment it has. The Ogre Chief, the Crimson Sage and the Fallen King resist dark, so the Warlock's curses do most of the work against them. The Warlock lives on what their poisons and curses take: each time one of them drains a foe, the Warlock regains 3% of what it drained. Epidemic passes a foe's ailments on to every other foe.

| Skill         | Level | MP  | Target   | What it does                    |
| ------------- | ----- | --- | -------- | ------------------------------- |
| Hexbolt       | 1     | 5   | One foe  | A bolt of dark that may curse   |
| Curse         | 2     | 5   | One foe  | Curse a foe to wither away      |
| Drain Life    | 3     | 8   | One foe  | Steal the life of one foe       |
| Enfeeble      | 4     | 7   | One foe  | Weaken a foe so it hits softer  |
| Plague        | 5     | 14  | All foes | Poison every foe                |
| Hush          | 6     | 10  | One foe  | Silence a foe and its spells    |
| Doom Mark     | 7     | 12  | One foe  | Mark a foe to take more damage  |
| Soul Rot      | 8     | 20  | All foes | Curse every foe                 |
| Epidemic      | 9     | 12  | One foe  | Spreads a foe's ailments to all |
| Void          | 10    | 24  | One foe  | Tears worse at each ailment     |
| **Black Sun** | Burst | 0   | All foes | Curses and tears at every foe   |

Drain Life heals the Warlock for half the damage it does.

### Priest

Heals, shields and blesses the party, and strikes with holy light. A shield takes the damage meant for a hero until it breaks or runs out after 3 turns. Atonement heals the most hurt ally for 60% of the damage it does.

| Skill        | Level | MP  | Target      | What it does                        |
| ------------ | ----- | --- | ----------- | ----------------------------------- |
| Smite        | 1     | 4   | One foe     | Strike a foe with holy light        |
| Heal         | 1     | 5   | One ally    | Close the wounds of one ally        |
| Ward         | 2     | 6   | One ally    | A shield that takes the blows       |
| Bless        | 3     | 6   | One ally    | An ally hits harder for a while     |
| Purify       | 4     | 10  | Whole party | Cure the party, ward off ailments   |
| Prayer       | 5     | 14  | Whole party | Heal the whole party                |
| Swiftness    | 6     | 7   | One ally    | An ally acts sooner for a while     |
| Sanctuary    | 7     | 18  | Whole party | Shield the whole party              |
| Resurrect    | 8     | 20  | Fallen ally | Bring a fallen ally back            |
| Holy         | 9     | 22  | All foes    | Searing light on every foe          |
| Atonement    | 10    | 10  | One foe     | Light that heals the most hurt ally |
| Benediction  | 11    | 30  | Whole party | Power and Protect for all           |
| **Daybreak** | Burst | 0   | Whole party | Heals, cures and shields the party  |

### Knight

The party's shield: the most HP, heavy armor and a sword (blade attacks). The Knight always takes 10% less damage. Cover puts the Cover status on an ally for 3 turns: the Knight takes every single-target attack meant for them, and a COVER! callout shows it. Taunt draws every attack to the Knight, and Shield Wall, Bulwark and Rally keep the whole party standing. Bulwark and Holdfast shield each hero for a part of the Knight's own max HP. Aegis Slam adds twice the Knight's defense to its damage.

| Skill        | Level | MP  | Target      | What it does                         |
| ------------ | ----- | --- | ----------- | ------------------------------------ |
| Shield Bash  | 1     | 4   | One foe     | A blow with the shield, may stun     |
| Cover        | 2     | 4   | One ally    | Take the blows meant for an ally     |
| Taunt        | 3     | 6   | Self        | Draw every attack and stand firm     |
| Shield Wall  | 4     | 10  | Whole party | The party takes less damage          |
| Lance Charge | 5     | 9   | One foe     | A charge that breaks guard           |
| Rally        | 6     | 12  | Whole party | Heal the party a little              |
| Fortress     | 7     | 8   | Self        | Stand fast and recover               |
| Bulwark      | 8     | 16  | Whole party | Shield the party with your armor     |
| Aegis Slam   | 9     | 8   | One foe     | Strike with the weight of your armor |
| Judgment     | 11    | 22  | One foe     | A mighty blow that may stun          |
| **Holdfast** | Burst | 0   | Whole party | Shields and protects the party       |

### Paladin

A holy warrior with a warhammer (blade attacks) whose strikes carry light. While the Paladin is in the party, every hero takes 12% less damage. Lay on Hands heals a third of an ally's max HP, Holy Shield's barrier grows with the Paladin's HP as well as their magic, and Hammer and Verdict stun and break guards. Holy Charge leaves the Paladin protected.

| Skill            | Level | MP  | Target      | What it does                        |
| ---------------- | ----- | --- | ----------- | ----------------------------------- |
| Holy Strike      | 1     | 4   | One foe     | A blade blessed with light          |
| Lay on Hands     | 2     | 6   | One ally    | Heal a third of an ally's HP        |
| Holy Shield      | 3     | 6   | One ally    | A holy shield on an ally            |
| Light Aura       | 4     | 10  | Whole party | The party recovers for a while      |
| Hammer           | 5     | 8   | One foe     | A holy hammer that may stun         |
| Consecrate       | 6     | 12  | All foes    | Holy light sears every foe          |
| Cleanse          | 7     | 8   | Whole party | Cure the party's ailments           |
| Avenging         | 8     | 12  | Self        | Hit harder and faster               |
| Holy Charge      | 9     | 12  | One foe     | A holy blow, then you are protected |
| Verdict          | 11    | 20  | One foe     | Holy judgment that breaks guard     |
| **Holy Avenger** | Burst | 0   | All foes    | Holy light breaks every guard       |

### Death Knight

Pays in blood: Blood Boil, Dark Pact and Obliterate cost a share of the Death Knight's max HP instead of MP. Paying never takes the last of it, and the cost shows in red in the skill list. Every hit heals the Death Knight for 15% of the damage it does, and Death Strike and Soul Reaper drink much more. Frost Strike, Plague and Howling Cold slow and poison foes. Blood Rite trades 15% of the Death Knight's max HP for 40 Burst.

| Skill            | Level | MP     | Target   | What it does                    |
| ---------------- | ----- | ------ | -------- | ------------------------------- |
| Death Strike     | 1     | 4      | One foe  | A dark blow that drinks life    |
| Frost Strike     | 2     | 5      | One foe  | An icy blow that slows a foe    |
| Blood Boil       | 3     | 10% HP | All foes | Pay blood to hurt every foe     |
| Plague           | 4     | 6      | One foe  | A rotten strike that poisons    |
| Dark Pact        | 5     | 15% HP | Self     | Trade blood for power and speed |
| Howling Cold     | 6     | 12     | All foes | Frost on every foe, may slow    |
| Icebound         | 7     | 8      | Self     | Armor of ice for a while        |
| Obliterate       | 8     | 12% HP | One foe  | A savage strike paid in blood   |
| Blood Rite       | 9     | 15% HP | Self     | Pay HP to fill your Burst gauge |
| Soul Reaper      | 11    | 18     | One foe  | Reaps more for every ailment    |
| **Soul Harvest** | Burst | 0      | All foes | Reaps every foe, drinking deep  |

### Monk

Fast and barehanded. The Monk's fists have no kind of their own, but the palms and kicks strike with lightning, fire and ice. Flurry, Whirl Kick, Fist Storm and Heaven Fist strike several times, one blow after another, and move on to another foe when the one struck falls; the message counts the blows and their damage. The Monk dodges 18% of attacks, and Inner Peace and Iron Skin keep them going without a healer. Each blow of Rising Fist is 30% stronger than the one before.

| Skill           | Level | MP  | Target   | What it does                      |
| --------------- | ----- | --- | -------- | --------------------------------- |
| Flurry          | 1     | 5   | One foe  | Three swift blows                 |
| Thunder Palm    | 2     | 5   | One foe  | A shocking palm, may stun         |
| Inner Peace     | 3     | 6   | Self     | Heal yourself and clear your mind |
| Pressure        | 4     | 7   | One foe  | Strike a weak spot, exposing it   |
| Dragon Kick     | 5     | 9   | One foe  | A blazing kick that may burn      |
| Iron Skin       | 6     | 8   | Self     | Toughen up and quicken your step  |
| Whirl Kick      | 7     | 14  | All foes | Two sweeping kicks at every foe   |
| Frost Palm      | 8     | 10  | One foe  | A freezing palm that slows        |
| Rising Fist     | 9     | 12  | One foe  | Four blows, each stronger         |
| Fist Storm      | 11    | 20  | One foe  | Six blows faster than the eye     |
| **Heaven Fist** | Burst | 0   | One foe  | Eight blows, any of them critical |

### Beastmaster

Fights beside Ash, a grey wolfhound who stands beside the Beastmaster in battle. After each of the Beastmaster's attacks and attack skills, Ash bites the same foe a little harder than the Beastmaster's own attack, and the skills that name "your hound" are done by Ash instead. Ash's bites fill the Beastmaster's Burst gauge. Foes can't attack Ash, and Ash keeps them off the Beastmaster, who takes 8% less damage. While the Beastmaster is down, Ash lies down too. Frenzy sends Ash at a random foe for each of its three bites. The Beastmaster's spear strikes as a blade.

| Skill            | Level | MP  | Target      | What it does                       |
| ---------------- | ----- | --- | ----------- | ---------------------------------- |
| Sic 'Em          | 1     | 4   | One foe     | Your hound mauls a foe             |
| Rend             | 2     | 5   | One foe     | A tearing strike that exposes      |
| Pack Howl        | 3     | 12  | Whole party | A howl that rallies the party      |
| Pounce           | 4     | 7   | One foe     | Your hound pins a foe down         |
| Lick Wounds      | 5     | 6   | One ally    | Your hound tends an ally's wounds  |
| Wild Hunt        | 6     | 12  | All foes    | Charge every foe together          |
| Hamstring        | 7     | 8   | One foe     | Your hound slows a foe             |
| Bond             | 8     | 12  | Self        | Hunt as one: hit hard, act fast    |
| Frenzy           | 9     | 10  | Random foes | Your hound bites three random foes |
| Feral Fury       | 11    | 18  | One foe     | Your hound's fiercest attack       |
| **Alpha Strike** | Burst | 0   | One foe     | Your hound tears through any guard |

### Shaman

Plants totems that work on their own, and calls down lightning and frost. A totem stands in front of the party, pulses once when it is planted and again as every round begins, for 3 rounds after the one it was planted in. The Shaman keeps two at a time: a new one replaces one of the same kind, or else the oldest. Totems take their strength from the Shaman's magic when they are planted, and keep working if the Shaman falls.

| Totem        | Each pulse                                                         |
| ------------ | ------------------------------------------------------------------ |
| Spring Totem | Heals every hero for 0.9 times the Shaman's magic                  |
| Storm Totem  | Strikes a random foe with lightning (1.4 times the Shaman's magic) |
| Mana Totem   | Every hero regains 8% of their max MP                              |
| Stone Totem  | Every hero takes 25% less damage until the next pulse (Stoneskin)  |

| Skill            | Level | MP  | Target      | What it does                             |
| ---------------- | ----- | --- | ----------- | ---------------------------------------- |
| Thunderbolt      | 1     | 4   | One foe     | Strike a foe with lightning              |
| Spring Totem     | 1     | 9   | Self        | A totem that heals the party             |
| Healing Wave     | 2     | 7   | One ally    | Close the wounds of one ally             |
| Storm Totem      | 3     | 8   | Self        | A totem that strikes foes                |
| Frost Shock      | 4     | 5   | One foe     | Frost that may slow a foe                |
| Stone Totem      | 5     | 10  | Self        | A totem that hardens the party           |
| Chain Bolt       | 6     | 14  | All foes    | Lightning leaps to every foe             |
| Mana Totem       | 7     | 4   | Self        | A totem that restores MP                 |
| Spirit Call      | 8     | 18  | Fallen ally | Call a fallen ally back                  |
| Totemic Call     | 9     | 10  | Self        | Your totems pulse and stand anew         |
| Thunderstorm     | 10    | 22  | All foes    | A storm on every foe, may stun           |
| Bloodlust        | 11    | 30  | Whole party | Haste and Power for all                  |
| **Spirit Storm** | Burst | 0   | All foes    | Lightning on all, and every totem pulses |

### Druid

Heals over time instead of all at once, and turns moonlight and roots on the foes. Renew heals the hero at the start of each of their next 3 turns. Bloom does the same, then opens when it ends and heals three times as much again. How much they heal is set by the Druid's magic when they are cast. Swiftmend heals at once everything that is left of a hero's Bloom (or else Renew) and ends it.

| Skill             | Level | MP  | Target      | What it does                           |
| ----------------- | ----- | --- | ----------- | -------------------------------------- |
| Moonfire          | 1     | 4   | One foe     | Moonlight that may burn a foe          |
| Rejuvenate        | 1     | 5   | One ally    | Heal an ally over three turns          |
| Entangle          | 2     | 5   | One foe     | Roots that slow a foe                  |
| Barkskin          | 3     | 7   | One ally    | Protect and Renew for an ally          |
| Lifebloom         | 4     | 8   | One ally    | Heals over time, then blooms           |
| Wild Growth       | 5     | 14  | Whole party | Renew the whole party                  |
| Swiftmend         | 6     | 8   | One ally    | All of a Renew or Bloom at once        |
| Tranquility       | 7     | 20  | Whole party | Heal and Renew the party               |
| Rebirth           | 8     | 18  | Fallen ally | A fallen ally rises, renewed           |
| Moonstorm         | 9     | 20  | All foes    | Moonlight on every foe                 |
| Overgrowth        | 10    | 24  | Whole party | Lifebloom on the whole party           |
| Ironbark          | 11    | 30  | Whole party | Protect and Renew for all              |
| **Verdant Bloom** | Burst | 0   | Whole party | Heals, cures and gives the party Bloom |

## Talents

Every hero has three paths of five talents. They get a talent point at level 2 and one every second level after that, about 7 by the time they reach the Elder Dragon, so you have to choose: one whole path and part of another, or a little of each. Each path is learned from the top. Spend the points on the third page of a hero's stats (world menu or camp, Party). A gold star marks heroes with points to spend, and the camp can give the points back.

### Warrior talents

| Path      | Order | Talent       | What it does                                             |
| --------- | ----- | ------------ | -------------------------------------------------------- |
| Guardian  | 1     | Thick Skin   | Take 10% less damage                                     |
| Guardian  | 2     | Challenge    | Defending also draws the attacks of every foe            |
| Guardian  | 3     | Riposte      | A 50% chance to strike back when a foe hits you up close |
| Guardian  | 4     | Last Stand   | Survive one deadly blow in every battle                  |
| Guardian  | 5     | Aegis        | The whole party takes 15% less damage                    |
| Berserker | 1     | Onslaught    | Each attack that lands adds 3% damage, up to 15%         |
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

| Path         | Order | Talent       | What it does                                         |
| ------------ | ----- | ------------ | ---------------------------------------------------- |
| Sharpshooter | 1     | Kill Zone    | Do 30% more damage to foes below a third of their HP |
| Sharpshooter | 2     | Weak Spot    | Do 20% more damage when hitting a weakness           |
| Sharpshooter | 3     | Deadeye      | Critical hits do far more damage                     |
| Sharpshooter | 4     | Thrill       | Critical hits fill your Burst gauge faster           |
| Sharpshooter | 5     | Double Shot  | A 30% chance to act again after an attack            |
| Trickster    | 1     | Head Start   | Start every battle with Haste                        |
| Trickster    | 2     | Toxins       | Your attacks have a 40% chance to poison             |
| Trickster    | 3     | Scavenger    | Find 40% more gold                                   |
| Trickster    | 4     | Opportunist  | Do 30% more damage to staggered or ailing foes       |
| Trickster    | 5     | Phantom      | A 25% chance to dodge any attack                     |
| Survivalist  | 1     | Know-how     | Items you use in battle are 50% stronger             |
| Survivalist  | 2     | Wild Heart   | Regain 5% of your HP every turn                      |
| Survivalist  | 3     | Big Game     | Do 25% more damage to foes above half HP             |
| Survivalist  | 4     | Deep Pockets | A 50% chance not to use up an item in battle         |
| Survivalist  | 5     | Ambush       | Every foe starts the battle exposed                  |

### Warlock talents

| Path       | Order | Talent       | What it does                                          |
| ---------- | ----- | ------------ | ----------------------------------------------------- |
| Affliction | 1     | Malice       | Ailments you cause drain 30% more                     |
| Affliction | 2     | Dread        | Your spells cause ailments more often                 |
| Affliction | 3     | Feast        | Do 25% more damage to ailing foes                     |
| Affliction | 4     | Contagion    | A felled foe's ailments spread to another             |
| Affliction | 5     | Blight       | Ailments you cause drain 50% more                     |
| Hexer      | 1     | Evil Eye     | Every foe starts the battle weakened                  |
| Hexer      | 2     | Long Shadow  | Ailments you cause last a turn longer                 |
| Hexer      | 3     | Soul Harvest | Felling a foe restores 10% of your MP                 |
| Hexer      | 4     | Dark Pact    | Do 20% more damage while below half HP                |
| Hexer      | 5     | Eclipse      | Start battles with the Burst gauge at least half full |
| Bloodbound | 1     | Leech        | Your attacks heal you for 15% of their damage         |
| Bloodbound | 2     | Shadow Step  | A 15% chance to dodge any attack                      |
| Bloodbound | 3     | Unholy Vigor | Regain 4% of your HP every turn                       |
| Bloodbound | 4     | Deathless    | Survive one deadly blow in every battle               |
| Bloodbound | 5     | Hunger       | A 30% chance to act again after an attack             |

### Priest talents

| Path     | Order | Talent       | What it does                                             |
| -------- | ----- | ------------ | -------------------------------------------------------- |
| Mercy    | 1     | Gentle Hands | Your healing is 30% stronger                             |
| Mercy    | 2     | Bulwark      | Your shields hold 40% more                               |
| Mercy    | 3     | Overflow     | Healing past full HP becomes a shield                    |
| Mercy    | 4     | Wellspring   | Regain 5% of your MP every turn                          |
| Mercy    | 5     | Miracle      | The first ally to fall in a battle gets back up instead  |
| Zeal     | 1     | Fervor       | Your blessings last a turn longer                        |
| Zeal     | 2     | Inspire      | Blessing an ally fills their Burst gauge                 |
| Zeal     | 3     | Herald       | The party starts every battle protected                  |
| Zeal     | 4     | Devotion     | Your skills cost 20% less MP                             |
| Zeal     | 5     | Crusade      | The party starts every battle with Power                 |
| Judgment | 1     | Holy Fire    | Your attacks have a 30% chance to burn                   |
| Judgment | 2     | Retribution  | A 40% chance to strike back when a foe hits you up close |
| Judgment | 3     | Radiance     | Hitting a weakness restores 5% of your MP                |
| Judgment | 4     | Zealot       | Do 25% more damage while above half MP                   |
| Judgment | 5     | Wrath        | Hitting a weakness wears down guard by 1 more            |

### Knight talents

| Path     | Order | Talent        | What it does                                             |
| -------- | ----- | ------------- | -------------------------------------------------------- |
| Bastion  | 1     | Plate Mastery | Take 8% less damage                                      |
| Bastion  | 2     | Stalwart      | Defending also gives Regen                               |
| Bastion  | 3     | Sentinel      | The party takes 5% less damage                           |
| Bastion  | 4     | Unbreakable   | Survive one deadly blow a battle                         |
| Bastion  | 5     | Iron Will     | Regain 5% of your HP every turn                          |
| Vanguard | 1     | Shield Weight | Half your defense adds to your physical damage           |
| Vanguard | 2     | Shield Slam   | Your stuns and ailments are 15% more likely              |
| Vanguard | 3     | Counterblow   | A 35% chance to strike back when a foe hits you up close |
| Vanguard | 4     | Breaker       | Hitting a weakness wears down guard by 1 more            |
| Vanguard | 5     | Juggernaut    | 25% more damage to foes above half HP                    |
| Oath     | 1     | Watchful      | Start every battle protected                             |
| Oath     | 2     | Steady Breath | Regain 4% of your MP every turn                          |
| Oath     | 3     | Resolve       | Your Burst gauge fills 30% faster                        |
| Oath     | 4     | Shield Oath   | Your shields hold 40% more                               |
| Oath     | 5     | Ever Ready    | Your Burst gauge starts battles 30% full                 |

### Paladin talents

| Path        | Order | Talent        | What it does                                             |
| ----------- | ----- | ------------- | -------------------------------------------------------- |
| Light       | 1     | Blessed Hands | Your healing is 25% stronger                             |
| Light       | 2     | Devotion      | Your skills cost 15% less MP                             |
| Light       | 3     | Beacon        | Healing past full HP becomes a shield                    |
| Light       | 4     | Dawn Grace    | The party starts every battle regenerating               |
| Light       | 5     | Martyr        | The first ally to fall in a battle gets back up instead  |
| Retribution | 1     | Holy Arms     | Your weapon strikes with light, and 5% harder            |
| Retribution | 2     | Sacred Edge   | 20% more damage when hitting a weakness                  |
| Retribution | 3     | Righteous     | Felling a foe restores 10% of your HP                    |
| Retribution | 4     | Crusader      | Critical hits are 10% more likely                        |
| Retribution | 5     | Final Verdict | 25% more damage to staggered or ailing foes              |
| Protection  | 1     | Faith Armor   | Take 10% less damage                                     |
| Protection  | 2     | Holy Bulwark  | Your shields hold 40% more                               |
| Protection  | 3     | Aura Mastery  | The party takes another 5% less damage                   |
| Protection  | 4     | Retaliate     | A 30% chance to strike back when a foe hits you up close |
| Protection  | 5     | Guardian      | Survive one deadly blow a battle                         |

### Death Knight talents

| Path   | Order | Talent        | What it does                                |
| ------ | ----- | ------------- | ------------------------------------------- |
| Blood  | 1     | Bloodlust     | Heal 6% more of the damage you deal         |
| Blood  | 2     | Iron Blood    | Blood skills cost 30% less HP               |
| Blood  | 3     | Vampiric      | Felling a foe restores 12% of your HP       |
| Blood  | 4     | Undying       | Survive one deadly blow a battle            |
| Blood  | 5     | Blood Frenzy  | Do 30% more damage while below half HP      |
| Frost  | 1     | Rime          | Your ailments are 15% more likely           |
| Frost  | 2     | Frozen Heart  | Every foe starts battles chilled            |
| Frost  | 3     | Shatter Ice   | 20% more damage when hitting a weakness     |
| Frost  | 4     | Icy Talons    | A 10% chance to act twice in a row          |
| Frost  | 5     | Deathchill    | 30% more damage to staggered or ailing foes |
| Unholy | 1     | Frostbite     | Do 25% more damage to chilled foes          |
| Unholy | 2     | Plaguebringer | Attacks have a 25% chance to poison         |
| Unholy | 3     | Festering     | Your ailments drain 50% more                |
| Unholy | 4     | Contagion     | A felled foe's ailments pass to another     |
| Unholy | 5     | Soul Feast    | Felling a foe restores 15% of your MP       |

### Monk talents

| Path   | Order | Talent       | What it does                                             |
| ------ | ----- | ------------ | -------------------------------------------------------- |
| Fist   | 1     | Crescendo    | Each blow of a combo is 10% stronger than the last       |
| Fist   | 2     | Combo        | Skills with several blows strike once more               |
| Fist   | 3     | Weak Point   | Hitting a weakness wears down guard by 1 more            |
| Fist   | 4     | Momentum     | A 12% chance to act twice in a row                       |
| Fist   | 5     | Perfect Form | Critical hits are 15% more likely                        |
| Wind   | 1     | Light Step   | Dodge 6% more of the attacks                             |
| Wind   | 2     | Counter      | A 35% chance to strike back when a foe hits you up close |
| Wind   | 3     | Flowing      | Defending also quickens you                              |
| Wind   | 4     | Gale         | Your Burst gauge fills 30% faster                        |
| Wind   | 5     | Untouchable  | Dodge another 8% of the attacks                          |
| Spirit | 1     | Meditation   | Regain 5% of your MP every turn                          |
| Spirit | 2     | Inner Fire   | Do 20% more damage while above half MP                   |
| Spirit | 3     | Chi Flow     | Start every battle regenerating                          |
| Spirit | 4     | Serenity     | Regain 4% of your HP every turn                          |
| Spirit | 5     | Enlightened  | Your Burst gauge starts battles 40% full                 |

### Beastmaster talents

| Path   | Order | Talent        | What it does                                               |
| ------ | ----- | ------------- | ---------------------------------------------------------- |
| Hound  | 1     | Well Fed      | Your hound bites 25% harder                                |
| Hound  | 2     | Pack Tactics  | A 25% chance your hound bites twice                        |
| Hound  | 3     | Savage Bite   | A 30% chance your hound's bites expose foes                |
| Hound  | 4     | Alpha         | Your hound bites another 35% harder                        |
| Hound  | 5     | Loyal Guard   | Your hound guards the party: everyone takes 5% less damage |
| Hunter | 1     | Tracker       | 20% more damage to foes above half HP                      |
| Hunter | 2     | Keen Eye      | Critical hits are 10% more likely                          |
| Hunter | 3     | Trapper       | Your ailments are 20% more likely                          |
| Hunter | 4     | Predator      | 25% more damage to staggered or ailing foes                |
| Hunter | 5     | Apex          | Felling a foe restores 10% of your HP                      |
| Wild   | 1     | Thick Hide    | Take 8% less damage                                        |
| Wild   | 2     | Wild Heart    | Regain 4% of your HP every turn                            |
| Wild   | 3     | Call of Pack  | Your Burst gauge fills 30% faster                          |
| Wild   | 4     | Feral Sense   | Dodge 8% of the attacks                                    |
| Wild   | 5     | Nature's Bond | The party starts every battle regenerating                 |

### Shaman talents

| Path         | Order | Talent           | What it does                                   |
| ------------ | ----- | ---------------- | ---------------------------------------------- |
| Earthcaller  | 1     | Carved Spirits   | Your totems are 30% stronger                   |
| Earthcaller  | 2     | Deep Roots       | Your totems stand a round longer               |
| Earthcaller  | 3     | Spirit Tide      | Regain 4% of your MP every turn                |
| Earthcaller  | 4     | Totem Circle     | Keep three totems instead of two               |
| Earthcaller  | 5     | Ancestral Ground | Every battle starts with a Spring Totem        |
| Stormcaller  | 1     | Overcharge       | Hitting a weakness does 25% more damage        |
| Stormcaller  | 2     | Static           | Your ailments are 15% more likely to take hold |
| Stormcaller  | 3     | Gathering Storm  | Skills that hit every foe do 20% more damage   |
| Stormcaller  | 4     | Conductor        | 10% more critical hits                         |
| Stormcaller  | 5     | Eye of the Storm | A 12% chance to act again right away           |
| Spiritwalker | 1     | Gentle Rain      | Your healing is 25% stronger                   |
| Spiritwalker | 2     | Spirit Link      | The party takes 6% less damage                 |
| Spiritwalker | 3     | Ancestral Vigor  | Regain 3% of your HP every turn                |
| Spiritwalker | 4     | Tide Caller      | Your skills cost 15% less MP                   |
| Spiritwalker | 5     | Spirit Guard     | Survive one deadly blow each battle            |

### Druid talents

| Path      | Order | Talent          | What it does                                  |
| --------- | ----- | --------------- | --------------------------------------------- |
| Grove     | 1     | Verdant         | Your heals over time are 30% stronger         |
| Grove     | 2     | Old Growth      | What you give lasts a turn longer             |
| Grove     | 3     | Cleansing Bloom | Your heals over time cure ailments            |
| Grove     | 4     | Wild Bloom      | Your blooms open 50% stronger                 |
| Grove     | 5     | Evergreen       | The party starts every battle renewed         |
| Wildheart | 1     | Thornhide       | A 35% chance to strike back when hit up close |
| Wildheart | 2     | Wild Venom      | Your attacks have a 30% chance to poison      |
| Wildheart | 3     | Moon Fury       | 20% more damage to foes with ailments         |
| Wildheart | 4     | Deep Rot        | Your ailments drain 30% more                  |
| Wildheart | 5     | Wild Echo       | A 12% chance to act again right away          |
| Ancient   | 1     | Barkhide        | You take 12% less damage                      |
| Ancient   | 2     | Regrowth        | Regain 4% of your HP every turn               |
| Ancient   | 3     | Kinship         | The party takes 6% less damage                |
| Ancient   | 4     | Serenity        | Your skills cost 20% less MP                  |
| Ancient   | 5     | Heartwood       | Survive one deadly blow each battle           |

## Items and equipment

Items come from chests, defeated enemies and the trader at the camp. "Found from" is how many areas into a run chests can start to hold them.

### Healing and support

The Camp Kit only works outside battle, and the Antidote and Phoenix Plume only in battle.

| Item          | Found from | What it does                   |
| ------------- | ---------- | ------------------------------ |
| Antidote      | Area 1     | Cures every ailment            |
| Phoenix Plume | Area 1     | Revives a fallen ally          |
| Potion        | Area 1     | Restores 40 HP                 |
| Elixir        | Area 1     | Restores 20 MP                 |
| Camp Kit      | Area 3     | Rest: restores the whole party |
| Hi-Potion     | Area 3     | Restores 120 HP                |
| Hi-Elixir     | Area 3     | Restores 60 MP                 |
| X-Potion      | Area 6     | Restores all HP                |
| Ambrosia      | Area 6     | Restores all HP and MP         |

### Battle items

These only work in battle. Thrown items do 12% more damage for every level of the hero who throws them.

| Item          | Found from | What it does                     |
| ------------- | ---------- | -------------------------------- |
| Poison Dart   | Area 1     | Poisons one foe                  |
| Fire Bomb     | Area 1     | Burns every foe                  |
| Frost Bomb    | Area 1     | Freezes every foe                |
| Burst Tonic   | Area 3     | Fills half an ally's Burst gauge |
| Haste Draught | Area 3     | The party speeds up              |
| Stone Tonic   | Area 3     | The party takes less damage      |
| Storm Jar     | Area 3     | Lightning strikes every foe      |
| War Drum      | Area 3     | The party hits harder            |
| Holy Water    | Area 6     | Light burns every foe            |

### Seeds

Rare. They raise a hero's stats permanently, and are used from the inventory.

| Item        | Found from | What it does         |
| ----------- | ---------- | -------------------- |
| Life Seed   | Area 1     | Max HP +12, for good |
| Spirit Seed | Area 1     | Max MP +8, for good  |
| Power Seed  | Area 3     | Damage +2, for good  |
| Swift Seed  | Area 3     | Speed +1, for good   |
| Wisdom Seed | Area 3     | Magic +2, for good   |

### Weapons

| Item            | Found from | What it does                          |
| --------------- | ---------- | ------------------------------------- |
| Hand Wraps      | Area 1     | Attack +3, speed +1                   |
| Hunting Bow     | Area 1     | Attack +3                             |
| Iron Sword      | Area 1     | Attack +4                             |
| Oak Staff       | Area 1     | Magic +3                              |
| Crystal Staff   | Area 3     | Magic +7                              |
| Flame Sword     | Area 3     | Attack +7, strikes with fire          |
| Frost Bow       | Area 3     | Attack +6, strikes with ice           |
| Longbow         | Area 3     | Attack +7                             |
| Steel Sword     | Area 3     | Attack +9                             |
| Venom Fang      | Area 3     | Attack +6, attacks may poison         |
| Ember Rod       | Area 3     | Magic +6, attacks may burn            |
| Thirsting Blade | Area 3     | Attack +7, heal 8% of damage dealt    |
| Archmage Staff  | Area 6     | Magic +13                             |
| Dawn Bow        | Area 6     | Attack +12, strikes with light        |
| Elven Bow       | Area 6     | Attack +13, Speed +3                  |
| Mythril Blade   | Area 6     | Attack +16                            |
| Storm Blade     | Area 6     | Attack +13, adds lightning            |
| Headsman Axe    | Area 6     | Attack +14, +30% to foes below 1/3 HP |
| Windrunner Bow  | Area 6     | Attack +11, 8% chance to act again    |

### Armor

| Item           | Found from | What it does                      |
| -------------- | ---------- | --------------------------------- |
| Chain Mail     | Area 1     | Defense +3                        |
| Leather Armor  | Area 1     | Defense +1, Speed +1              |
| Mage Robe      | Area 1     | Magic Defense +3                  |
| Flame Cloak    | Area 3     | DEF +3, M.Def +3, halves fire     |
| Frost Cloak    | Area 3     | DEF +3, M.Def +3, halves ice      |
| Iron Plate     | Area 3     | Defense +6                        |
| Thornmail      | Area 3     | DEF +5, 35% chance to strike back |
| Silk Robe      | Area 3     | M.Def +6, Defense +1              |
| Dragon Scale   | Area 6     | DEF +7, M.Def +6, halves fire     |
| Mythril Mail   | Area 6     | Defense +10, M.Def +2             |
| Sage Robe      | Area 6     | M.Def +10, Magic +3               |
| Stargazer Robe | Area 6     | M.Def +8, regain 4% MP a turn     |

### Accessories

Some accessories give a perk, the same as a talent's, for as long as they are worn.

| Item           | Found from | What it does                      |
| -------------- | ---------- | --------------------------------- |
| Focus Ring     | Area 1     | Magic +3                          |
| Power Ring     | Area 1     | Attack +3                         |
| Fox Charm      | Area 1     | Speed +2, dodge 8% of attacks     |
| Merchant Seal  | Area 1     | 30% more gold from battles        |
| Swift Boots    | Area 1     | Speed +4                          |
| Blood Garnet   | Area 3     | ATK +1, heal 6% of damage dealt   |
| Ember Heart    | Area 3     | Burst starts 35% full             |
| Hunter Totem   | Area 3     | ATK +2, felling a foe heals 8%    |
| Lucky Coin     | Area 3     | Critical hits +15%                |
| Mana Stone     | Area 3     | Magic +2, restores 3 MP a turn    |
| Purity Charm   | Area 3     | No poison, burn or chill          |
| Troll Band     | Area 3     | Defense +2, heals 5 HP a turn     |
| Thorn Bracer   | Area 3     | DEF +2, 30% chance to strike back |
| Hawk Eye       | Area 6     | Critical hits +25%, Speed +3      |
| Hero Medal     | Area 6     | Attack +6, Magic +6               |
| Sage Hourglass | Area 6     | SPD +2, 10% chance to act again   |
| Warding Lily   | Area 6     | M.Def +3, survive a deadly blow   |
| Chief's Belt   | Boss       | Attack +7, Defense +5             |
| Crimson Eye    | Boss       | Magic +10, 4 MP a turn            |
| Dragon Heart   | Boss       | ATK +9, MAG +9, 15 HP a turn      |
| Fallen Crown   | Boss       | ATK +8, MAG +8, no Weaken         |
| Heartwood      | Boss       | DEF +5, M.Def +5, 12 HP a turn    |
| Storm Feather  | Boss       | Speed +6, critical hits +15%      |

## Enemies and bosses

Any enemy can live in an area from the one listed on, and early types grow stronger to keep up with the others. HP is before it grows, which it does with every area. Skills marked (charged) are prepared a turn ahead.

A battle has one or two enemies in the first area, two until the fourth and two or three after that. Enemies with 150 HP or more in the table are big and take the room of one and a half: no more than two of them fight together, and when a battle only has room for two, a big one comes alone.

Some enemies fight in ways of their own:

- **Cutpurse**: Pilfer steals part of the party's gold (10 plus 15% of what it carries), and on its next turn the thief runs off with it, giving no XP, gold or loot. Beat it first, or stun, stagger or silence it to stop the escape, and the gold comes back with the rest of the battle's gold.
- **Shadow Wolf**: Call the Pack brings another Shadow Wolf into the battle, while it has had fewer than three foes. The others step aside to make room.
- **Magma Golem**: its molten skin has an even chance to burn a hero who strikes it up close (physical attacks that are not arrows). Spells and arrows are safe.

| Enemy         | From area | HP  | Weak to                | Resists          | Guard | Skills                                       |
| ------------- | --------- | --- | ---------------------- | ---------------- | ----- | -------------------------------------------- |
| Bat           | 1         | 35  | Arrow, Lightning, Ice  | -                | 2     | Bite                                         |
| Slime         | 1         | 45  | Fire, Arrow            | -                | 2     | Acid Slam                                    |
| Wolf          | 1         | 40  | Fire, Arrow            | -                | 2     | Rending Bite, Howl                           |
| Fire Wisp     | 2         | 60  | Ice, Blade             | Fire             | 2     | Ember                                        |
| Goblin        | 2         | 80  | Blade, Ice             | -                | 2     | Twin Slash                                   |
| Ogre          | 2         | 100 | Arrow, Fire            | -                | 3     | Smash (charged)                              |
| Viper         | 2         | 70  | Ice, Blade             | -                | 2     | Poison Fang, Coil Strike (charged)           |
| Cutpurse      | 3         | 70  | Arrow, Lightning       | -                | 2     | Pilfer, Dirty Trick                          |
| Frost Wisp    | 3         | 75  | Fire, Blade            | Ice              | 2     | Frost, Hailstorm                             |
| O. Dragon     | 3         | 175 | Ice, Arrow             | Fire             | 4     | Scorch, Inferno (charged)                    |
| Storm Hawk    | 3         | 85  | Arrow, Ice             | Lightning        | 3     | Talon Dive, Thunderclap                      |
| Dark Mage     | 4         | 125 | Light, Arrow, Blade    | Dark             | 3     | Shadow Bolt, Hex Storm, Dark Mending         |
| Treant        | 4         | 150 | Fire, Blade            | Ice              | 4     | Root Snare, Spore Cloud, Regrowth            |
| B. Dragon     | 5         | 240 | Lightning, Blade, Fire | Ice              | 5     | Frost Breath, Absolute Zero (charged)        |
| Golem         | 5         | 200 | Lightning, Ice         | Blade            | 5     | Rock Slam (charged), Harden                  |
| Shadow Wolf   | 5         | 85  | Light, Fire            | Dark             | 2     | Shadow Fang, Call the Pack                   |
| Black Knight  | 6         | 210 | Light, Lightning       | Blade, Dark      | 5     | Dark Slash, Shield Wall, Execution (charged) |
| Magma Golem   | 6         | 200 | Ice, Lightning         | Fire             | 5     | Lava Spray, Eruption (charged)               |
| Crystal Golem | 7         | 230 | Blade, Dark            | Light, Ice, Fire | 5     | Prism Beam, Refract, Crystal Slam (charged)  |

### Bosses

A boss guards the stairs of its lair, which stay closed until it is beaten. Five bosses can end the first two parts of a run: at the end of each, the camp offers the lairs of two you haven't beaten, and you choose which to face. The second boss you fight is far tougher than the first. The Elder Dragon ends the third part. After that, any of them can return. The HP shown is for the shortest and longest way there.

A boss acts twice a round. At half its HP it rages: it shakes off its ailments, restores its guard, hits harder and unlocks the skills marked (rage).

| Boss          | HP first  | HP second   | HP third    | Weak to                | Resists        | Guard | Skills                                                              | Always drops             |
| ------------- | --------- | ----------- | ----------- | ---------------------- | -------------- | ----- | ------------------------------------------------------------------- | ------------------------ |
| Ogre Chief    | 3015-4665 | 10080-16481 | -           | Arrow, Fire, Lightning | Dark           | 5     | Cleave, Skull Smash (charged), War Cry, Earthsplit (charged) (rage) | Chief's Belt, Hi-Potion  |
| Crimson Sage  | 2764-4276 | 9240-15107  | -           | Light, Blade, Ice      | Dark, Fire     | 6     | Fire Lance, Frost Ring, Hex, Barrier, Crimson Star (charged) (rage) | Crimson Eye, Hi-Elixir   |
| Storm Roc     | 2563-3965 | 8568-14009  | -           | Arrow, Ice             | Lightning      | 5     | Talon Rake, Thunderstorm, Tailwind, Skyfall (charged) (rage)        | Storm Feather, Hi-Potion |
| Forest Warden | 3015-4665 | 10080-16481 | -           | Fire, Blade            | Ice, Lightning | 6     | Root Snare, Spore Cloud, Regrowth, Wrath of Wood (charged) (rage)   | Heartwood, Hi-Elixir     |
| Fallen King   | 2060-3188 | 6888-11262  | -           | Light, Lightning       | Dark, Blade    | 6     | Royal Cleave, Dark Edict, Iron Will, Doom Blade (charged) (rage)    | Fallen Crown, Hi-Potion  |
| Elder Dragon  | -         | -           | 19248-32223 | Ice, Arrow, Dark       | Fire, Light    | 7     | Tail Sweep, Rend, Golden Breath (charged), Ancient Rite (rage)      | Dragon Heart, Ambrosia   |

## Gold and the camp

Enemies carry gold, more the further you get, and bosses carry 12 times as much. Between two areas the party rests at a camp, which restores half their HP and MP. Winning a battle also restores 10% of max MP. At the camp you can:

- **Party** and **Items**: the same pages as in the world menu.
- **Trade**: buy consumables, a few pieces of equipment and a seed. The equipment and the seed are different at every camp. Things sell for half their price. The town's Guild Prices make buying cheaper.
- **Forge**: upgrade a hero's weapon or armor, up to 10 times each. The first upgrade costs 60 gold, and each one after it 60 more than the last. A weapon upgrade gives +2 attack (+2 magic for the Mage, Warlock and Priest) and an armor upgrade +1 defense and +1 magic defense. Upgrades belong to the hero, so they stay when you change equipment.
- **Retrain**: forget a hero's talents and get the points back, for 30 gold and 10 more per level.
- **Boons**: see the boons the party has.
- **Campfire**: once at each camp, rest (another 20% of HP and MP), train (everyone gains 12% of a level's XP), forage (about 25 gold and 6 more per area) or meditate (Burst gauges fill by 30). The town's Fireside Tales make each of them half as strong again.
- **Travel**: choose the path to the next area.

There isn't enough gold for everything, so choose what your party needs most.

| Found from | Consumables | Equipment |
| ---------- | ----------- | --------- |
| Area 1     | 25 gold     | 70 gold   |
| Area 3     | 70 gold     | 240 gold  |
| Area 6     | 180 gold    | 700 gold  |

Seeds cost 260 gold, the Camp Kit 160 and the Phoenix Plume 60.

## Menus, saving and sound

- **World menu** (C): party, items, boons, bestiary, save, options and quit, and the party's gold. The party page leads to each hero's stats, skills and talents.
- **Bestiary**: every kind of foe met on this run, with its sprite, its HP, attack, speed, guard and XP this deep in the run, its skills, what it is immune to and what it drops. Under STRUCK BY are the seven kinds of attack: the ones the party has tried on it show whether it is weak (WEAK), resists (RESISTS) or neither (-), the others show a ?. Bosses are listed in red, and foes living in the current area are marked.
- **Saving**: the game saves after each victory, at shrines, when you reach the camp or leave it, when you quit and from the menu. Continue puts you back where you were, with the area as you left it. The save is deleted when the party falls. Saves from older versions go on as a run at the same depth, with some boons to make up for the ones they missed.
- **Sound**: all music and sound effects are made by the game itself, and the volumes are in the options.
- **Battle speed**: the options (from the title or the world menu) can make battles play twice as fast: every animation, pause and enemy turn. Choose 1x or 2x with left and right. Walking the map and the menus outside battle keep their speed.

## Where things are in the code

Everything is in `src/game/`. [CLAUDE.md](CLAUDE.md) describes the architecture in detail.

| What                          | Where                                |
| ----------------------------- | ------------------------------------ |
| Combat rules and numbers      | `combat.js`, `units.js`              |
| Battle flow and battle menus  | `scenes/battle.js`                   |
| Battle animations             | `battleAnimations.js`                |
| Skills and signature moves    | `skills/`                            |
| Items and equipment           | `items/`, `equipment.js`             |
| Enemies and bosses            | `units/enemies/`                     |
| Runs, areas, paths and bosses | `run.js`                             |
| Maps of the areas             | `mapgen.js`                          |
| What foes are about to do     | `intents.js`                         |
| Feats                         | `feats.js`                           |
| Boons and shrines             | `boons.js`, `scenes/boon.js`         |
| Bestiary                      | `scenes/bestiary.js`                 |
| Keepsakes                     | `legacy.js`                          |
| The town and renown           | `town.js`, `scenes/town.js`          |
| Bounties                      | `bounties.js`                        |
| Trials                        | `trials.js`                          |
| Enemy strength and levels     | `progression.js`                     |
| Talents                       | `talents.js`                         |
| Heroes and the hound          | `units/heroes/`, `pet.js`            |
| The Shaman's totems           | `totems.js`                          |
| Gold, prices and the forge    | `gold.js`                            |
| Camp and ending               | `scenes/camp.js`, `scenes/ending.js` |
| Loot                          | `loot.js`                            |
| Map                           | `scenes/world.js`                    |
| Pictures                      | `art/`, `art/pixel/`                 |
| Light, weather and effects    | `fx/`                                |
| Music and sound               | `audio/`                             |
| Saving                        | `save.js`                            |

## History

Newest first.

### 2027-01-01

- Two new healers, so the Priest is no longer the only one: the Shaman, whose totems heal, strike foes, restore MP or harden the party on their own every round, and the Druid, who heals over time with Renew and Bloom. Each has twelve skills, a Burst move and three talent paths, and joins through the Guild Hall (160 renown each)
- The town square fits twelve heroes, standing clear of the Training Yard
- A balance pass, measured over thousands of automatic runs. The bosses of the first two parts of a run have a little less HP and hit a little softer, and the Crimson Sage and Forest Warden have less HP while the Ogre Chief has more, so the first bosses are about equally hard. A bare town now wins about one run in five and a full town a bit under half
- The Shaman caught up with the other healers: its Spring Totem heals much more (0.9 times its magic instead of 0.55), the Storm Totem strikes harder (1.4 instead of 0.9), the Mana Totem restores 8% MP instead of 6% and Stoneskin takes off 25% instead of 15%. Healing Wave is learned at level 2 and heals more, Stone Totem at level 5 (Frost Shock moved to 4, Mana Totem to 7), Thunderbolt and Chain Bolt hit harder, and the Shaman has more MP
- Smaller class changes: the Druid's Moonfire, Rejuvenate, Lifebloom and Wild Growth are stronger, the Mage hits weaknesses 25% harder instead of 15% and has a stronger Fireball, the Paladin's party takes 12% less damage instead of 10%, the Death Knight heals for 15% of its damage instead of 12%, and the Warlock's Plague poisons less often (65% instead of 75%)
- Heroes really walk on the map now, instead of hopping in their battle stance: all twelve have a walk cycle of eight frames, with striding legs and trailing capes, hair and robes, and stand at ease when they stop
- The Guild Hall is repainted as pixel art to match the heroes: laid stone, slates and timber framing, a tall gable with the guild's star, a round tower and lamplight in the windows
- The whole town is repainted as pixel art in the Guild Hall's style: the market with its striped awning and its shelf of potions, bottles and jars, the Armory with its burning forge, the Training Yard's thatched shed, straw man and target, the notice board, the signpost and the plots. Hearthvale has a backdrop of its own, with a cobbled square, cottages, woods, snowy mountains and the old castle
- The rest of the game's art is repainted as pixel art to match the heroes. The battlefield is painted anew for each time of day and weather (day, golden afternoon, dusk, night, the abyss and rain), and the camp, the ending and the end of a run take place on it too. The title has a new castle under the moon, and the map has new ground, trees, bushes, flowers, chests, stairs, shrines and lanterns
- New, more detailed wolves, vipers, hawks, treants, golems and Black Knight, and with them the Storm Roc, the Forest Warden and the Fallen King, who now wears dark steel and a crown. Ash the hound is bigger, and stands where the other heroes don't hide it
- The golems are redesigned as colossi cut from stone, with a crested helm, heavy slabs for shoulders and glowing runes in the carvings. The Crystal Golem has crystals growing out of its shoulder, and the Magma Golem is charcoal rock with lava in its cracks
- Enemies show what they will do next: a plate over each one's head has its attack, the damage, and the hero it is after, and the party window shows the HP each hero stands to lose. Enemies no longer have critical hits, so they never do more than they showed, but they hit 7% harder
- Boons belong to six spirits (Ember, Frost, Storm, Grove, Shade and Stone) and come in three ranks, common, rare and epic. The camp shows whose shrines lie on each path, boons you have can be offered a rank higher, and gold buys other offers
- Fifteen pacts: boons that two spirits give together once the party has a boon from each
- Feats: battles won well (Flawless, Swift, Cut Short, Guard Breaker, Overkill, Last One Standing) give more gold
- Battles feel heavier: those struck are knocked back, strong hits shake the screen and have larger numbers, and critical hits, staggers, Burst moves and kills hold the battle still for a moment. The blow that wins the battle plays in slow motion
- The cursor in battle remembers each hero's last action and the last target, and the end of a run tells what felled the party
- Everything in town costs about 10% less (6210 renown in all instead of 6900), so the whole town is built after about twenty runs

### 2026-12-31

- A bestiary in the world menu: the foes met on this run, how strong they are this deep, and the weaknesses the party has found
- Three new foes with tricks of their own: the Cutpurse steals gold and runs off with it, the Shadow Wolf calls its pack into the battle, and the Magma Golem's molten skin burns heroes who strike it up close
- Wayside events: lanterns by the road mark nine kinds of encounters (a healing spring, a chained chest, a blood altar, a peddler, dice, an old veteran, an ember anvil, a lost traveler and a starlit pool), each a choice that trades HP, gold or a Potion for something else. A new kind of path, the Crossroads, has three of them
- Six more wayside events (a bandit camp, a caravan ambush, a cursed idol, a ruined library, a wounded knight and a wheel of fate). Some choices start a battle, and some lay a bane on the party: one of seven curses that last until a boss is beaten or an event washes them away
- Ten new boons, five of them with a price (Glass Blade, Iron Vow, Miser's Oath, Red Covenant, Thorned Crown), and weapons and armor with perks: Ember Rod, Thirsting Blade, Headsman Axe, Windrunner Bow, Thornmail and Stargazer Robe
- Elite foes: wilds and hunting grounds have a much tougher roaming foe, marked with a red star, that leaves a boon to choose when beaten
- The camp has a campfire: once at each camp, rest, train, forage or meditate
- A new skill for every hero: Rampage, Spectrum, Kill Shot, Epidemic, Atonement, Aegis Slam, Holy Charge, Blood Rite, Rising Fist and Frenzy, each with an effect of its own
- Seven plain "more damage" talents became talents of their own: Onslaught, Kill Zone, Holy Fire, Shield Weight, Holy Arms, Frostbite and Crescendo
- Eleven new items: accessories with perks (Fox Charm, Merchant Seal, Blood Garnet, Thorn Bracer, Ember Heart, Hunter Totem, Sage Hourglass, Warding Lily) and the Poison Dart, Haste Draught and Burst Tonic
- Four new town upgrades (Pathfinders, Shrine Keepers, Fireside Tales, Trophy Hunters) and two bounties (Champion Slayer, Curious Soul)
- Enemies and the second and third bosses are tougher, to make up for the new rewards. The Mage hits weaknesses 15% harder, Ash bites a little harder, and the Warlock regains 3% of what their ailments drain instead of 5%
- The Warrior regains a fifth of their max HP when defending, and the Warlock regains 5% of what their poisons and curses drain from foes. The Priest is no longer the only hero who keeps a party standing
- Rebalanced for a roguelike's rhythm, measured against Slay the Spire, Hades, Balatro, Monster Train, Into the Breach, Dead Cells, Risk of Rain 2 and FTL: the first win usually comes within the first few runs, building the whole town takes about twenty, and the share of runs won climbs from about one in five to about one in two on the way. Runs that fall mostly do so early and at bosses rather than in ordinary battles
- Every building and upgrade in town costs twice as much
- Big enemies (dragons, golems, treants and the Black Knight) take more room in a battle, so packs of three of them no longer wipe out healthy parties
- Enemies grow stronger faster from area to area, and bosses are tougher. The Elder Dragon has less HP but hits harder, so its fight is shorter. The Forest Warden and Crimson Sage are tougher, the Ogre Chief, Storm Roc and Fallen King softer, so every boss is about as hard as the others
- The trials get harder step by step: trial 2's foes do 5% more damage instead of 10%, and trial 10's bosses 10% more instead of 15%
- The Mage has more HP and magic, more MP each level and a stronger Fireball; the Ranger and Monk have more HP; the Paladin hits harder each level and shields the party a bit more; the Monk dodges more; Ash bites harder; the Knight takes a little more damage; the Priest has less HP and Heal and Prayer heal a bit less

### 2026-12-05

- Five new heroes who join through the Guild Hall: the Knight, a tank who covers allies; the Paladin, a holy warrior; the Death Knight, who pays for skills with blood; the Monk, whose skills strike several times; and the Beastmaster, who fights beside Ash the hound
- Party selection scrolls, five heroes at a time, and the town square fits ten heroes in two rows
- Hand Wraps, a new weapon for fighting barehanded
- Skills that strike several times count their blows and damage in the message
- Long hero names shrink to fit the battle's party window, and the statuses there sit beside the Burst gauge
- The Warrior is a "Heavy hitter" on the party cards
- A battle speed option: battles can play twice as fast
- Trials: after slaying the Elder Dragon, take on ten harder runs, one by one, each earning more renown
- The notice board in town, with 24 bounties that pay renown for goals over every run
- Eight new boons: Quick Wind, Frost Lily, Lucky Rabbit, Healer's Bell, Bat Fang, Spell Ink, Lion Heart and Twin Charm
- The town of Hearthvale: runs earn renown, which builds the Guild Hall's, Training Yard's, Armory's and Market's upgrades for every run after
- The Warlock and Priest join through the town's Guild Hall
- The end of a run returns to the town, and New Game starts there
- Seven new enemies: the Wolf, Viper, Storm Hawk, Treant, Golem, Black Knight and Crystal Golem
- Three new bosses, each with its own accessory: the Storm Roc (Storm Feather), the Forest Warden (Heartwood) and the Fallen King (Fallen Crown)
- At the end of the first two parts the camp offers two of the bosses not yet beaten, so each run meets different ones
- Two new heroes: the Warlock, with curses and dark magic, and the Priest, with healing, shields and blessings
- Four new statuses: Curse, Silence, Shield and Grace
- You choose the third hero at the camp, from the three you didn't pick
- The Ranger has more HP and grows stronger with each level
- Bosses and enemies are tougher, now that the party's blessings and shields are counted when balancing
- The game is a roguelike: runs through random areas instead of set floors, with paths to choose from and no way back when the party falls
- Newly made maps, boss lairs, shrines with 20 boons, and 6 keepsakes
- Talent points come every second level instead of every third, as runs are shorter
- Enemies get stronger faster, to match
- Talents: three paths for each hero
- Gold, and a camp between floors with a trader, a forge and retraining
- An ending: slay the Elder Dragon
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
