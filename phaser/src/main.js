import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import GameScene from './scenes/GameScene.js';

const TILE = 32;
const ROOM_W = 25;
const ROOM_H = 18;

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#000',
  pixelArt: true,
  width: TILE * ROOM_W,
  height: TILE * ROOM_H,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  scene: [BootScene, TitleScene, GameScene],
};

export const GameConfig = { TILE, ROOM_W, ROOM_H };

new Phaser.Game(config);
