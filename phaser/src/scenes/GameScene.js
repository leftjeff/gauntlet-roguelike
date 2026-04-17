import Phaser from 'phaser';
import { GameConfig } from '../main.js';
import { SHEET_ENV, SHEET_CHARS, FRAME } from '../sprites.js';

const { TILE, ROOM_W, ROOM_H } = GameConfig;
const SPRITE_SCALE = TILE / 16; // Kenney sprites are 16×16; upscale to match TILE.

function buildRoom() {
  const map = [];
  for (let y = 0; y < ROOM_H; y++) {
    const row = [];
    for (let x = 0; x < ROOM_W; x++) {
      const edge = x === 0 || y === 0 || x === ROOM_W - 1 || y === ROOM_H - 1;
      row.push(edge ? 1 : 0);
    }
    map.push(row);
  }
  for (let x = 6; x < 12; x++) map[6][x] = 1;
  for (let y = 10; y < 14; y++) map[y][16] = 1;
  return map;
}

export default class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    const map = buildRoom();

    this.walls = this.physics.add.staticGroup();
    for (let y = 0; y < ROOM_H; y++) {
      for (let x = 0; x < ROOM_W; x++) {
        const px = x * TILE + TILE / 2;
        const py = y * TILE + TILE / 2;
        if (map[y][x] === 1) {
          const w = this.walls.create(px, py, SHEET_ENV, FRAME.wall);
          w.setScale(SPRITE_SCALE).refreshBody();
        } else {
          this.add.image(px, py, SHEET_ENV, FRAME.floor).setScale(SPRITE_SCALE);
        }
      }
    }

    this.player = this.physics.add.sprite(3 * TILE + TILE / 2, 3 * TILE + TILE / 2, SHEET_CHARS, FRAME.warrior);
    this.player.setScale(SPRITE_SCALE);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.walls);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });

    this.add.text(8, 8, 'WASD / Arrows to move', {
      fontFamily: 'monospace', fontSize: '12px', color: '#888',
    }).setScrollFactor(0);
  }

  update() {
    const speed = 180;
    const p = this.player;
    const c = this.cursors;
    const k = this.wasd;

    let vx = 0, vy = 0;
    if (c.left.isDown  || k.left.isDown)  vx = -1;
    if (c.right.isDown || k.right.isDown) vx =  1;
    if (c.up.isDown    || k.up.isDown)    vy = -1;
    if (c.down.isDown  || k.down.isDown)  vy =  1;

    if (vx && vy) { vx *= Math.SQRT1_2; vy *= Math.SQRT1_2; }
    p.setVelocity(vx * speed, vy * speed);
  }
}
