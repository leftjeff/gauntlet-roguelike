'use strict';

// ===== PATHFINDING (BFS Distance Maps) =====
function computeDistanceMap(startX, startY, ghostMode) {
  const dist = [];
  for (let y = 0; y < MAP_H; y++) {
    dist[y] = new Float32Array(MAP_W);
    dist[y].fill(9999);
  }
  const sx = Math.floor(startX / TILE);
  const sy = Math.floor(startY / TILE);
  if (sx < 0 || sx >= MAP_W || sy < 0 || sy >= MAP_H) return dist;
  dist[sy][sx] = 0;
  const queue = [[sx, sy]];
  let head = 0;
  const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
  while (head < queue.length && head < 3000) {
    const [cx, cy] = queue[head++];
    const nd = dist[cy][cx] + 1;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) continue;
      if (nd < dist[ny][nx]) {
        const walkable = ghostMode ? isWalkableForGhost(nx, ny) : isWalkable(nx, ny);
        if (walkable) {
          dist[ny][nx] = nd;
          queue.push([nx, ny]);
        }
      }
    }
  }
  return dist;
}

function updateDistanceMaps() {
  distanceMaps = [];
  for (const p of players) {
    if (p.alive) {
      distanceMaps.push({
        normal: computeDistanceMap(p.x, p.y, false),
        ghost: computeDistanceMap(p.x, p.y, true),
        player: p
      });
    }
  }
}

function getNearestPlayerDir(ex, ey, phaseWalls) {
  const etx = Math.floor(ex / TILE);
  const ety = Math.floor(ey / TILE);
  let bestDist = 9999;
  let bestDx = 0, bestDy = 0;
  for (const dm of distanceMaps) {
    const dmap = phaseWalls ? dm.ghost : dm.normal;
    if (etx < 0 || etx >= MAP_W || ety < 0 || ety >= MAP_H) continue;
    const d = dmap[ety][etx];
    if (d < bestDist) {
      bestDist = d;
      const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
      let minNd = d;
      let bx = 0, by = 0;
      for (const [ddx, ddy] of dirs) {
        const nx = etx + ddx, ny = ety + ddy;
        if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) continue;
        if (dmap[ny][nx] < minNd) {
          minNd = dmap[ny][nx];
          bx = ddx; by = ddy;
        }
      }
      bestDx = bx; bestDy = by;
    }
  }
  return { dx: bestDx, dy: bestDy, dist: bestDist };
}

function getNearestPlayer(x, y) {
  let best = null, bestD = Infinity;
  for (const p of players) {
    if (!p.alive) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return { player: best, dist: bestD };
}
