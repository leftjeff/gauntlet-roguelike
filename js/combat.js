'use strict';

// ===== DAMAGE HELPERS =====
function damagePlayer(player, dmg) {
  if (!player.alive || player.invulnTimer > 0) return;
  if (player.shieldBlock) {
    dmg = Math.floor(dmg * 0.2);
    spawnParticles(player.x, player.y, '#88f', 5, 40);
  }
  const reduced = Math.max(1, Math.round(dmg - player.armor));
  player.hp -= reduced;
  player.hitFlash = 0.15;
  player.invulnTimer = 0.2;
  addDamageNumber(player.x + (Math.random() - 0.5) * 8, player.y - 10, reduced, '#f66');
  addShake(Math.min(8, 2 + reduced * 0.1), 0.2);
  if (player.hp <= 0) {
    player.hp = 0;
    player.alive = false;
    playSound('death');
    spawnParticles(player.x, player.y, player.color, 30, 120);
    addShake(12, 0.5);
    addHitStop(0.12);
    addFlash(0.6, '#f00');
  }
}

function damageEnemy(enemy, dmg, attacker, knockDx, knockDy) {
  if (enemy.dead) return;
  const dealt = Math.round(dmg);
  enemy.hp -= dealt;
  enemy.hitFlash = 0.12;
  playSound('hit');
  addDamageNumber(enemy.x + (Math.random() - 0.5) * 8, enemy.y - enemy.size - 4, dealt, '#ff0');
  if (knockDx !== undefined && knockDy !== undefined) {
    const kmag = Math.min(180, 40 + dealt * 1.5);
    const klen = Math.hypot(knockDx, knockDy) || 1;
    enemy.knockX += (knockDx / klen) * kmag;
    enemy.knockY += (knockDy / klen) * kmag;
  }
  addShake(1.5, 0.08);
  if (enemy.hp <= 0) {
    enemy.dead = true;
    if (enemy.fromGen) enemy.fromGen.aliveChildren = Math.max(0, enemy.fromGen.aliveChildren - 1);
    spawnParticles(enemy.x, enemy.y, enemy.color, 18, 100);
    spawnParticles(enemy.x, enemy.y, '#fff', 6, 60);
    addShake(3, 0.15);
    addHitStop(0.03);
    enemiesKilledTotal++;
    if (attacker) {
      attacker.score += enemy.xp;
      attacker.enemiesKilled++;
    }
    if (Math.random() < 0.15) {
      const roll = Math.random();
      if (roll < 0.4) items.push({ x: enemy.x, y: enemy.y, type: 'food', collected: false });
      else if (roll < 0.6) items.push({ x: enemy.x, y: enemy.y, type: 'gold', value: 5 + floor * 3, collected: false });
      else {
        const loot = generateLoot(enemy.x, enemy.y, floor);
        items.push(loot);
      }
    }
  }
}

// ===== PLAYER UPDATE =====
function updatePlayers(dt) {
  for (const p of players) {
    if (!p.alive) continue;
    const ctrl = CONTROLS[p.index];
    let mx = 0, my = 0;
    if (keys[ctrl.up]) my = -1;
    if (keys[ctrl.down]) my = 1;
    if (keys[ctrl.left]) mx = -1;
    if (keys[ctrl.right]) mx = 1;
    p.moving = (mx !== 0 || my !== 0);
    if (p.moving) p.walkPhase += dt * 10;
    if (mx !== 0 || my !== 0) {
      p.facingX = mx; p.facingY = my;
      const len = Math.hypot(mx, my);
      const spd = p.speed * dt;
      const nx = p.x + (mx / len) * spd;
      const ny = p.y + (my / len) * spd;
      const r = 8;
      const canMoveX = isWalkable(Math.floor((nx + r) / TILE), Math.floor(p.y / TILE)) &&
                       isWalkable(Math.floor((nx - r) / TILE), Math.floor(p.y / TILE));
      const canMoveY = isWalkable(Math.floor(p.x / TILE), Math.floor((ny + r) / TILE)) &&
                       isWalkable(Math.floor(p.x / TILE), Math.floor((ny - r) / TILE));
      if (canMoveX) p.x = nx;
      if (canMoveY) p.y = ny;
      // check locked doors adjacent
      const ptx = Math.floor(p.x / TILE);
      const pty = Math.floor(p.y / TILE);
      const dirs4 = [[0,1],[0,-1],[1,0],[-1,0]];
      for (const [ddx, ddy] of dirs4) {
        const dtx = ptx + ddx, dty = pty + ddy;
        if (dtx >= 0 && dtx < MAP_W && dty >= 0 && dty < MAP_H && map[dty][dtx] === DOOR_LOCKED) {
          if (p.keys > 0) {
            p.keys--;
            map[dty][dtx] = FLOOR;
            playSound('door');
            spawnParticles(dtx * TILE + TILE/2, dty * TILE + TILE/2, '#a82', 10, 60);
          }
        }
      }
    }
    // timers
    p.attackTimer -= dt * 1000;
    p.specialTimer -= dt * 1000;
    p.hitFlash -= dt;
    p.invulnTimer -= dt;
    p.attackAnim -= dt;
    if (p.shieldBlockTimer > 0) {
      p.shieldBlockTimer -= dt * 1000;
      if (p.shieldBlockTimer <= 0) p.shieldBlock = false;
    }
    if (p.rapidShotTimer > 0) {
      p.rapidShotTimer -= dt * 1000;
    }
    // trap detection (per-player cooldown so damage triggers on entry and once/sec)
    const ptx = Math.floor(p.x / TILE);
    const pty = Math.floor(p.y / TILE);
    p.trapCooldown -= dt;
    if (ptx >= 0 && ptx < MAP_W && pty >= 0 && pty < MAP_H) {
      const tileKey = pty * MAP_W + ptx;
      const onTrap = map[pty][ptx] === TRAP_SPIKES || map[pty][ptx] === TRAP_POISON;
      const entered = onTrap && p.lastTrapTile !== tileKey;
      if (onTrap && (entered || p.trapCooldown <= 0)) {
        if (map[pty][ptx] === TRAP_SPIKES) {
          damagePlayer(p, 8);
          spawnParticles(p.x, p.y - 5, '#ccc', 6, 50);
        } else {
          damagePlayer(p, 6);
          spawnParticles(p.x, p.y, '#4f4', 4, 30);
        }
        p.trapCooldown = 0.9;
      }
      p.lastTrapTile = onTrap ? tileKey : -1;
    }
    // HP drain
    p.hp -= dt * 1.0;
    if (p.hp <= 0) {
      p.hp = 0; p.alive = false;
      playSound('death');
      spawnParticles(p.x, p.y, p.color, 30, 120);
    }
    // food warning
    if (p.hp < p.maxHp * 0.25 && p.alive) {
      p.drainWarnTimer -= dt;
      if (p.drainWarnTimer <= 0) {
        p.drainWarnTimer = 5;
        addWarning(p.className + ' NEEDS FOOD BADLY!', p.color);
        playSound('warn');
      }
    }
    if (p.hp < p.maxHp * 0.1 && p.alive) {
      p.drainWarnTimer -= dt;
      if (p.drainWarnTimer <= 0) {
        p.drainWarnTimer = 3;
        addWarning(p.className + ' IS ABOUT TO DIE!', '#f00');
        playSound('warn');
      }
    }
    // attack
    if (keys[ctrl.attack] && p.attackTimer <= 0) {
      performAttack(p);
      const rate = p.rapidShotTimer > 0 ? p.attackRate * 0.4 : p.attackRate;
      p.attackTimer = rate;
    }
    // special
    if (justPressed(ctrl.special) && p.specialTimer <= 0) {
      performSpecial(p);
      p.specialTimer = p.specialCooldown;
    }
    // pickup items
    for (const item of items) {
      if (item.collected) continue;
      const d = Math.hypot(p.x - item.x, p.y - item.y);
      if (d < 18) {
        item.collected = true;
        if (item.type === 'food') {
          playSound('pickup');
          p.hp = Math.min(p.maxHp, p.hp + 100);
          spawnParticles(item.x, item.y, '#4f4', 8, 40);
        } else if (item.type === 'key') {
          playSound('pickup');
          p.keys++;
          spawnParticles(item.x, item.y, '#ff0', 8, 40);
        } else if (item.type === 'gold') {
          playSound('pickup');
          p.gold += item.value;
          p.score += item.value;
          goldCollectedTotal += item.value;
          spawnParticles(item.x, item.y, '#ff0', 8, 40);
        } else if (item.type === 'potion') {
          playSound('pickup');
          p.hp = Math.min(p.maxHp, p.hp + Math.floor(p.maxHp * 0.5));
          spawnParticles(item.x, item.y, '#f4f', 10, 50);
        } else if (item.rarity) {
          applyLoot(p, item);
          p.lootCollected.push({ name: item.name, rarity: item.rarity, type: item.type, bonus: item.bonus });
          const rc = RARITY_COLORS[item.rarity];
          if (item.rarity === 'legendary') {
            playChord([523, 659, 784, 1047, 1319], 0.15, 0.6);
            spawnParticles(item.x, item.y, rc, 40, 140);
            spawnParticles(item.x, item.y, '#fff', 20, 100);
            addShake(5, 0.25);
            addFlash(0.4, rc);
            addWarning('LEGENDARY: ' + item.name + '!', rc);
          } else if (item.rarity === 'rare') {
            playChord([440, 554, 659, 880], 0.13, 0.45);
            spawnParticles(item.x, item.y, rc, 24, 100);
            addShake(3, 0.15);
            addFlash(0.22, rc);
            addWarning('RARE: ' + item.name, rc);
          } else if (item.rarity === 'uncommon') {
            playChord([440, 554, 659], 0.1, 0.25);
            spawnParticles(item.x, item.y, rc, 14, 70);
          } else {
            playSound('pickup');
            spawnParticles(item.x, item.y, rc, 12, 60);
          }
        }
      }
    }
    // exit check
    if (ptx === exitPos.x && pty === exitPos.y) {
      playersAtExit.add(p.index);
    } else {
      playersAtExit.delete(p.index);
    }
  }
}

function applyLoot(player, loot) {
  player.equipment[loot.type] = loot;
  switch(loot.type) {
    case 'weapon': player.damage += loot.bonus; break;
    case 'armor': player.armor += Math.floor(loot.bonus / 2); player.maxHp += loot.bonus * 3; player.hp += loot.bonus * 3; break;
    case 'boots': player.speed += loot.bonus * 2; break;
    case 'ring': player.specialCooldown = Math.max(1000, player.specialCooldown - loot.bonus * 80); break;
  }
}

function performAttack(p) {
  p.attackAnim = 0.18;
  if (p.attackType === 'melee') {
    const ax = p.x + p.facingX * 20;
    const ay = p.y + p.facingY * 20;
    playSound('hit');
    spawnParticles(ax, ay, p.color, 5, 50);
    for (const e of enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - ax, e.y - ay) < p.range) {
        damageEnemy(e, p.damage, p, p.facingX, p.facingY);
      }
    }
    for (const g of generators) {
      if (g.hp <= 0) continue;
      if (Math.hypot(g.x - ax, g.y - ay) < p.range + 10) {
        g.hp -= p.damage;
        g.hitFlash = 0.1;
        if (g.hp <= 0) {
          spawnParticles(g.x, g.y, '#ff0', 24, 120);
          spawnParticles(g.x, g.y, '#f80', 16, 90);
          playSound('explosion');
          addShake(7, 0.3);
          addHitStop(0.05);
          addFlash(0.2, '#fc0');
          p.score += 50;
        }
      }
    }
    const dtx = Math.floor(ax / TILE);
    const dty = Math.floor(ay / TILE);
    if (dtx >= 0 && dtx < MAP_W && dty >= 0 && dty < MAP_H && map[dty][dtx] === DESTRUCTIBLE) {
      map[dty][dtx] = FLOOR;
      spawnParticles(dtx * TILE + TILE/2, dty * TILE + TILE/2, '#864', 10, 60);
    }
  } else {
    playSound('shoot');
    let fdx = p.facingX, fdy = p.facingY;
    if (fdx === 0 && fdy === 0) fdy = 1;
    spawnProjectile(p.x, p.y, fdx, fdy, 250, p.damage, p, false, false);
  }
}

function performSpecial(p) {
  playSound('special');
  switch(p.special) {
    case 'Shield Bash': {
      const range = 50;
      for (const e of enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < range) {
          const dx = (e.x - p.x) / (d || 1);
          const dy = (e.y - p.y) / (d || 1);
          damageEnemy(e, p.damage * 1.5, p, dx * 3, dy * 3);
        }
      }
      spawnParticles(p.x, p.y, '#f88', 20, 100);
      addShake(6, 0.2);
      break;
    }
    case 'Shield Block': {
      p.shieldBlock = true;
      p.shieldBlockTimer = 2000;
      spawnParticles(p.x, p.y, '#88f', 15, 60);
      break;
    }
    case 'Nova Blast': {
      const range = 100;
      for (const e of enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < range) {
          damageEnemy(e, p.damage * 2, p, (e.x - p.x) / (d || 1), (e.y - p.y) / (d || 1));
        }
      }
      for (const g of generators) {
        if (g.hp <= 0) continue;
        if (Math.hypot(g.x - p.x, g.y - p.y) < range) {
          g.hp -= p.damage * 2;
          g.hitFlash = 0.1;
          if (g.hp <= 0) {
            spawnParticles(g.x, g.y, '#ff0', 20, 100);
            playSound('explosion');
            addShake(8, 0.3);
            p.score += 50;
          }
        }
      }
      spawnParticles(p.x, p.y, '#ff0', 30, 150);
      addShake(10, 0.3);
      addFlash(0.3, '#ff8');
      break;
    }
    case 'Rapid Shot': {
      p.rapidShotTimer = 3000;
      spawnParticles(p.x, p.y, '#0f0', 15, 60);
      break;
    }
  }
}
