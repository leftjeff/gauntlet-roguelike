'use strict';

// ===== RENDERING =====
function drawTile(x, y, t, screenX, screenY) {
  switch(t) {
    case FLOOR:
    case CORRIDOR: {
      ctx.fillStyle = '#0c0805';
      ctx.fillRect(screenX, screenY, TILE, TILE);
      const h = (x * 37 + y * 61) & 15;
      if (h < 3) {
        ctx.fillStyle = '#1a1208';
        ctx.fillRect(screenX + (h * 3) + 2, screenY + (h * 5) % (TILE - 3) + 2, 2, 2);
      }
      if (h === 7) {
        ctx.fillStyle = '#150e06';
        ctx.fillRect(screenX + 14, screenY + 6, 3, 2);
      }
      break;
    }
    case WALL: {
      ctx.fillStyle = '#3a1e0a';
      ctx.fillRect(screenX, screenY, TILE, TILE);
      const rowOdd = (y % 2) === 1;
      const rowY = [0, 8, 16];
      for (let r = 0; r < 3; r++) {
        const by = screenY + rowY[r];
        const offset = ((y + r) % 2 === 0) ? 0 : 12;
        let b1x = screenX + offset;
        let b1w = 12 - 1;
        if (offset === 12) { b1x = screenX; b1w = 11; }
        ctx.fillStyle = '#b96a28';
        ctx.fillRect(b1x, by + 1, b1w, 6);
        ctx.fillStyle = '#d68a40';
        ctx.fillRect(b1x, by + 1, b1w, 1);
        let b2x, b2w;
        if (offset === 12) { b2x = screenX + 11; b2w = 13; }
        else { b2x = screenX + 11; b2w = 13; }
        ctx.fillStyle = '#a85e22';
        ctx.fillRect(b2x, by + 1, b2w, 6);
        ctx.fillStyle = '#c77a35';
        ctx.fillRect(b2x, by + 1, b2w, 1);
      }
      break;
    }
    case DESTRUCTIBLE: {
      ctx.fillStyle = '#3a1e0a';
      ctx.fillRect(screenX, screenY, TILE, TILE);
      ctx.fillStyle = '#8a4a18';
      ctx.fillRect(screenX + 2, screenY + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#a25e22';
      ctx.fillRect(screenX + 2, screenY + 2, TILE - 4, 2);
      ctx.fillStyle = '#2a1408';
      ctx.fillRect(screenX + 8, screenY + 6, 2, 5);
      ctx.fillRect(screenX + 10, screenY + 11, 4, 1);
      ctx.fillRect(screenX + 14, screenY + 12, 2, 4);
      break;
    }
    case DOOR_LOCKED: {
      ctx.fillStyle = '#3a1e0a';
      ctx.fillRect(screenX, screenY, TILE, TILE);
      ctx.fillStyle = '#7a4018';
      ctx.fillRect(screenX + 2, screenY + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#d4a018';
      ctx.fillRect(screenX + 8, screenY + 7, 8, 10);
      ctx.fillStyle = '#fde060';
      ctx.fillRect(screenX + 8, screenY + 7, 8, 2);
      ctx.fillStyle = '#221';
      ctx.fillRect(screenX + 11, screenY + 10, 2, 2);
      ctx.fillRect(screenX + 11, screenY + 12, 2, 3);
      break;
    }
    case EXIT: {
      const tAnim = Date.now() * 0.006;
      ctx.fillStyle = '#0c0805';
      ctx.fillRect(screenX, screenY, TILE, TILE);
      const ecx = screenX + TILE / 2;
      const ecy = screenY + TILE / 2;
      for (let r = 0; r < 3; r++) {
        const rr = 3 + r * 3 + Math.sin(tAnim + r) * 1.5;
        ctx.strokeStyle = `rgba(80,255,240,${0.7 - r * 0.18})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ecx, ecy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(200,255,255,${0.35 + Math.sin(tAnim * 2) * 0.25})`;
      ctx.fillRect(ecx - 2, ecy - 2, 4, 4);
      break;
    }
    case TRAP_SPIKES: {
      ctx.fillStyle = '#0c0805';
      ctx.fillRect(screenX, screenY, TILE, TILE);
      ctx.fillStyle = '#2a2218';
      ctx.fillRect(screenX + 2, screenY + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#b8b8b0';
      for (let i = 0; i < 4; i++) {
        const sx = screenX + 4 + i * 4;
        ctx.beginPath();
        ctx.moveTo(sx, screenY + 18);
        ctx.lineTo(sx + 2, screenY + 6);
        ctx.lineTo(sx + 4, screenY + 18);
        ctx.fill();
      }
      ctx.fillStyle = '#f8f8f0';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(screenX + 5 + i * 4, screenY + 8, 1, 3);
      }
      break;
    }
    case TRAP_POISON: {
      ctx.fillStyle = '#0c0805';
      ctx.fillRect(screenX, screenY, TILE, TILE);
      const pulse = 0.5 + Math.sin(Date.now() * 0.003 + x + y) * 0.25;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#1a7a28';
      ctx.fillRect(screenX + 3, screenY + 5, 18, 14);
      ctx.fillStyle = '#2eaa3a';
      ctx.fillRect(screenX + 5, screenY + 7, 14, 10);
      ctx.fillStyle = '#6ce060';
      ctx.fillRect(screenX + 7, screenY + 9, 4, 3);
      ctx.fillRect(screenX + 14, screenY + 12, 3, 2);
      ctx.globalAlpha = 1.0;
      break;
    }
  }
}

function renderMap() {
  const startX = Math.max(0, Math.floor(cameraX / TILE));
  const startY = Math.max(0, Math.floor(cameraY / TILE));
  const endX = Math.min(MAP_W, Math.ceil((cameraX + W) / TILE) + 1);
  const endY = Math.min(MAP_H, Math.ceil((cameraY + H) / TILE) + 1);
  for (let y = startY; y < endY; y++) {
    for (let x = startX; x < endX; x++) {
      const sx = Math.floor(x * TILE - cameraX);
      const sy = Math.floor(y * TILE - cameraY);
      drawTile(x, y, map[y][x], sx, sy);
    }
  }
}

function renderItems() {
  for (const item of items) {
    if (item.collected) continue;
    const sx = Math.round(item.x - cameraX);
    const sy = Math.round(item.y - cameraY);
    if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
    const bob = Math.round(Math.sin(Date.now() * 0.004 + item.x) * 1.5);
    switch(item.type) {
      case 'food': {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(sx - 6, sy + 4 + bob, 12, 1);
        ctx.fillStyle = '#c07838';
        ctx.fillRect(sx - 4, sy - 3 + bob, 8, 5);
        ctx.fillStyle = '#e09858';
        ctx.fillRect(sx - 4, sy - 3 + bob, 8, 1);
        ctx.fillStyle = '#8a4818';
        ctx.fillRect(sx - 4, sy + 1 + bob, 8, 1);
        ctx.fillStyle = '#f5e8c0';
        ctx.fillRect(sx - 6, sy + bob, 3, 2);
        ctx.fillRect(sx - 7, sy - 1 + bob, 2, 4);
        break;
      }
      case 'key': {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(sx - 5, sy + 5 + bob, 10, 1);
        ctx.fillStyle = '#e8b020';
        ctx.fillRect(sx - 5, sy - 5 + bob, 6, 6);
        ctx.fillStyle = '#0c0805';
        ctx.fillRect(sx - 3, sy - 3 + bob, 2, 2);
        ctx.fillStyle = '#e8b020';
        ctx.fillRect(sx + 1, sy - 2 + bob, 6, 2);
        ctx.fillRect(sx + 5, sy + bob, 2, 2);
        ctx.fillRect(sx + 3, sy + bob, 1, 2);
        ctx.fillStyle = '#f8dc60';
        ctx.fillRect(sx - 5, sy - 5 + bob, 6, 1);
        ctx.fillRect(sx + 1, sy - 2 + bob, 6, 1);
        break;
      }
      case 'gold': {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(sx - 5, sy + 4 + bob, 10, 1);
        ctx.fillStyle = '#a87010';
        ctx.fillRect(sx - 5, sy + bob, 10, 3);
        ctx.fillRect(sx - 4, sy - 2 + bob, 8, 3);
        ctx.fillRect(sx - 3, sy - 4 + bob, 6, 3);
        ctx.fillStyle = '#f5d040';
        ctx.fillRect(sx - 5, sy + bob, 10, 1);
        ctx.fillRect(sx - 4, sy - 2 + bob, 8, 1);
        ctx.fillRect(sx - 3, sy - 4 + bob, 6, 1);
        ctx.fillStyle = '#ffeca0';
        ctx.fillRect(sx - 2, sy - 4 + bob, 2, 1);
        break;
      }
      case 'potion': {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(sx - 4, sy + 5 + bob, 8, 1);
        ctx.fillStyle = '#c030c0';
        ctx.fillRect(sx - 3, sy - 1 + bob, 6, 6);
        ctx.fillStyle = '#f070f0';
        ctx.fillRect(sx - 3, sy - 1 + bob, 6, 1);
        ctx.fillStyle = '#f0e8f0';
        ctx.fillRect(sx - 4, sy - 1 + bob, 1, 6);
        ctx.fillRect(sx + 3, sy - 1 + bob, 1, 6);
        ctx.fillRect(sx - 3, sy + 5 + bob, 6, 1);
        ctx.fillStyle = '#c030c0';
        ctx.fillRect(sx - 1, sy - 4 + bob, 2, 3);
        ctx.fillStyle = '#8a5020';
        ctx.fillRect(sx - 2, sy - 6 + bob, 4, 2);
        break;
      }
      default:
        if (item.rarity) {
          const rc = RARITY_COLORS[item.rarity];
          ctx.fillStyle = rc;
          ctx.globalAlpha = 0.25 + Math.sin(Date.now() * 0.005 + item.x) * 0.15;
          ctx.fillRect(sx - 9, sy - 8 + bob, 18, 16);
          ctx.globalAlpha = 1.0;
          if (item.rarity === 'rare' || item.rarity === 'legendary') {
            const tSpark = Date.now() * 0.01 + item.x;
            ctx.fillStyle = '#fff';
            ctx.globalAlpha = 0.6 + Math.sin(tSpark) * 0.4;
            const spx = sx + Math.cos(tSpark) * 8;
            const spy = sy + bob + Math.sin(tSpark) * 6;
            ctx.fillRect(spx - 1, spy, 2, 1);
            ctx.fillRect(spx, spy - 1, 1, 3);
            ctx.globalAlpha = 1.0;
          }
          switch(item.type) {
            case 'weapon': {
              ctx.fillStyle = rc;
              ctx.fillRect(sx - 1, sy - 7 + bob, 2, 12);
              ctx.fillStyle = '#fff';
              ctx.fillRect(sx, sy - 7 + bob, 1, 10);
              ctx.fillStyle = rc;
              ctx.fillRect(sx - 4, sy + 4 + bob, 8, 2);
              ctx.fillStyle = '#8a5020';
              ctx.fillRect(sx - 1, sy + 5 + bob, 2, 3);
              break;
            }
            case 'armor': {
              ctx.fillStyle = rc;
              ctx.fillRect(sx - 5, sy - 3 + bob, 10, 9);
              ctx.fillStyle = '#fff';
              ctx.fillRect(sx - 5, sy - 3 + bob, 10, 1);
              ctx.fillStyle = '#000';
              ctx.fillRect(sx - 1, sy - 1 + bob, 2, 6);
              ctx.fillStyle = rc;
              ctx.fillRect(sx - 3, sy - 6 + bob, 6, 3);
              break;
            }
            case 'boots': {
              ctx.fillStyle = rc;
              ctx.fillRect(sx - 5, sy - 2 + bob, 4, 7);
              ctx.fillRect(sx + 1, sy - 2 + bob, 4, 7);
              ctx.fillStyle = '#000';
              ctx.fillRect(sx - 6, sy + 4 + bob, 5, 2);
              ctx.fillRect(sx + 1, sy + 4 + bob, 5, 2);
              ctx.fillStyle = '#fff';
              ctx.fillRect(sx - 5, sy - 2 + bob, 4, 1);
              ctx.fillRect(sx + 1, sy - 2 + bob, 4, 1);
              break;
            }
            case 'ring': {
              ctx.strokeStyle = rc;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(sx, sy + 1 + bob, 5, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = '#fff';
              ctx.fillRect(sx - 1, sy - 5 + bob, 2, 2);
              break;
            }
          }
        }
        break;
    }
  }
}

function drawWarriorSprite(sx, sy, flash, bob) {
  const skin = flash || '#f5c088';
  const tunic = flash || '#c22018';
  const tunicDk = flash || '#7a1410';
  const belt = flash || '#3a1e0a';
  const leg = flash || '#6a3818';
  const boot = flash || '#2a1408';
  const helmet = flash || '#8a5020';
  const helmDk = flash || '#4a2808';
  const plume = flash || '#e64040';
  const metal = flash || '#c8c8c8';
  const metalDk = flash || '#606060';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(sx - 7, sy + 9, 14, 2);
  ctx.fillStyle = leg;
  ctx.fillRect(sx - 4, sy + 3 + bob, 3, 6);
  ctx.fillRect(sx + 1, sy + 3 + bob, 3, 6);
  ctx.fillStyle = boot;
  ctx.fillRect(sx - 4, sy + 8 + bob, 3, 1);
  ctx.fillRect(sx + 1, sy + 8 + bob, 3, 1);
  ctx.fillStyle = tunic;
  ctx.fillRect(sx - 5, sy - 3 + bob, 10, 7);
  ctx.fillStyle = tunicDk;
  ctx.fillRect(sx - 5, sy + 3 + bob, 10, 1);
  ctx.fillStyle = belt;
  ctx.fillRect(sx - 5, sy + 2 + bob, 10, 1);
  ctx.fillStyle = tunic;
  ctx.fillRect(sx - 7, sy - 2 + bob, 2, 5);
  ctx.fillRect(sx + 5, sy - 2 + bob, 2, 5);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 7, sy + 3 + bob, 2, 1);
  ctx.fillRect(sx + 5, sy + 3 + bob, 2, 1);
  ctx.fillStyle = metalDk;
  ctx.fillRect(sx - 10, sy - 1 + bob, 3, 6);
  ctx.fillStyle = metal;
  ctx.fillRect(sx - 10, sy - 1 + bob, 2, 1);
  ctx.fillStyle = metal;
  ctx.fillRect(sx + 8, sy - 7 + bob, 1, 10);
  ctx.fillStyle = metalDk;
  ctx.fillRect(sx + 7, sy + 2 + bob, 3, 1);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 3, sy - 7 + bob, 6, 4);
  ctx.fillStyle = helmet;
  ctx.fillRect(sx - 4, sy - 10 + bob, 8, 4);
  ctx.fillStyle = helmDk;
  ctx.fillRect(sx - 4, sy - 7 + bob, 1, 2);
  ctx.fillRect(sx + 3, sy - 7 + bob, 1, 2);
  ctx.fillStyle = helmDk;
  ctx.fillRect(sx - 4, sy - 6 + bob, 8, 1);
  ctx.fillStyle = plume;
  ctx.fillRect(sx - 1, sy - 13 + bob, 2, 4);
  ctx.fillRect(sx, sy - 14 + bob, 1, 1);
  if (!flash) {
    ctx.fillStyle = '#000';
    ctx.fillRect(sx - 2, sy - 5 + bob, 1, 1);
    ctx.fillRect(sx + 1, sy - 5 + bob, 1, 1);
  }
}

function drawValkyrieSprite(sx, sy, flash, bob) {
  const skin = flash || '#f5c088';
  const armor = flash || '#4858d8';
  const armorDk = flash || '#242c78';
  const leg = flash || '#3a2818';
  const boot = flash || '#1a1008';
  const metal = flash || '#d8d8e0';
  const metalDk = flash || '#606080';
  const hair = flash || '#f0d060';
  const wing = flash || '#f0f0f8';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(sx - 7, sy + 9, 14, 2);
  ctx.fillStyle = leg;
  ctx.fillRect(sx - 4, sy + 3 + bob, 3, 6);
  ctx.fillRect(sx + 1, sy + 3 + bob, 3, 6);
  ctx.fillStyle = boot;
  ctx.fillRect(sx - 4, sy + 8 + bob, 3, 1);
  ctx.fillRect(sx + 1, sy + 8 + bob, 3, 1);
  ctx.fillStyle = armor;
  ctx.fillRect(sx - 5, sy - 3 + bob, 10, 7);
  ctx.fillStyle = armorDk;
  ctx.fillRect(sx - 5, sy + 3 + bob, 10, 1);
  ctx.fillStyle = metal;
  ctx.fillRect(sx - 2, sy - 3 + bob, 4, 1);
  ctx.fillStyle = armor;
  ctx.fillRect(sx - 7, sy - 2 + bob, 2, 5);
  ctx.fillRect(sx + 5, sy - 2 + bob, 2, 5);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 7, sy + 3 + bob, 2, 1);
  ctx.fillRect(sx + 5, sy + 3 + bob, 2, 1);
  ctx.fillStyle = metal;
  ctx.fillRect(sx - 10, sy - 2 + bob, 3, 7);
  ctx.fillStyle = metalDk;
  ctx.fillRect(sx - 10, sy + 3 + bob, 3, 1);
  ctx.fillStyle = armor;
  ctx.fillRect(sx - 9, sy - 1 + bob, 1, 5);
  ctx.fillStyle = metal;
  ctx.fillRect(sx + 8, sy - 6 + bob, 1, 9);
  ctx.fillStyle = metalDk;
  ctx.fillRect(sx + 7, sy + 2 + bob, 3, 1);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 3, sy - 7 + bob, 6, 4);
  ctx.fillStyle = hair;
  ctx.fillRect(sx - 4, sy - 5 + bob, 1, 4);
  ctx.fillRect(sx + 3, sy - 5 + bob, 1, 4);
  ctx.fillStyle = metal;
  ctx.fillRect(sx - 3, sy - 10 + bob, 6, 3);
  ctx.fillStyle = metalDk;
  ctx.fillRect(sx - 3, sy - 7 + bob, 6, 1);
  ctx.fillStyle = wing;
  ctx.fillRect(sx - 6, sy - 10 + bob, 3, 1);
  ctx.fillRect(sx - 7, sy - 9 + bob, 3, 1);
  ctx.fillRect(sx + 3, sy - 10 + bob, 3, 1);
  ctx.fillRect(sx + 4, sy - 9 + bob, 3, 1);
  if (!flash) {
    ctx.fillStyle = '#000';
    ctx.fillRect(sx - 2, sy - 5 + bob, 1, 1);
    ctx.fillRect(sx + 1, sy - 5 + bob, 1, 1);
  }
}

function drawWizardSprite(sx, sy, flash, bob) {
  const skin = flash || '#f5c088';
  const robe = flash || '#d8b820';
  const robeDk = flash || '#8a6808';
  const robeHi = flash || '#f5dc50';
  const beard = flash || '#e8e8f0';
  const hatBand = flash || '#6a4808';
  const staff = flash || '#6a4018';
  const gem = flash || '#60e0ff';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(sx - 7, sy + 9, 14, 2);
  ctx.fillStyle = robe;
  ctx.fillRect(sx - 6, sy + bob, 12, 9);
  ctx.fillStyle = robeDk;
  ctx.fillRect(sx - 6, sy + 8 + bob, 12, 1);
  ctx.fillRect(sx - 7, sy + 3 + bob, 1, 5);
  ctx.fillRect(sx + 6, sy + 3 + bob, 1, 5);
  ctx.fillStyle = robe;
  ctx.fillRect(sx - 7, sy - 2 + bob, 3, 5);
  ctx.fillRect(sx + 4, sy - 2 + bob, 3, 5);
  ctx.fillStyle = robeHi;
  ctx.fillRect(sx - 6, sy + bob, 12, 1);
  ctx.fillStyle = skin;
  ctx.fillRect(sx + 6, sy + 3 + bob, 1, 1);
  ctx.fillStyle = staff;
  ctx.fillRect(sx - 10, sy - 10 + bob, 1, 18);
  ctx.fillStyle = gem;
  ctx.fillRect(sx - 11, sy - 12 + bob, 3, 3);
  ctx.fillStyle = '#fff';
  ctx.fillRect(sx - 10, sy - 11 + bob, 1, 1);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 3, sy - 5 + bob, 6, 4);
  ctx.fillStyle = beard;
  ctx.fillRect(sx - 3, sy - 2 + bob, 6, 3);
  ctx.fillRect(sx - 2, sy + 1 + bob, 4, 1);
  ctx.fillStyle = robe;
  ctx.fillRect(sx - 4, sy - 8 + bob, 8, 3);
  ctx.fillStyle = robeDk;
  ctx.fillRect(sx - 3, sy - 11 + bob, 6, 3);
  ctx.fillStyle = robe;
  ctx.fillRect(sx - 2, sy - 13 + bob, 4, 2);
  ctx.fillStyle = robeHi;
  ctx.fillRect(sx - 1, sy - 15 + bob, 2, 2);
  ctx.fillStyle = hatBand;
  ctx.fillRect(sx - 4, sy - 6 + bob, 8, 1);
  if (!flash) {
    ctx.fillStyle = '#000';
    ctx.fillRect(sx - 2, sy - 4 + bob, 1, 1);
    ctx.fillRect(sx + 1, sy - 4 + bob, 1, 1);
  }
}

function drawElfSprite(sx, sy, flash, bob) {
  const skin = flash || '#f5c088';
  const tunic = flash || '#38a838';
  const tunicDk = flash || '#1c6820';
  const tunicHi = flash || '#60d060';
  const leg = flash || '#3a2818';
  const boot = flash || '#201408';
  const bowWood = flash || '#8a5a1a';
  const bowStr = flash || '#e8e0b0';
  const hair = flash || '#d08030';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(sx - 7, sy + 9, 14, 2);
  ctx.fillStyle = leg;
  ctx.fillRect(sx - 3, sy + 3 + bob, 2, 6);
  ctx.fillRect(sx + 1, sy + 3 + bob, 2, 6);
  ctx.fillStyle = boot;
  ctx.fillRect(sx - 3, sy + 8 + bob, 2, 1);
  ctx.fillRect(sx + 1, sy + 8 + bob, 2, 1);
  ctx.fillStyle = tunic;
  ctx.fillRect(sx - 4, sy - 2 + bob, 8, 6);
  ctx.fillStyle = tunicHi;
  ctx.fillRect(sx - 4, sy - 2 + bob, 8, 1);
  ctx.fillStyle = tunicDk;
  ctx.fillRect(sx - 4, sy + 3 + bob, 8, 1);
  ctx.fillStyle = '#5a3810';
  ctx.fillRect(sx - 4, sy + 2 + bob, 8, 1);
  ctx.fillStyle = tunic;
  ctx.fillRect(sx - 6, sy - 1 + bob, 2, 4);
  ctx.fillRect(sx + 4, sy - 1 + bob, 2, 4);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 6, sy + 2 + bob, 2, 1);
  ctx.fillRect(sx + 4, sy + 2 + bob, 2, 1);
  ctx.fillStyle = bowWood;
  ctx.fillRect(sx + 6, sy - 5 + bob, 1, 10);
  ctx.fillRect(sx + 5, sy - 6 + bob, 1, 1);
  ctx.fillRect(sx + 5, sy + 5 + bob, 1, 1);
  ctx.fillStyle = bowStr;
  ctx.fillRect(sx + 7, sy - 4 + bob, 1, 8);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 3, sy - 7 + bob, 6, 5);
  ctx.fillStyle = hair;
  ctx.fillRect(sx - 4, sy - 4 + bob, 1, 3);
  ctx.fillRect(sx + 3, sy - 4 + bob, 1, 3);
  ctx.fillStyle = tunic;
  ctx.fillRect(sx - 4, sy - 9 + bob, 8, 3);
  ctx.fillStyle = tunicHi;
  ctx.fillRect(sx - 4, sy - 9 + bob, 8, 1);
  ctx.fillStyle = tunic;
  ctx.fillRect(sx - 2, sy - 11 + bob, 3, 2);
  ctx.fillRect(sx - 1, sy - 12 + bob, 2, 1);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 4, sy - 6 + bob, 1, 2);
  ctx.fillRect(sx + 3, sy - 6 + bob, 1, 2);
  if (!flash) {
    ctx.fillStyle = '#000';
    ctx.fillRect(sx - 2, sy - 5 + bob, 1, 1);
    ctx.fillRect(sx + 1, sy - 5 + bob, 1, 1);
  }
}

function renderPlayers() {
  for (const p of players) {
    if (!p.alive) continue;
    const sx = Math.round(p.x - cameraX);
    const sy = Math.round(p.y - cameraY);
    if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
    if (p.invulnTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) continue;
    if (p.shieldBlock) {
      ctx.strokeStyle = '#aaf';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.01) * 0.3;
      ctx.beginPath();
      ctx.arc(sx, sy, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }
    if (p.rapidShotTimer > 0) {
      ctx.strokeStyle = '#4f4';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(sx, sy, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }
    const flash = p.hitFlash > 0 ? '#fff' : null;
    const bob = p.moving ? Math.floor(Math.sin(p.walkPhase) + 0.5) : 0;
    const punch = p.attackAnim > 0 ? 1 : 0;
    const asx = sx + p.facingX * punch * 2;
    const asy = sy + p.facingY * punch * 2;
    switch(p.classKey) {
      case 'warrior': drawWarriorSprite(asx, asy, flash, bob); break;
      case 'valkyrie': drawValkyrieSprite(asx, asy, flash, bob); break;
      case 'wizard': drawWizardSprite(asx, asy, flash, bob); break;
      case 'elf': drawElfSprite(asx, asy, flash, bob); break;
    }
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.strokeText('P' + (p.index + 1), sx, sy + 20);
    ctx.fillText('P' + (p.index + 1), sx, sy + 20);
  }
}

function drawGruntSprite(sx, sy, flash, bob) {
  const skin = flash || '#4a7a28';
  const skinDk = flash || '#285010';
  const cloth = flash || '#6a4820';
  const clothDk = flash || '#3a2410';
  const club = flash || '#8a5a20';
  const eye = flash || '#f00';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(sx - 7, sy + 8, 14, 2);
  ctx.fillStyle = skinDk;
  ctx.fillRect(sx - 4, sy + 3 + bob, 3, 5);
  ctx.fillRect(sx + 1, sy + 3 + bob, 3, 5);
  ctx.fillStyle = cloth;
  ctx.fillRect(sx - 5, sy + 1 + bob, 10, 3);
  ctx.fillStyle = clothDk;
  ctx.fillRect(sx - 5, sy + 3 + bob, 10, 1);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 5, sy - 4 + bob, 10, 5);
  ctx.fillStyle = skinDk;
  ctx.fillRect(sx - 5, sy + bob, 10, 1);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 7, sy - 3 + bob, 2, 5);
  ctx.fillRect(sx + 5, sy - 3 + bob, 2, 5);
  ctx.fillStyle = club;
  ctx.fillRect(sx + 7, sy - 6 + bob, 2, 6);
  ctx.fillRect(sx + 6, sy - 7 + bob, 4, 2);
  ctx.fillStyle = skin;
  ctx.fillRect(sx - 3, sy - 8 + bob, 6, 4);
  ctx.fillStyle = skinDk;
  ctx.fillRect(sx - 3, sy - 5 + bob, 6, 1);
  ctx.fillStyle = '#f0e8c0';
  ctx.fillRect(sx - 2, sy - 4 + bob, 1, 1);
  ctx.fillRect(sx + 1, sy - 4 + bob, 1, 1);
  if (!flash) {
    ctx.fillStyle = eye;
    ctx.fillRect(sx - 2, sy - 7 + bob, 1, 1);
    ctx.fillRect(sx + 1, sy - 7 + bob, 1, 1);
  }
}

function drawGhostSprite(sx, sy, flash, bob) {
  const body = flash || '#e8e8f0';
  const bodyDk = flash || '#a0a0b0';
  const eye = flash || '#000';
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = body;
  ctx.fillRect(sx - 5, sy - 8 + bob, 10, 4);
  ctx.fillRect(sx - 6, sy - 6 + bob, 12, 8);
  const wave = Math.floor(Math.sin(Date.now() * 0.008) * 1.5);
  ctx.fillRect(sx - 6, sy + 2 + bob, 3, 3 + wave);
  ctx.fillRect(sx - 2, sy + 2 + bob, 4, 4 - wave);
  ctx.fillRect(sx + 3, sy + 2 + bob, 3, 3 + wave);
  ctx.fillStyle = bodyDk;
  ctx.fillRect(sx - 6, sy + 2 + bob, 12, 1);
  ctx.fillStyle = eye;
  ctx.fillRect(sx - 3, sy - 4 + bob, 2, 2);
  ctx.fillRect(sx + 1, sy - 4 + bob, 2, 2);
  ctx.fillRect(sx - 1, sy + bob, 2, 2);
  ctx.globalAlpha = 1.0;
}

function drawDemonSprite(sx, sy, flash, bob) {
  const body = flash || '#d43020';
  const bodyDk = flash || '#801810';
  const bodyHi = flash || '#f06040';
  const wing = flash || '#401008';
  const eye = flash || '#ff0';
  const horn = flash || '#f5e8b0';
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(sx - 8, sy + 9, 16, 2);
  const wf = Math.floor(Math.sin(Date.now() * 0.015) * 2);
  ctx.fillStyle = wing;
  ctx.fillRect(sx - 11, sy - 6 + wf + bob, 5, 8);
  ctx.fillRect(sx - 13, sy - 3 + wf + bob, 3, 5);
  ctx.fillRect(sx + 6, sy - 6 + wf + bob, 5, 8);
  ctx.fillRect(sx + 10, sy - 3 + wf + bob, 3, 5);
  ctx.fillStyle = body;
  ctx.fillRect(sx - 6, sy - 5 + bob, 12, 10);
  ctx.fillStyle = bodyDk;
  ctx.fillRect(sx - 6, sy + 3 + bob, 12, 2);
  ctx.fillStyle = bodyHi;
  ctx.fillRect(sx - 6, sy - 5 + bob, 12, 1);
  ctx.fillStyle = bodyDk;
  ctx.fillRect(sx - 5, sy + 5 + bob, 3, 4);
  ctx.fillRect(sx + 2, sy + 5 + bob, 3, 4);
  ctx.fillStyle = body;
  ctx.fillRect(sx - 4, sy - 9 + bob, 8, 5);
  ctx.fillStyle = bodyDk;
  ctx.fillRect(sx - 4, sy - 5 + bob, 8, 1);
  ctx.fillStyle = horn;
  ctx.fillRect(sx - 5, sy - 11 + bob, 2, 2);
  ctx.fillRect(sx - 6, sy - 12 + bob, 1, 1);
  ctx.fillRect(sx + 3, sy - 11 + bob, 2, 2);
  ctx.fillRect(sx + 5, sy - 12 + bob, 1, 1);
  if (!flash) {
    ctx.fillStyle = eye;
    ctx.fillRect(sx - 3, sy - 8 + bob, 2, 2);
    ctx.fillRect(sx + 1, sy - 8 + bob, 2, 2);
  }
  ctx.fillStyle = horn;
  ctx.fillRect(sx - 2, sy - 5 + bob, 1, 1);
  ctx.fillRect(sx + 1, sy - 5 + bob, 1, 1);
}

function drawSorcererSprite(sx, sy, flash, bob) {
  const robe = flash || '#8020b0';
  const robeDk = flash || '#4a0870';
  const robeHi = flash || '#b040e0';
  const face = flash || '#120a1a';
  const eye = flash || '#f0d060';
  const aura = flash || '#d080ff';
  const hover = Math.floor(Math.sin(Date.now() * 0.004) * 1.5);
  ctx.fillStyle = 'rgba(120,40,180,0.3)';
  ctx.fillRect(sx - 7, sy + 9, 14, 2);
  ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.006) * 0.2;
  ctx.fillStyle = aura;
  ctx.fillRect(sx - 9, sy - 4 + bob + hover, 18, 10);
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = robe;
  ctx.fillRect(sx - 6, sy - 2 + bob + hover, 12, 10);
  ctx.fillRect(sx - 7, sy + 2 + bob + hover, 14, 6);
  ctx.fillStyle = robeDk;
  ctx.fillRect(sx - 7, sy + 6 + bob + hover, 14, 2);
  ctx.fillStyle = robeHi;
  ctx.fillRect(sx - 6, sy - 2 + bob + hover, 12, 1);
  ctx.fillStyle = robe;
  ctx.fillRect(sx - 8, sy + bob + hover, 3, 5);
  ctx.fillRect(sx + 5, sy + bob + hover, 3, 5);
  ctx.fillStyle = robe;
  ctx.fillRect(sx - 5, sy - 9 + bob + hover, 10, 7);
  ctx.fillStyle = robeDk;
  ctx.fillRect(sx - 5, sy - 4 + bob + hover, 10, 1);
  ctx.fillStyle = robeHi;
  ctx.fillRect(sx - 5, sy - 9 + bob + hover, 10, 1);
  ctx.fillStyle = face;
  ctx.fillRect(sx - 3, sy - 6 + bob + hover, 6, 3);
  if (!flash) {
    ctx.fillStyle = eye;
    ctx.fillRect(sx - 2, sy - 5 + bob + hover, 1, 1);
    ctx.fillRect(sx + 1, sy - 5 + bob + hover, 1, 1);
  }
}

function drawLobberSprite(sx, sy, flash, bob) {
  const body = flash || '#c87028';
  const bodyDk = flash || '#7a4010';
  const bodyHi = flash || '#f0a060';
  const belly = flash || '#e8b070';
  const rock = flash || '#8a8878';
  const rockHi = flash || '#b0b0a0';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(sx - 8, sy + 9, 16, 2);
  ctx.fillStyle = bodyDk;
  ctx.fillRect(sx - 5, sy + 5 + bob, 4, 4);
  ctx.fillRect(sx + 1, sy + 5 + bob, 4, 4);
  ctx.fillStyle = body;
  ctx.fillRect(sx - 7, sy - 3 + bob, 14, 9);
  ctx.fillStyle = belly;
  ctx.fillRect(sx - 4, sy + bob, 8, 5);
  ctx.fillStyle = bodyHi;
  ctx.fillRect(sx - 7, sy - 3 + bob, 14, 1);
  ctx.fillStyle = body;
  ctx.fillRect(sx - 9, sy - 8 + bob, 3, 6);
  ctx.fillRect(sx + 6, sy - 8 + bob, 3, 6);
  ctx.fillStyle = rock;
  ctx.fillRect(sx - 5, sy - 14 + bob, 10, 4);
  ctx.fillRect(sx - 3, sy - 16 + bob, 6, 2);
  ctx.fillStyle = rockHi;
  ctx.fillRect(sx - 5, sy - 14 + bob, 10, 1);
  ctx.fillRect(sx - 3, sy - 16 + bob, 6, 1);
  ctx.fillStyle = body;
  ctx.fillRect(sx - 3, sy - 7 + bob, 6, 4);
  if (!flash) {
    ctx.fillStyle = '#ff0';
    ctx.fillRect(sx - 2, sy - 6 + bob, 1, 1);
    ctx.fillRect(sx + 1, sy - 6 + bob, 1, 1);
  }
  ctx.fillStyle = '#f0e0a0';
  ctx.fillRect(sx - 2, sy - 4 + bob, 1, 1);
  ctx.fillRect(sx + 1, sy - 4 + bob, 1, 1);
}

function renderEnemies() {
  for (const e of enemies) {
    if (e.dead) continue;
    const sx = Math.round(e.x - cameraX);
    const sy = Math.round(e.y - cameraY);
    if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
    const flash = e.hitFlash > 0 ? '#fff' : null;
    const bob = Math.floor(Math.sin(e.walkPhase) + 0.5);
    switch(e.type) {
      case 'grunt': drawGruntSprite(sx, sy, flash, bob); break;
      case 'ghost': drawGhostSprite(sx, sy, flash, bob); break;
      case 'demon': drawDemonSprite(sx, sy, flash, bob); break;
      case 'sorcerer': drawSorcererSprite(sx, sy, flash, bob); break;
      case 'lobber': drawLobberSprite(sx, sy, flash, bob); break;
    }
    if (e.hp < e.maxHp) {
      const bw = 20;
      ctx.fillStyle = '#300';
      ctx.fillRect(sx - bw/2, sy - e.size - 8, bw, 3);
      ctx.fillStyle = '#f44';
      ctx.fillRect(sx - bw/2, sy - e.size - 8, bw * (e.hp / e.maxHp), 3);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - bw/2 - 0.5, sy - e.size - 8.5, bw + 1, 4);
    }
  }
}

function renderGenerators() {
  for (const g of generators) {
    if (g.hp <= 0) continue;
    const sx = Math.round(g.x - cameraX);
    const sy = Math.round(g.y - cameraY);
    if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
    const flashOn = g.hitFlash > 0;
    let stoneDk = '#3a2a18', stoneLt = '#6a5028', accent = '#d03030';
    if (g.spawnType === 'grunt') { stoneDk = '#2a3818'; stoneLt = '#4a6030'; accent = '#50d030'; }
    else if (g.spawnType === 'ghost') { stoneDk = '#2a2a3a'; stoneLt = '#5a5a7a'; accent = '#d0d0ff'; }
    else if (g.spawnType === 'demon') { stoneDk = '#3a1a1a'; stoneLt = '#6a3030'; accent = '#ff4020'; }
    if (flashOn) { stoneDk = '#fff'; stoneLt = '#fff'; accent = '#fff'; }
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(sx - 12, sy + 10, 24, 3);
    ctx.fillStyle = stoneDk;
    ctx.fillRect(sx - 12, sy + 4, 24, 8);
    ctx.fillStyle = stoneLt;
    ctx.fillRect(sx - 12, sy + 4, 24, 2);
    ctx.fillStyle = stoneDk;
    ctx.fillRect(sx - 12, sy + 9, 24, 1);
    ctx.fillStyle = stoneDk;
    ctx.fillRect(sx - 8, sy - 10, 16, 14);
    ctx.fillStyle = stoneLt;
    ctx.fillRect(sx - 8, sy - 10, 16, 2);
    ctx.fillRect(sx - 8, sy - 10, 2, 14);
    ctx.fillStyle = '#1a0c06';
    ctx.fillRect(sx + 6, sy - 10, 2, 14);
    ctx.fillStyle = '#1a0c06';
    ctx.fillRect(sx - 5, sy - 7, 10, 8);
    const pulse = 0.5 + Math.sin(Date.now() * 0.008) * 0.5;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = accent;
    ctx.fillRect(sx - 4, sy - 5, 3, 3);
    ctx.fillRect(sx + 1, sy - 5, 3, 3);
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = accent;
    ctx.globalAlpha = pulse * 0.7;
    ctx.fillRect(sx - 3, sy - 1, 6, 1);
    ctx.fillRect(sx - 2, sy, 4, 1);
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = stoneLt;
    ctx.fillRect(sx - 8, sy - 12, 2, 2);
    ctx.fillRect(sx - 2, sy - 13, 2, 3);
    ctx.fillRect(sx + 4, sy - 12, 2, 2);
    const bw = 22;
    ctx.fillStyle = '#300';
    ctx.fillRect(sx - bw/2, sy - 18, bw, 3);
    ctx.fillStyle = accent;
    ctx.fillRect(sx - bw/2, sy - 18, bw * (g.hp / g.maxHp), 3);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx - bw/2 - 0.5, sy - 18.5, bw + 1, 4);
  }
}

function renderProjectiles() {
  for (const p of projectiles) {
    const sx = Math.round(p.x - cameraX);
    const sy = Math.round(p.y - cameraY - (p.lobHeight || 0));
    if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
    if (p.isLobber) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(Math.round(p.x - cameraX) - 4, Math.round(p.y - cameraY) + 2, 8, 2);
      ctx.fillStyle = '#8a8878';
      ctx.fillRect(sx - 3, sy - 3, 6, 5);
      ctx.fillStyle = '#b0b0a0';
      ctx.fillRect(sx - 3, sy - 3, 6, 1);
      ctx.fillStyle = '#4a4838';
      ctx.fillRect(sx - 3, sy + 1, 6, 1);
    } else if (p.isEnemy) {
      ctx.fillStyle = 'rgba(255,128,32,0.4)';
      ctx.fillRect(sx - 4, sy - 4, 8, 8);
      ctx.fillStyle = '#f84020';
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillStyle = '#f8c040';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    } else {
      const ang = Math.atan2(p.dy, p.dx);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      ctx.fillStyle = 'rgba(255,240,120,0.35)';
      ctx.fillRect(sx - 4, sy - 4, 8, 8);
      ctx.fillStyle = '#f8d020';
      for (let i = -3; i <= 3; i++) {
        ctx.fillRect(sx + Math.round(i * ca) - 1, sy + Math.round(i * sa) - 1, 2, 2);
      }
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
  }
}

function renderDeathEntity() {
  if (!deathEntity) return;
  const sx = Math.round(deathEntity.x - cameraX);
  const sy = Math.round(deathEntity.y - cameraY);
  ctx.globalAlpha = 0.35 + Math.sin(Date.now() * 0.003) * 0.15;
  ctx.fillStyle = '#1a0030';
  ctx.fillRect(sx - 26, sy - 22, 52, 44);
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#8040c0';
  ctx.fillRect(sx - 20, sy - 18, 40, 36);
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = '#180a2a';
  ctx.fillRect(sx - 10, sy - 8, 20, 22);
  ctx.fillStyle = '#2a1648';
  ctx.fillRect(sx - 10, sy - 8, 20, 2);
  ctx.fillRect(sx - 10, sy - 8, 2, 22);
  ctx.fillStyle = '#0a0418';
  ctx.fillRect(sx - 10, sy + 12, 4, 3);
  ctx.fillRect(sx - 4, sy + 13, 3, 2);
  ctx.fillRect(sx + 2, sy + 12, 3, 3);
  ctx.fillRect(sx + 7, sy + 13, 3, 2);
  ctx.fillStyle = '#0a0418';
  ctx.fillRect(sx - 10, sy - 14, 20, 8);
  ctx.fillStyle = '#2a1648';
  ctx.fillRect(sx - 10, sy - 14, 20, 1);
  ctx.fillStyle = '#e8e4d0';
  ctx.fillRect(sx - 6, sy - 11, 12, 9);
  ctx.fillStyle = '#b8b4a0';
  ctx.fillRect(sx - 6, sy - 3, 12, 1);
  const glow = 0.5 + Math.sin(Date.now() * 0.01) * 0.5;
  ctx.fillStyle = '#000';
  ctx.fillRect(sx - 5, sy - 9, 4, 4);
  ctx.fillRect(sx + 1, sy - 9, 4, 4);
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#60e0ff';
  ctx.fillRect(sx - 4, sy - 8, 2, 2);
  ctx.fillRect(sx + 2, sy - 8, 2, 2);
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = '#000';
  ctx.fillRect(sx - 4, sy - 4, 1, 2);
  ctx.fillRect(sx - 2, sy - 4, 1, 2);
  ctx.fillRect(sx, sy - 4, 1, 2);
  ctx.fillRect(sx + 2, sy - 4, 1, 2);
  ctx.fillStyle = '#6a5030';
  ctx.fillRect(sx + 12, sy - 16, 2, 26);
  ctx.fillStyle = '#c8c8d0';
  ctx.fillRect(sx + 10, sy - 18, 10, 2);
  ctx.fillRect(sx + 14, sy - 16, 6, 2);
  ctx.fillRect(sx + 16, sy - 14, 4, 2);
  ctx.fillStyle = '#8080a0';
  ctx.fillRect(sx + 10, sy - 16, 10, 1);
  ctx.fillStyle = '#60e0ff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.strokeText('DEATH', sx, sy + 26);
  ctx.fillText('DEATH', sx, sy + 26);
}

function renderParticles() {
  for (const p of particles) {
    const sx = p.x - cameraX;
    const sy = p.y - cameraY;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(sx - p.size/2, sy - p.size/2, p.size, p.size);
  }
  ctx.globalAlpha = 1.0;
}

function renderHUD() {
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, W, 28);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FLOOR ' + floor, 10, 18);
  ctx.textAlign = 'center';
  ctx.fillText('ENEMIES: ' + enemies.length, W/2, 18);
  ctx.textAlign = 'right';
  const genCount = generators.filter(g => g.hp > 0).length;
  ctx.fillText('GENERATORS: ' + genCount, W - 10, 18);

  const barH = 40;
  const barW = W / Math.max(1, players.length);
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, H - barH, W, barH);
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    const bx = i * barW;
    ctx.fillStyle = p.alive ? p.color : '#555';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(p.className + (p.alive ? '' : ' (DEAD)'), bx + 4, H - barH + 14);
    if (p.alive) {
      const hpW = barW - 8;
      ctx.fillStyle = '#300';
      ctx.fillRect(bx + 4, H - barH + 18, hpW, 8);
      const hpRatio = Math.max(0, p.hp / p.maxHp);
      ctx.fillStyle = hpRatio < 0.25 ? '#f00' : hpRatio < 0.5 ? '#fa0' : '#0a0';
      ctx.fillRect(bx + 4, H - barH + 18, hpW * hpRatio, 8);
      ctx.fillStyle = '#fff';
      ctx.font = '9px monospace';
      ctx.fillText(Math.ceil(p.hp) + '/' + p.maxHp, bx + 4, H - barH + 25);
    }
    ctx.fillStyle = '#ff0';
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('K:' + p.keys + ' G:' + p.gold + ' S:' + p.score, bx + 4, H - barH + 37);
    if (p.alive) {
      if (p.specialTimer > 0) {
        const ratio = p.specialTimer / p.specialCooldown;
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(bx + barW - 30, H - barH + 2, 26, 10);
        ctx.fillStyle = p.color;
        ctx.fillRect(bx + barW - 30, H - barH + 2, 26 * (1 - ratio), 10);
      } else {
        ctx.fillStyle = p.color;
        ctx.font = '8px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('[SPEC]', bx + barW - 4, H - barH + 11);
      }
    }
  }

  const mmW = 100, mmH = 80;
  const mmX = W - mmW - 6, mmY = 32;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(mmX, mmY, mmW, mmH);
  const scaleX = mmW / MAP_W;
  const scaleY = mmH / MAP_H;
  for (const room of rooms) {
    ctx.fillStyle = '#223';
    ctx.fillRect(mmX + room.x * scaleX, mmY + room.y * scaleY, room.w * scaleX, room.h * scaleY);
  }
  ctx.fillStyle = '#0fc';
  ctx.fillRect(mmX + exitPos.x * scaleX - 1, mmY + exitPos.y * scaleY - 1, 3, 3);
  for (const p of players) {
    if (!p.alive) continue;
    ctx.fillStyle = p.color;
    const px = mmX + (p.x / TILE) * scaleX;
    const py = mmY + (p.y / TILE) * scaleY;
    ctx.fillRect(px - 1, py - 1, 3, 3);
  }
  for (const g of generators) {
    if (g.hp <= 0) continue;
    ctx.fillStyle = '#f0f';
    const gx = mmX + (g.x / TILE) * scaleX;
    const gy = mmY + (g.y / TILE) * scaleY;
    ctx.fillRect(gx - 1, gy - 1, 2, 2);
  }
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 1;
  ctx.strokeRect(mmX, mmY, mmW, mmH);

  if (warnings.length > 0) {
    for (let i = 0; i < warnings.length; i++) {
      const w = warnings[i];
      const alpha = Math.min(1, w.timer);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = w.color;
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(w.text, W / 2, 60 + i * 22);
    }
    ctx.globalAlpha = 1.0;
  }
}

function renderCRT() {
  if (!crtEnabled) return;
  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }
}

// ===== TITLE SCREEN =====
function renderTitle() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#333355';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.strokeStyle = '#222244';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.fillStyle = '#f80';
  ctx.font = 'bold 48px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAUNTLET', W/2, 130);
  ctx.fillStyle = '#a40';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('DEPTHS OF DOOM', W/2, 165);
  ctx.fillStyle = '#888';
  ctx.font = '14px monospace';
  ctx.fillText('A Roguelike Dungeon Crawler', W/2, 195);
  const classX = [W/2 - 200, W/2 - 70, W/2 + 70, W/2 + 200];
  const classInfo = [
    { key: 'warrior', sym: 'W' },
    { key: 'valkyrie', sym: 'V' },
    { key: 'wizard', sym: 'M' },
    { key: 'elf', sym: 'E' }
  ];
  for (let i = 0; i < 4; i++) {
    const def = CLASS_DEFS[classInfo[i].key];
    ctx.fillStyle = def.color;
    ctx.font = 'bold 14px monospace';
    ctx.fillText(def.name, classX[i], 240);
    ctx.fillStyle = '#888';
    ctx.font = '11px monospace';
    ctx.fillText(def.subtitle, classX[i], 258);
  }
  ctx.fillStyle = '#666';
  ctx.font = '11px monospace';
  ctx.fillText('UP TO 4 PLAYERS - LOCAL CO-OP', W/2, 300);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#555';
    ctx.fillText(CONTROLS[i].label, W/2, 330 + i * 18);
  }
  titleBlink += 0.03;
  if (Math.sin(titleBlink) > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('PRESS ANY KEY TO START', W/2, 440);
  }
  ctx.fillStyle = '#555';
  ctx.font = '10px monospace';
  ctx.fillText('PERMADEATH  |  BSP DUNGEONS  |  LOOT & SHOPS  |  HORDES OF ENEMIES', W/2, 500);
  ctx.fillText('GENERATORS  |  DEATH STALKS FLOOR 5+  |  TREASURE ROOMS', W/2, 518);
  renderCRT();
}

// ===== CHARACTER SELECT =====
function renderCharSelect() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f80';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SELECT YOUR HEROES', W/2, 50);
  const slotW = 180;
  const startX = (W - slotW * 4 - 30) / 2;
  for (let i = 0; i < 4; i++) {
    const sx = startX + i * (slotW + 10);
    const sy = 80;
    const joined = joinedPlayers[i];
    ctx.strokeStyle = joined ? '#fff' : '#444';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, slotW, 420);
    ctx.fillStyle = '#aaa';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PLAYER ' + (i + 1), sx + slotW/2, sy + 25);
    if (!joined) {
      ctx.fillStyle = '#555';
      ctx.font = '11px monospace';
      ctx.fillText('PRESS', sx + slotW/2, sy + 180);
      ctx.fillStyle = '#fa0';
      ctx.font = 'bold 13px monospace';
      const keyName = CONTROLS[i].attack === 'Space' ? 'SPACE' :
                      CONTROLS[i].attack === 'Enter' ? 'ENTER' :
                      CONTROLS[i].attack === 'KeyU' ? 'U' : 'NUM0';
      ctx.fillText(keyName, sx + slotW/2, sy + 200);
      ctx.fillStyle = '#555';
      ctx.font = '11px monospace';
      ctx.fillText('TO JOIN', sx + slotW/2, sy + 220);
    } else {
      const classKey = CLASS_KEYS[selectedClass[i]];
      const def = CLASS_DEFS[classKey];
      const px = sx + slotW/2;
      const py = sy + 110;
      ctx.fillStyle = '#110a04';
      ctx.fillRect(px - 40, py - 40, 80, 80);
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 40, py - 40, 80, 80);
      ctx.save();
      ctx.translate(px, py + 8);
      ctx.scale(2.5, 2.5);
      switch(classKey) {
        case 'warrior': drawWarriorSprite(0, 0, null, 0); break;
        case 'valkyrie': drawValkyrieSprite(0, 0, null, 0); break;
        case 'wizard': drawWizardSprite(0, 0, null, 0); break;
        case 'elf': drawElfSprite(0, 0, null, 0); break;
      }
      ctx.restore();
      ctx.fillStyle = '#fa0';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('<', sx + 20, sy + 105);
      ctx.fillText('>', sx + slotW - 20, sy + 105);
      ctx.fillStyle = def.color;
      ctx.font = 'bold 16px monospace';
      ctx.fillText(def.name, sx + slotW/2, sy + 155);
      ctx.fillStyle = '#888';
      ctx.font = '12px monospace';
      ctx.fillText(def.subtitle, sx + slotW/2, sy + 175);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#aaa';
      ctx.font = '11px monospace';
      const stats = [
        'HP: ' + def.hp,
        'SPD: ' + def.speed,
        'DMG: ' + def.damage,
        'ARM: ' + def.armor,
        'RNG: ' + def.range,
        'TYPE: ' + def.attackType.toUpperCase()
      ];
      for (let s = 0; s < stats.length; s++) {
        ctx.fillText(stats[s], sx + 20, sy + 210 + s * 18);
      }
      ctx.fillStyle = '#fa0';
      ctx.fillText('SPECIAL:', sx + 20, sy + 325);
      ctx.fillStyle = '#fff';
      ctx.fillText(def.special, sx + 20, sy + 343);
      ctx.fillStyle = '#888';
      const descLines = def.desc.split('\n');
      for (let d = 0; d < descLines.length; d++) {
        ctx.fillText(descLines[d], sx + 20, sy + 370 + d * 16);
      }
      ctx.textAlign = 'center';
    }
  }
  const anyJoined = joinedPlayers.some(j => j);
  if (anyJoined) {
    titleBlink += 0.03;
    if (Math.sin(titleBlink) > 0) {
      ctx.fillStyle = '#0f0';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ALL JOINED PLAYERS PRESS ATTACK TO BEGIN!', W/2, H - 25);
    }
  }
  ctx.fillStyle = '#555';
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LEFT/RIGHT TO CHANGE CLASS   |   ATTACK TO JOIN/READY', W/2, H - 6);
  renderCRT();
}

// ===== SHOP =====
function renderShop() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f80';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FLOOR ' + floor + ' SHOP', W/2, 35);
  ctx.fillStyle = '#888';
  ctx.font = '12px monospace';
  ctx.fillText('Navigate with movement keys, buy with ATTACK', W/2, 55);
  const cols = 4;
  const itemW = 180, itemH = 55;
  const gridX = (W - cols * itemW - (cols-1) * 8) / 2;
  const gridY = 75;
  for (let si = 0; si < shopItems.length; si++) {
    const item = shopItems[si];
    const col = si % cols;
    const row = Math.floor(si / cols);
    const ix = gridX + col * (itemW + 8);
    const iy = gridY + row * (itemH + 8);
    ctx.fillStyle = '#111';
    ctx.fillRect(ix, iy, itemW, itemH);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.strokeRect(ix, iy, itemW, itemH);
    ctx.fillStyle = item.rarity ? RARITY_COLORS[item.rarity] : '#aaa';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, ix + 5, iy + 16);
    ctx.fillStyle = '#888';
    ctx.font = '10px monospace';
    if (item.type === 'food') ctx.fillText('+' + item.bonus + ' HP', ix + 5, iy + 30);
    else if (item.type === 'potion') ctx.fillText('Full Heal', ix + 5, iy + 30);
    else ctx.fillText(item.type + ' +' + item.bonus, ix + 5, iy + 30);
    ctx.fillStyle = '#fa0';
    ctx.fillText(item.cost + 'g', ix + 5, iy + 44);
    for (let pi = 0; pi < players.length; pi++) {
      if (item.bought[pi]) {
        ctx.fillStyle = players[pi].color;
        ctx.fillRect(ix + itemW - 12 - pi * 10, iy + 4, 8, 8);
      }
    }
  }
  const barY = H - 60;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, barY, W, 60);
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p.alive) continue;
    const bx = 10 + i * (W / players.length);
    const si = shopCursors[i];
    const col = si % cols;
    const row = Math.floor(si / cols);
    const hx = gridX + col * (itemW + 8);
    const hy = gridY + row * (itemH + 8);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(hx - 1, hy - 1, itemW + 2, itemH + 2);
    ctx.fillStyle = p.color;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('P' + (i+1) + ' ' + p.className, bx, barY + 18);
    ctx.fillStyle = '#fa0';
    ctx.font = '11px monospace';
    ctx.fillText('Gold: ' + p.gold, bx, barY + 34);
    ctx.fillStyle = '#0a0';
    ctx.fillText('HP: ' + Math.ceil(p.hp) + '/' + p.maxHp, bx, barY + 48);
  }
  titleBlink += 0.03;
  if (Math.sin(titleBlink) > 0) {
    ctx.fillStyle = '#0f0';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS SPECIAL TO CONTINUE', W/2, barY - 8);
  }
  renderCRT();
}

// ===== LOOT SCREEN =====
function renderLootScreen() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0fc';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FLOOR ' + floor + ' COMPLETE!', W/2, 50);
  let y = 90;
  for (const summary of lootSummary) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(summary.name + ' - Score: ' + summary.score, W/2, y);
    y += 22;
    if (summary.loot.length > 0) {
      for (const l of summary.loot) {
        ctx.fillStyle = RARITY_COLORS[l.rarity];
        ctx.font = '12px monospace';
        ctx.fillText(l.name + ' (' + l.type + ' +' + l.bonus + ')', W/2, y);
        y += 18;
      }
    } else {
      ctx.fillStyle = '#555';
      ctx.font = '12px monospace';
      ctx.fillText('No loot collected', W/2, y);
      y += 18;
    }
    y += 10;
  }
  titleBlink += 0.03;
  if (Math.sin(titleBlink) > 0) {
    ctx.fillStyle = '#fa0';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('PRESS ANY KEY FOR SHOP', W/2, H - 50);
  }
  renderCRT();
}

// ===== GAME OVER =====
function renderGameOver() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f00';
  ctx.font = 'bold 40px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', W/2, 80);
  ctx.fillStyle = '#888';
  ctx.font = '16px monospace';
  ctx.fillText('Floor Reached: ' + gameOverStats.floor, W/2, 130);
  ctx.fillText('Enemies Slain: ' + gameOverStats.enemiesKilled, W/2, 155);
  ctx.fillText('Gold Collected: ' + gameOverStats.goldCollected, W/2, 180);
  let y = 230;
  if (gameOverStats.players) {
    for (const p of gameOverStats.players) {
      ctx.fillStyle = '#aaa';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(p.name, W/2, y);
      ctx.fillStyle = '#888';
      ctx.font = '12px monospace';
      ctx.fillText('Score: ' + p.score + '  Kills: ' + p.enemiesKilled + '  Gold: ' + p.gold, W/2, y + 20);
      y += 50;
    }
  }
  titleBlink += 0.03;
  if (Math.sin(titleBlink) > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('PRESS ANY KEY TO PLAY AGAIN', W/2, H - 60);
  }
  renderCRT();
}

function renderDamageNumbers() {
  ctx.textAlign = 'center';
  for (const d of damageNumbers) {
    const sx = d.x - cameraX;
    const sy = d.y - cameraY;
    const a = Math.max(0, d.life / d.maxLife);
    const scale = d.life > d.maxLife - 0.1 ? 1.4 : 1.0;
    ctx.globalAlpha = a;
    ctx.font = 'bold ' + Math.floor(12 * scale) + 'px monospace';
    ctx.fillStyle = '#000';
    ctx.fillText(d.text, sx + 1, sy + 1);
    ctx.fillStyle = d.color;
    ctx.fillText(d.text, sx, sy);
  }
  ctx.globalAlpha = 1.0;
}

// ===== GAMEPLAY RENDER =====
function renderGameplay() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  let ox = 0, oy = 0;
  if (shakeTime > 0 && shakeMag > 0) {
    ox = (Math.random() - 0.5) * 2 * shakeMag;
    oy = (Math.random() - 0.5) * 2 * shakeMag;
    cameraX += ox; cameraY += oy;
  }
  renderMap();
  renderItems();
  renderEnemies();
  renderGenerators();
  renderPlayers();
  renderProjectiles();
  renderDeathEntity();
  renderParticles();
  renderDamageNumbers();
  if (ox !== 0 || oy !== 0) { cameraX -= ox; cameraY -= oy; }
  if (flashAlpha > 0) {
    ctx.fillStyle = flashColor;
    ctx.globalAlpha = flashAlpha;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1.0;
  }
  renderHUD();
  renderCRT();
}
