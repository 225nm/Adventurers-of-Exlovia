# Adventurers of Exlovia
<img width="640" height="369" alt="titleScreen" src="https://github.com/user-attachments/assets/1af8a807-bfa3-44c1-b767-a7956b1712f8" />


# Description
This project was made as a first year student at LNU as part of a course in Software development.

This is a turn-based roleplaying game built using Phaser initially following this tutorial: https://gamedevacademy.org/how-to-create-a-turn-based-rpg-game-in-phaser-3-part-1/. The game is drawn at 1920x1080 in an HD-2D style: hand-placed pixel art heroes and monsters (see `src/game/art/pixel/`) in a painted, lit world. All art is original: the backdrops and map scenery are paintings written as SVG in code (see `src/game/art/paintings/`), and the map's ground, the menus, the logo and the lighting effects are drawn in code too. The only third-party assets are the Cinzel and Nunito fonts, used under the SIL Open Font License (see `public/assets/CREDITS.md`). Code not written by me is publicly sourced and freely usable, or otherwise properly credited. This project features AI-generated code from Gemini and Claude (Claude Code) as well as autocompletion by Copilot in VScode. This game was built as part of a course in LNU and migrated from Gitlab.

## Installation

[Node.js](https://nodejs.org) is required to install dependencies and run scripts via `npm`.

Clone the project.
To launch the game initially open a terminal and run the command "npm i". Then run the commande "npm run dev". Open your browser and go to "localhost:8080" or any other address specified in the terminal output. To move the character use the arrow keys, press Z to confirm, X to return and C to open the menu.

## Available Commands

| Command            | Description                                    |
| ------------------ | ---------------------------------------------- |
| `npm install`      | Install project dependencies                   |
| `npm run dev`      | Launch a development web server                |
| `npm run build`    | Create a production build in the `dist` folder |
| `npm run lint`     | Look for linting errors                        |
| `npm run lint:fix` | Fix linting errors                             |

# Visuals

[Gif](https://i.imgur.com/BEnppsw.gif)

# Project status

Currently under development. V.0.5.0 was the final release for the 1DV613 course, Mjukvaruutvecklingsprojekt, and development has continued since.

Everything in the game is described in [DOCUMENTATION.md](DOCUMENTATION.md). The game currently features:

- Ten hero classes (Warrior, Mage, Ranger, Warlock, Priest, Knight, Paladin, Death Knight, Monk and Beastmaster, who fights beside a hound): pick two to start, and choose a third who joins along the way
- Roguelike runs through randomly generated areas, with paths to choose from, shrines that grant boons, and no way back when the party falls
- Keepsakes that are unlocked by your runs and help you on the next one
- A town between runs, built up with the renown each run earns: unlock seven more heroes, train lasting perks for every hero, and set out with gear, supplies and gold
- Bounties on the town's notice board for goals across all your runs, and ten trials of rising difficulty once the Elder Dragon falls
- Sixteen enemy types that appear as you go deeper, each with their own skills, weaknesses and drops, and six bosses in lairs of their own
- Turn-based combat with weaknesses, status effects, items, signature moves, and battle animations and effects
- An equipment system with weapons, armor and accessories in three tiers, found in chests and dropped by enemies
- Leveling up, and a run that saves itself so you can continue later
- Three talent paths for each hero, and gold to spend at a camp between areas on supplies, upgrades and retraining
- An ending, once the Elder Dragon has fallen, with endless areas after it
- Synthesized music and sound effects, and an options menu with volume controls
- Original pixel art for all characters, enemies, tiles and backgrounds

Still missing or unfinished:

- Balancing has mostly been tested with simulated battles
- Classes can't be switched and skills can't be mixed between classes
- Equipment can be swapped but not unequipped
