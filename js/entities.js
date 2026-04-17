'use strict';

// ===== SPAWN ITEMS & ENEMIES =====
function spawnItems() {
  items = [];
  for (const room of rooms) {
    const count = room.isTreasure ? 5 + Math.floor(Math.random() * 4) : 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const ix = room.x + 1 + Math.floor(Math.random() * Math.max(1, room.w - 2));
      const iy = room.y + 1 + Math.floor(Math.random() * Math.max(1, room.h - 2));
      if (!isWalkable(ix, iy)) continue;
      const roll = Math.random();
      if (roll < 0.25) items.push({ x: ix * TILE + TILE/2, y: iy * TILE + TILE/2, type: 'food', collected: false });
      else if (roll < 0.38) items.push({ x: ix * TILE + TILE/2, y: iy * TILE + TILE/2, type: 'key', collected: false });
      else if (roll < 0.55) items.push({ x: ix * TILE + TILE/2, y: iy * TILE + TILE/2, type: 'gold', value: 10 + Math.floor(Math.random() * 20 + floor * 5), collected: false });
      else if (roll < 0.65) items.push({ x: ix * TILE + TILE/2, y: iy * TILE + TILE/2, type: 'potion', collected: false });
      else {
        const loot = generateLoot(ix * TILE + TILE/2, iy * TILE + TILE/2, floor);
        items.push(loot);
      }
    }
  }
}

function spawnEnemies() {
  enemies = [];
  generators = [];
  const diffMult = 1 + (floor - 1) * 0.3;
  for (let ri = 1; ri < rooms.length; ri++) {
    const room = rooms[ri];
    const cx = room.x + Math.floor(room.w / 2);
    const cy = room.y + Math.floor(room.h / 2);
    const enemyCount = Math.floor((2 + Math.random() * 3) * diffMult);
    for (let i = 0; i < enemyCount; i++) {
      const ex = room.x + 1 + Math.floor(Math.random() * Math.max(1, room.w - 2));
      const ey = room.y + 1 + Math.floor(Math.random() * Math.max(1, room.h - 2));
      if (!isWalkable(ex, ey)) continue;
      const roll = Math.random();
      let etype;
      if (roll < 0.35) etype = 'grunt';
      else if (roll < 0.55) etype = 'ghost';
      else if (roll < 0.7) etype = 'demon';
      else if (roll < 0.85) etype = 'sorcerer';
      else etype = 'lobber';
      enemies.push(createEnemy(etype, ex * TILE + TILE/2, ey * TILE + TILE/2));
    }
    if (Math.random() < 0.5 + floor * 0.05) {
      const gx = cx * TILE + TILE/2;
      const gy = cy * TILE + TILE/2;
      const gtype = Math.random() < 0.5 ? 'grunt' : (Math.random() < 0.6 ? 'ghost' : 'demon');
      generators.push({
        x: gx, y: gy, hp: 80 + floor * 20, maxHp: 80 + floor * 20,
        spawnType: gtype, spawnTimer: 0, spawnRate: Math.max(1500, 4000 - floor * 200),
        maxSpawned: 4 + floor, spawned: 0, aliveChildren: 0, hitFlash: 0
      });
    }
  }
}

function createEnemy(type, x, y) {
  const diffMult = 1 + (floor - 1) * 0.25;
  const base = {
    grunt: { hp: 30, speed: 60, damage: 8, color: '#a65', darkColor: '#743', size: 10, xp: 10, attackRange: 24, attackRate: 1000, shootsProjectile: false, phaseWalls: false, canTeleport: false },
    ghost: { hp: 20, speed: 70, damage: 6, color: '#aaf', darkColor: '#77a', size: 9, xp: 15, attackRange: 24, attackRate: 1200, shootsProjectile: false, phaseWalls: true, canTeleport: false },
    demon: { hp: 60, speed: 50, damage: 15, color: '#f44', darkColor: '#a22', size: 12, xp: 25, attackRange: 150, attackRate: 2000, shootsProjectile: true, phaseWalls: false, canTeleport: false },
    sorcerer: { hp: 40, speed: 55, damage: 12, color: '#d4f', darkColor: '#a2c', size: 10, xp: 30, attackRange: 140, attackRate: 2500, shootsProjectile: true, phaseWalls: false, canTeleport: true, teleportRate: 4000 },
    lobber: { hp: 35, speed: 45, damage: 10, color: '#fa4', darkColor: '#c72', size: 11, xp: 20, attackRange: 120, attackRate: 2200, shootsProjectile: true, isLobber: true, phaseWalls: false, canTeleport: false }
  };
  const b = base[type];
  return {
    type, x, y, hp: Math.round(b.hp * diffMult), maxHp: Math.round(b.hp * diffMult),
    speed: b.speed, damage: Math.round(b.damage * diffMult), color: b.color, darkColor: b.darkColor,
    size: b.size, xp: b.xp, attackRange: b.attackRange, attackRate: b.attackRate,
    attackTimer: Math.random() * b.attackRate, shootsProjectile: b.shootsProjectile,
    phaseWalls: b.phaseWalls, canTeleport: b.canTeleport, teleportTimer: 0,
    teleportRate: b.teleportRate || 5000, isLobber: b.isLobber || false, dead: false, hitFlash: 0,
    knockX: 0, knockY: 0, walkPhase: Math.random() * Math.PI * 2
  };
}

// ===== PLAYER CREATION =====
function createPlayer(index, classKey) {
  const def = CLASS_DEFS[classKey];
  const spawnRoom = rooms[0];
  const offsets = [[-1,-1],[1,-1],[-1,1],[1,1]];
  const ox = offsets[index][0], oy = offsets[index][1];
  return {
    index, classKey, className: def.name, subtitle: def.subtitle,
    x: (spawnRoom.x + Math.floor(spawnRoom.w/2) + ox) * TILE + TILE/2,
    y: (spawnRoom.y + Math.floor(spawnRoom.h/2) + oy) * TILE + TILE/2,
    hp: def.hp, maxHp: def.maxHp, speed: def.speed,
    damage: def.damage, armor: def.armor, range: def.range,
    attackType: def.attackType, color: def.color, darkColor: def.darkColor,
    attackTimer: 0, attackRate: def.attackType === 'melee' ? 400 : 300,
    specialCooldown: def.specialCooldown, specialTimer: 0,
    special: def.special,
    keys: 0, gold: 0, score: 0, alive: true,
    facingX: 0, facingY: 1,
    hitFlash: 0,
    shieldBlock: false, shieldBlockTimer: 0,
    rapidShotTimer: 0,
    equipment: { weapon: null, armor: null, boots: null, ring: null },
    lootCollected: [],
    enemiesKilled: 0,
    drainWarnTimer: 0,
    invulnTimer: 0,
    lastTrapTile: -1, trapCooldown: 0,
    walkPhase: 0, moving: false,
    attackAnim: 0
  };
}

function respawnPlayers() {
  const spawnRoom = rooms[0];
  const offsets = [[-1,-1],[1,-1],[-1,1],[1,1]];
  for (const p of players) {
    if (!p.alive) continue;
    const ox = offsets[p.index][0], oy = offsets[p.index][1];
    p.x = (spawnRoom.x + Math.floor(spawnRoom.w/2) + ox) * TILE + TILE/2;
    p.y = (spawnRoom.y + Math.floor(spawnRoom.h/2) + oy) * TILE + TILE/2;
  }
}
