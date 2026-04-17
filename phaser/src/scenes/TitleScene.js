import Phaser from 'phaser';

export default class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, height / 2 - 60, 'GAUNTLET', {
      fontFamily: 'monospace', fontSize: '64px', color: '#ffcc00',
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 10, 'DEPTHS OF DOOM', {
      fontFamily: 'monospace', fontSize: '24px', color: '#ff3333',
    }).setOrigin(0.5);

    const prompt = this.add.text(width / 2, height / 2 + 120, 'PRESS SPACE TO START', {
      fontFamily: 'monospace', fontSize: '18px', color: '#ffffff',
    }).setOrigin(0.5);

    this.tweens.add({ targets: prompt, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });

    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('Game'));
  }
}
