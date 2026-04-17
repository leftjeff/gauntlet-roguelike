import Phaser from 'phaser';
import { SHEET_ENV, SHEET_CHARS, SHEET_INDOORS } from '../sprites.js';

const SHEET_CONFIG = { frameWidth: 16, frameHeight: 16, margin: 0, spacing: 1 };

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.load.spritesheet(
      SHEET_ENV,
      'assets/kenney/rpg-pack/Spritesheet/roguelikeSheet_transparent.png',
      SHEET_CONFIG,
    );
    this.load.spritesheet(
      SHEET_CHARS,
      'assets/kenney/characters/Spritesheet/roguelikeChar_transparent.png',
      SHEET_CONFIG,
    );
    this.load.spritesheet(
      SHEET_INDOORS,
      'assets/kenney/indoors/Tilesheets/roguelikeIndoor_transparent.png',
      SHEET_CONFIG,
    );
  }

  create() {
    this.scene.start('Title');
  }
}
