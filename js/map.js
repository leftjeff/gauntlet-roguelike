'use strict';

// ===== BSP DUNGEON GENERATION =====
class BSPNode {
  constructor(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; this.left = null; this.right = null; this.room = null; }
}

function splitBSP(node, depth) {
  if (depth <= 0 || node.w < 12 || node.h < 12) return;
  const splitH = node.w > node.h ? false : (node.h > node.w ? true : Math.random() > 0.5);
  if (splitH) {
    const split = Math.floor(node.h * (0.35 + Math.random() * 0.3));
    if (split < 6 || node.h - split < 6) return;
    node.left = new BSPNode(node.x, node.y, node.w, split);
    node.right = new BSPNode(node.x, node.y + split, node.w, node.h - split);
  } else {
    const split = Math.floor(node.w * (0.35 + Math.random() * 0.3));
    if (split < 6 || node.w - split < 6) return;
    node.left = new BSPNode(node.x, node.y, split, node.h);
    node.right = new BSPNode(node.x + split, node.y, node.w - split, node.h);
  }
  splitBSP(node.left, depth - 1);
  splitBSP(node.right, depth - 1);
}

function createRooms(node) {
  if (!node) return;
  if (!node.left && !node.right) {
    const rw = Math.floor(4 + Math.random() * (node.w - 5));
    const rh = Math.floor(4 + Math.random() * (node.h - 5));
    const rx = node.x + Math.floor(Math.random() * (node.w - rw));
    const ry = node.y + Math.floor(Math.random() * (node.h - rh));
    node.room = { x: rx, y: ry, w: rw, h: rh, isTreasure: false };
    rooms.push(node.room);
    return;
  }
  createRooms(node.left);
  createRooms(node.right);
}

function getRoom(node) {
  if (node.room) return node.room;
  if (node.left) { const r = getRoom(node.left); if (r) return r; }
  if (node.right) { const r = getRoom(node.right); if (r) return r; }
  return null;
}

function connectRooms(node) {
  if (!node || !node.left || !node.right) return;
  connectRooms(node.left);
  connectRooms(node.right);
  const r1 = getRoom(node.left);
  const r2 = getRoom(node.right);
  if (!r1 || !r2) return;
  const cx1 = Math.floor(r1.x + r1.w / 2);
  const cy1 = Math.floor(r1.y + r1.h / 2);
  const cx2 = Math.floor(r2.x + r2.w / 2);
  const cy2 = Math.floor(r2.y + r2.h / 2);
  if (Math.random() > 0.5) {
    carveHCorridor(cx1, cx2, cy1);
    carveVCorridor(cy1, cy2, cx2);
  } else {
    carveVCorridor(cy1, cy2, cx1);
    carveHCorridor(cx1, cx2, cy2);
  }
}

function carveHCorridor(x1, x2, y) {
  const start = Math.min(x1, x2), end = Math.max(x1, x2);
  for (let x = start; x <= end; x++) {
    if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) {
      if (map[y][x] === WALL || map[y][x] === DESTRUCTIBLE) map[y][x] = CORRIDOR;
    }
  }
}

function carveVCorridor(y1, y2, x) {
  const start = Math.min(y1, y2), end = Math.max(y1, y2);
  for (let y = start; y <= end; y++) {
    if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) {
      if (map[y][x] === WALL || map[y][x] === DESTRUCTIBLE) map[y][x] = CORRIDOR;
    }
  }
}

function generateMap() {
  rooms = [];
  map = [];
  for (let y = 0; y < MAP_H; y++) {
    map[y] = [];
    for (let x = 0; x < MAP_W; x++) map[y][x] = WALL;
  }
  const root = new BSPNode(1, 1, MAP_W - 2, MAP_H - 2);
  splitBSP(root, 4 + Math.min(floor, 3));
  createRooms(root);
  if (rooms.length < 3) {
    rooms.push({ x: 5, y: 5, w: 8, h: 8, isTreasure: false });
    rooms.push({ x: 20, y: 20, w: 8, h: 8, isTreasure: false });
    rooms.push({ x: 35, y: 10, w: 8, h: 8, isTreasure: false });
  }
  for (const room of rooms) {
    for (let y = room.y; y < room.y + room.h && y < MAP_H; y++) {
      for (let x = room.x; x < room.x + room.w && x < MAP_W; x++) {
        if (x > 0 && x < MAP_W - 1 && y > 0 && y < MAP_H - 1) map[y][x] = FLOOR;
      }
    }
  }
  connectRooms(root);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      if (map[y][x] === FLOOR || map[y][x] === CORRIDOR) {
        if (Math.random() < 0.02) map[y][x] = DESTRUCTIBLE;
      }
    }
  }
  if (Math.random() < 0.4 + floor * 0.05 && rooms.length > 3) {
    const treasureRoom = rooms[rooms.length - 1];
    treasureRoom.isTreasure = true;
    const doorX = treasureRoom.x + Math.floor(treasureRoom.w / 2);
    const doorY = treasureRoom.y;
    if (doorY > 0) map[doorY][doorX] = DOOR_LOCKED;
  }
  for (const room of rooms) {
    if (room.isTreasure) continue;
    if (Math.random() < 0.25) {
      const dx = room.x + Math.floor(room.w / 2);
      const dy = room.y;
      if (dy > 0 && map[dy][dx] === FLOOR) {
        map[dy][dx] = DOOR_LOCKED;
      }
    }
  }
  for (let y = 1; y < MAP_H - 1; y++) {
    for (let x = 1; x < MAP_W - 1; x++) {
      if (map[y][x] === FLOOR || map[y][x] === CORRIDOR) {
        if (Math.random() < 0.015) map[y][x] = TRAP_SPIKES;
        else if (Math.random() < 0.01) map[y][x] = TRAP_POISON;
      }
    }
  }
  const lastRoom = rooms[rooms.length - 1];
  exitPos.x = lastRoom.x + Math.floor(lastRoom.w / 2);
  exitPos.y = lastRoom.y + Math.floor(lastRoom.h / 2);
  map[exitPos.y][exitPos.x] = EXIT;
}

function isWalkable(tx, ty) {
  if (tx < 0 || tx >= MAP_W || ty < 0 || ty >= MAP_H) return false;
  const t = map[ty][tx];
  return t === FLOOR || t === CORRIDOR || t === EXIT || t === TRAP_SPIKES || t === TRAP_POISON;
}

function isWalkableForGhost(tx, ty) {
  if (tx < 0 || tx >= MAP_W || ty < 0 || ty >= MAP_H) return false;
  return true;
}
