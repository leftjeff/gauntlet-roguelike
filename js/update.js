'use strict';

// ===== UPDATE STATE MACHINES =====
function updateTitle(dt) {
  titleBlink += dt;
  for (const code in keysJustPressed) {
    if (keysJustPressed[code]) {
      ensureAudio();
      gameState = 'charselect';
      joinedPlayers = [false, false, false, false];
      selectedClass = [0, 0, 0, 0];
      playSound('pickup');
      return;
    }
  }
}

function updateCharSelect(dt) {
  const readyPlayers = [];
  for (let i = 0; i < 4; i++) {
    const ctrl = CONTROLS[i];
    if (!joinedPlayers[i]) {
      if (justPressed(ctrl.attack)) {
        joinedPlayers[i] = true;
        playSound('pickup');
      }
    } else {
      if (justPressed(ctrl.left)) {
        selectedClass[i] = (selectedClass[i] + CLASS_KEYS.length - 1) % CLASS_KEYS.length;
        playSound('hit');
      }
      if (justPressed(ctrl.right)) {
        selectedClass[i] = (selectedClass[i] + 1) % CLASS_KEYS.length;
        playSound('hit');
      }
      readyPlayers.push(i);
    }
  }
  if (readyPlayers.length > 0) {
    const allReady = readyPlayers.every(i => keys[CONTROLS[i].attack]);
    if (allReady) {
      startGame(readyPlayers);
    }
  }
}

function startGame(playerIndices) {
  floor = 1;
  enemiesKilledTotal = 0;
  goldCollectedTotal = 0;
  deathEntity = null;
  deathSpawnTimer = 0;
  generateMap();
  spawnItems();
  spawnEnemies();
  players = [];
  for (const i of playerIndices) {
    players.push(createPlayer(i, CLASS_KEYS[selectedClass[i]]));
  }
  playersAtExit.clear();
  projectiles = [];
  particles = [];
  warnings = [];
  distanceMaps = [];
  distanceMapTimer = 0;
  gameState = 'playing';
  playSound('exit');
}

function updatePlaying(dt) {
  if (shakeTime > 0) shakeTime -= dt;
  if (shakeTime <= 0) shakeMag = 0;
  if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 2);
  updateDamageNumbers(dt);
  if (hitStopTimer > 0) {
    hitStopTimer -= dt;
    updateCamera();
    return;
  }
  updatePlayers(dt);
  distanceMapTimer -= dt;
  if (distanceMapTimer <= 0) {
    updateDistanceMaps();
    distanceMapTimer = 0.25;
  }
  updateEnemies(dt);
  updateGenerators(dt);
  updateProjectiles(dt);
  updateParticles(dt);
  updateDeathEntity(dt);
  updateWarnings(dt);
  updateCamera();
  checkExit();
  checkGameOver();
}

function updateShop(dt) {
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p.alive) continue;
    const ctrl = CONTROLS[p.index];
    const cols = 4;
    const maxItems = shopItems.length;
    if (justPressed(ctrl.right)) {
      shopCursors[i] = (shopCursors[i] + 1) % maxItems;
      playSound('hit');
    }
    if (justPressed(ctrl.left)) {
      shopCursors[i] = (shopCursors[i] + maxItems - 1) % maxItems;
      playSound('hit');
    }
    if (justPressed(ctrl.down)) {
      shopCursors[i] = Math.min(maxItems - 1, shopCursors[i] + cols);
      playSound('hit');
    }
    if (justPressed(ctrl.up)) {
      shopCursors[i] = Math.max(0, shopCursors[i] - cols);
      playSound('hit');
    }
    if (justPressed(ctrl.attack)) {
      const si = shopCursors[i];
      const item = shopItems[si];
      if (!item.bought[i] && p.gold >= item.cost) {
        p.gold -= item.cost;
        item.bought[i] = true;
        playSound('buy');
        if (item.type === 'food') {
          p.hp = Math.min(p.maxHp, p.hp + item.bonus);
        } else if (item.type === 'potion') {
          p.hp = p.maxHp;
        } else {
          applyLoot(p, item);
        }
      }
    }
    if (justPressed(ctrl.special)) {
      advanceFloor();
      return;
    }
  }
}

function updateLootScreen(dt) {
  for (const code in keysJustPressed) {
    if (keysJustPressed[code]) {
      generateShop();
      shopCursors = [0, 0, 0, 0];
      gameState = 'shop';
      return;
    }
  }
}

function updateGameOver(dt) {
  for (const code in keysJustPressed) {
    if (keysJustPressed[code]) {
      gameState = 'title';
      return;
    }
  }
}
