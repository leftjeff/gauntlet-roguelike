# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the game

No build step, no dependencies. Serve the directory and open in a browser:

```
python3 -m http.server 8000
# or: npx --yes http-server -p 8000
```

`file://` opening of `index.html` also works in most browsers. There is no test suite, no linter, no package.json — the only "build" is the browser parsing the script tags in `index.html`.

## Architecture essentials

### Script tags, not modules

Every file in `js/` is loaded as a classic `<script>` in `index.html` in a specific order (see the tag list). There are no `import`/`export` statements and no bundler. Every top-level `let`/`const`/`function` becomes a global. When adding a new file, you must register it in `index.html` *after* its dependencies.

Load order matters: `constants.js` and `state.js` come first because they define the globals every other file reads and mutates. `main.js` is last because it calls into everything.

### Shared mutable state

`state.js` holds the entire game's mutable state as top-level `let` bindings (`gameState`, `players`, `enemies`, `projectiles`, `items`, `map`, `cameraX/Y`, etc.). Every module reads and writes these globals directly. There is no encapsulation — treat `state.js` as the schema for the world.

`constants.js` holds immutable config: `TILE`, `MAP_W/H`, `CLASS_DEFS`, `CLASS_KEYS`, control maps, rarity tables, spawn caps.

### Game-state state machine

`main.js` is a trivial `requestAnimationFrame` loop that dispatches on `gameState` twice per frame — once for update, once for render. States: `title`, `charselect`, `playing`, `shop`, `lootscreen`, `gameover`. Each has an `update<State>` and `render<State>` function (e.g. `updatePlaying` in `update.js`, `renderGameplay` in `render.js`). Adding a new state means adding both halves and a case in both switches in `main.js`.

### Where gameplay logic lives

- `update.js` — orchestrates a `playing`-frame tick (calls into combat/enemies/projectiles/particles/pathfinding).
- `combat.js` — player attacks, damage application, knockback, class specials.
- `enemies.js` — per-enemy AI, including generator spawn logic and the Death entity stalker.
- `entities.js` — factories: `createEnemy`, `createPlayer`, `spawnEnemies`, item spawns. Per-floor difficulty scaling (`diffMult`) lives here.
- `pathfinding.js` — BFS distance maps; refreshed on a timer (`distanceMapTimer`), not every frame.
- `map.js` — dungeon gen (rooms + corridors), picks `exitPos`.
- `render.js` — ~49KB, handles *all* drawing for every state. Largest file; expect to work here often.

### Input model

`input.js` tracks `keysDown` and `keysJustPressed`. Every tick, `main.js` calls `clearJustPressed()` *after* update+render. Four player control maps live in `constants.js` (`CONTROLS`). To add a new control, add it to the right player's entry there.

### Floor progression

All living players must stand on `exitPos` simultaneously to advance (tracked in `playersAtExit`). `gameflow.js` handles the floor-exit → lootscreen → shop → next-floor transition. `floor` is the depth counter; difficulty scales from it.

## Extending the game

The README's "Adding a new class" and "Adding a new enemy type" sections are authoritative — follow those checklists. The common trap is forgetting the render.js half.

## Tuning

Most knobs are in `constants.js` (`TILE`, `MAP_W/H`, `GEN_GLOBAL_CAP`, `GEN_CONCURRENT_CAP`, `CLASS_DEFS`) or in the `base` object inside `createEnemy` in `entities.js`. Per-floor scaling multiplier `diffMult` is computed in `entities.js`.
