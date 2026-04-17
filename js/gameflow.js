'use strict';

// ===== EXIT / FLOOR TRANSITION =====
function checkExit() {
  const livingPlayers = players.filter(p => p.alive);
  if (livingPlayers.length === 0) return;
  const allAtExit = livingPlayers.every(p => playersAtExit.has(p.index));
  if (allAtExit && livingPlayers.length > 0) {
    playSound('exit');
    gameState = 'lootscreen';
    lootSummary = [];
    for (const p of players) {
      if (p.alive) {
        lootSummary.push({ name: p.className, loot: p.lootCollected.slice(-5), score: p.score });
        p.lootCollected = [];
      }
    }
  }
}

function advanceFloor() {
  floor++;
  deathEntity = null;
  deathSpawnTimer = 0;
  playersAtExit.clear();
  projectiles = [];
  particles = [];
  generateMap();
  spawnItems();
  spawnEnemies();
  respawnPlayers();
  distanceMaps = [];
  distanceMapTimer = 0;
  gameState = 'playing';
}

// ===== GAME OVER CHECK =====
function checkGameOver() {
  const livingPlayers = players.filter(p => p.alive);
  if (livingPlayers.length === 0 && players.length > 0) {
    gameState = 'gameover';
    gameOverStats = {
      floor,
      enemiesKilled: enemiesKilledTotal,
      goldCollected: goldCollectedTotal,
      players: players.map(p => ({
        name: p.className, score: p.score, enemiesKilled: p.enemiesKilled, gold: p.gold
      }))
    };
  }
}

// ===== CAMERA =====
function updateCamera() {
  const livingPlayers = players.filter(p => p.alive);
  if (livingPlayers.length === 0) return;
  let cx = 0, cy = 0;
  for (const p of livingPlayers) { cx += p.x; cy += p.y; }
  cx /= livingPlayers.length;
  cy /= livingPlayers.length;
  const targetX = cx - W / 2;
  const targetY = cy - H / 2;
  cameraX += (targetX - cameraX) * 0.08;
  cameraY += (targetY - cameraY) * 0.08;
  cameraX = Math.max(0, Math.min(MAP_W * TILE - W, cameraX));
  cameraY = Math.max(0, Math.min(MAP_H * TILE - H, cameraY));
}
