'use strict';

// ===== PROJECTILES =====
function spawnProjectile(x, y, dx, dy, speed, damage, owner, isLobber, isEnemy) {
  const len = Math.hypot(dx, dy) || 1;
  projectiles.push({
    x, y, dx: dx/len * speed, dy: dy/len * speed,
    speed, damage, owner, isLobber: isLobber || false,
    isEnemy: isEnemy || false,
    life: 2.0, lobHeight: 0, lobPhase: 0
  });
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    p.life -= dt;
    if (p.isLobber) {
      p.lobPhase += dt * 3;
      p.lobHeight = Math.sin(p.lobPhase) * 30;
      if (p.lobPhase > Math.PI) {
        spawnParticles(p.x, p.y, '#fa4', 8, 80);
        if (p.isEnemy) {
          for (const pl of players) {
            if (!pl.alive) continue;
            if (Math.hypot(pl.x - p.x, pl.y - p.y) < 30) {
              damagePlayer(pl, p.damage);
            }
          }
        } else {
          for (const e of enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - p.x, e.y - p.y) < 30) {
              damageEnemy(e, p.damage, p.owner);
            }
          }
        }
        projectiles.splice(i, 1);
        continue;
      }
    }
    if (p.life <= 0) { projectiles.splice(i, 1); continue; }
    const tx = Math.floor(p.x / TILE);
    const ty = Math.floor(p.y / TILE);
    if (!p.isLobber && (tx < 0 || tx >= MAP_W || ty < 0 || ty >= MAP_H || !isWalkable(tx, ty))) {
      if (tx >= 0 && tx < MAP_W && ty >= 0 && ty < MAP_H && map[ty][tx] === DESTRUCTIBLE) {
        map[ty][tx] = FLOOR;
        spawnParticles(tx * TILE + TILE/2, ty * TILE + TILE/2, '#864', 10, 60);
      }
      projectiles.splice(i, 1);
      continue;
    }
    let removed = false;
    if (p.isEnemy) {
      for (const pl of players) {
        if (!pl.alive) continue;
        if (Math.hypot(pl.x - p.x, pl.y - p.y) < 14) {
          damagePlayer(pl, p.damage);
          projectiles.splice(i, 1);
          removed = true;
          break;
        }
      }
    } else {
      for (const e of enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < e.size + 4) {
          damageEnemy(e, p.damage, p.owner);
          projectiles.splice(i, 1);
          removed = true;
          break;
        }
      }
      if (!removed) {
        for (const g of generators) {
          if (g.hp <= 0) continue;
          if (Math.hypot(g.x - p.x, g.y - p.y) < 16) {
            g.hp -= p.damage;
            g.hitFlash = 0.1;
            if (g.hp <= 0) {
              spawnParticles(g.x, g.y, '#ff0', 24, 120);
              spawnParticles(g.x, g.y, '#f80', 16, 90);
              playSound('explosion');
              addShake(7, 0.3);
              addHitStop(0.05);
              addFlash(0.2, '#fc0');
              if (p.owner) p.owner.score += 50;
            }
            projectiles.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
    }
  }
}
