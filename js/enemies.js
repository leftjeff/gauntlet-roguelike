'use strict';

// ===== ENEMY UPDATE =====
function updateEnemies(dt) {
  for (const e of enemies) {
    if (e.dead) continue;
    e.hitFlash -= dt;
    e.attackTimer -= dt * 1000;
    // knockback
    let moved = false;
    if (Math.abs(e.knockX) > 1 || Math.abs(e.knockY) > 1) {
      const knx = e.x + e.knockX * dt;
      const kny = e.y + e.knockY * dt;
      if (e.phaseWalls || isWalkable(Math.floor(knx / TILE), Math.floor(e.y / TILE))) e.x = knx;
      if (e.phaseWalls || isWalkable(Math.floor(e.x / TILE), Math.floor(kny / TILE))) e.y = kny;
      e.knockX *= Math.pow(0.002, dt);
      e.knockY *= Math.pow(0.002, dt);
      moved = true;
    } else {
      e.knockX = 0; e.knockY = 0;
    }
    const { player: nearest, dist: distToPlayer } = getNearestPlayer(e.x, e.y);
    if (!nearest) continue;
    if (!moved && distToPlayer > e.attackRange * 0.8) {
      const dir = getNearestPlayerDir(e.x, e.y, e.phaseWalls);
      if (dir.dx !== 0 || dir.dy !== 0) {
        const nx = e.x + dir.dx * e.speed * dt;
        const ny = e.y + dir.dy * e.speed * dt;
        const etx = Math.floor(nx / TILE);
        const ety = Math.floor(ny / TILE);
        if (e.phaseWalls || isWalkable(etx, ety)) {
          e.x = nx;
          e.y = ny;
          e.walkPhase += dt * 8;
        }
      }
    }
    if (distToPlayer < e.attackRange && e.attackTimer <= 0) {
      e.attackTimer = e.attackRate;
      if (e.shootsProjectile) {
        const dx = nearest.x - e.x;
        const dy = nearest.y - e.y;
        spawnProjectile(e.x, e.y, dx, dy, 150, e.damage, null, e.isLobber, true);
      } else {
        damagePlayer(nearest, e.damage);
      }
    }
    if (e.canTeleport) {
      e.teleportTimer -= dt * 1000;
      if (e.teleportTimer <= 0) {
        e.teleportTimer = e.teleportRate;
        for (let tries = 0; tries < 10; tries++) {
          const nx = e.x + (Math.random() - 0.5) * 200;
          const ny = e.y + (Math.random() - 0.5) * 200;
          const tx = Math.floor(nx / TILE);
          const ty = Math.floor(ny / TILE);
          if (isWalkable(tx, ty)) {
            spawnParticles(e.x, e.y, e.color, 8, 50);
            e.x = nx;
            e.y = ny;
            spawnParticles(e.x, e.y, e.color, 8, 50);
            break;
          }
        }
      }
    }
  }
  enemies = enemies.filter(e => !e.dead);
}

// ===== GENERATOR UPDATE =====
function updateGenerators(dt) {
  for (const g of generators) {
    if (g.hp <= 0) continue;
    g.hitFlash -= dt;
    g.spawnTimer += dt * 1000;
    const canSpawn = g.spawnTimer >= g.spawnRate
      && g.spawned < g.maxSpawned
      && g.aliveChildren < GEN_CONCURRENT_CAP
      && enemies.length < GEN_GLOBAL_CAP;
    if (canSpawn) {
      g.spawnTimer = 0;
      g.spawned++;
      g.aliveChildren++;
      const angle = Math.random() * Math.PI * 2;
      const nx = g.x + Math.cos(angle) * 30;
      const ny = g.y + Math.sin(angle) * 30;
      const e = createEnemy(g.spawnType, nx, ny);
      e.fromGen = g;
      enemies.push(e);
      spawnParticles(g.x, g.y, '#f0f', 5, 40);
    }
  }
  generators = generators.filter(g => g.hp > 0);
}

// ===== DEATH ENTITY =====
function updateDeathEntity(dt) {
  if (floor < 5) return;
  if (!deathEntity) {
    deathSpawnTimer += dt;
    if (deathSpawnTimer > 30) {
      const room = rooms[Math.floor(Math.random() * rooms.length)];
      deathEntity = {
        x: (room.x + Math.floor(room.w/2)) * TILE + TILE/2,
        y: (room.y + Math.floor(room.h/2)) * TILE + TILE/2,
        speed: 40, life: 25, size: 14
      };
      addWarning('DEATH HAS ENTERED THE DUNGEON!', '#f00');
      playSound('death');
    }
    return;
  }
  deathEntity.life -= dt;
  if (deathEntity.life <= 0) {
    deathEntity = null;
    deathSpawnTimer = 0;
    return;
  }
  const { player: nearest } = getNearestPlayer(deathEntity.x, deathEntity.y);
  if (nearest) {
    const dx = nearest.x - deathEntity.x;
    const dy = nearest.y - deathEntity.y;
    const d = Math.hypot(dx, dy) || 1;
    deathEntity.x += (dx / d) * deathEntity.speed * dt;
    deathEntity.y += (dy / d) * deathEntity.speed * dt;
    for (const p of players) {
      if (!p.alive) continue;
      if (Math.hypot(p.x - deathEntity.x, p.y - deathEntity.y) < 20) {
        damagePlayer(p, 30 * dt);
      }
    }
  }
  if (Math.random() < 0.3) {
    spawnParticles(deathEntity.x, deathEntity.y, '#404', 1, 20);
  }
}
