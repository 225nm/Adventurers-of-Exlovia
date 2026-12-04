# Notes: combat, items and skills expansion

Work in progress, paused on 2026-12-04. Delete this file when the list is done.

## State

The new battle system, skills, items and menus are written and lint is clean. One scripted battle (9 hero turns, floor 5, level 9 party) played without errors: skill lists, items, Defend and party healing. **Nobody has looked at how it looks yet, and nothing outside battle has been run since it changed.**

How it works:

- `src/game/combat.js`: attack kinds (`KINDS`), statuses (`STATUSES`), damage factors, and `itemAction`, which turns an item into a skill for use in battle.
- Enemies have `weak`, `resist` and `guard`. Hitting a weakness does 1.5x damage and lowers the guard. At 0 the enemy is staggered: it loses a turn and takes 1.5x damage. Weaknesses show as "?" until the party has tried that kind (`bestiary` in the registry, saved).
- Statuses count down at the start of the unit's own turn.
- Enemy skills with `charge` are announced a turn ahead.
- Skills can have `inflict`, `breaks`, `crit`, `gives`, `heal`, `healPart`, `cures` and `revive`, the type `support`, and the targets `all`, `party`, `self`, `ally` and `fallen`.
- Items with `use: 'battle'` or `use: 'world'` only work there. `items/useItem.js` applies items outside battle.
- Equipment has a third slot, `accessory`. The save version is 5.

## To do

### Check in the game

- [ ] Battle screen: turn order strip (are the portraits cropped right?), status icons, two-line messages fitting the message box, list scrolling
- [ ] Backing out of ally targeting
- [ ] Reviving a fallen hero, whose sprite went through the dissolve effect
- [ ] Inventory: scrolling, battle-only items, Camp Kit (whole party), seeds, equipping accessories
- [ ] Stats screen: accessory and critical lines, scrolling skills page, support skills
- [ ] Loading a save from before version 5

### Known problems

- [ ] New Game doesn't reset `bestiary` (set it to `{}` where `partyselect.js` resets `floor`), so weaknesses found in an earlier run stay known
- [ ] In `battle.js`, `PartyStatus.refresh` has the comment about status icons on its `return` line; it belongs below it

### Balance

- [ ] Heroes may hit too hard: a level 9 Ranger's Snipe did 131 of a floor 5 blue dragon's 198 HP. Plan: run sped-up automatic battles at several floors

### Bosses (not started)

- [ ] A boss guards the stairs on every 5th floor, and the stairs stay closed until it is beaten
- [ ] Recolored ogre, dark mage and dragon, drawn at 4 screen pixels per sprite pixel (2 on the map)
- [ ] `boss` both as a static on the enemy class and in its `stats`; keep bosses out of `Progression.enemyPool`. `battle.js` already supports them: they fight alone and act twice a round
- [ ] They drop the tier 9 accessories (Chief's Belt, Crimson Eye, Dragon Heart), which can't be found yet
- [ ] Maybe a boss song

### Finish

- [ ] Compare `npm test` with the 7 failures and 22 passes from before this work
- [ ] Update `CLAUDE.md`: combat, items, skills, menus, save version
