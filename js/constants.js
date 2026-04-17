'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 800, H = 600;
const TILE = 24;
const MAP_W = 60, MAP_H = 50;

// ===== TILE TYPES =====
const FLOOR = 0, WALL = 1, DESTRUCTIBLE = 2, DOOR_LOCKED = 3, EXIT = 4;
const TRAP_SPIKES = 5, TRAP_POISON = 6, CORRIDOR = 7;

// ===== CLASS DEFINITIONS =====
const CLASS_DEFS = {
  warrior: {
    name: 'WARRIOR', subtitle: 'Thor', color: '#e22', darkColor: '#a11',
    hp: 800, maxHp: 800, speed: 90, damage: 30, armor: 5, range: 28,
    attackType: 'melee', special: 'Shield Bash', specialCooldown: 3000,
    desc: 'High melee damage\nHigh armor, Slow'
  },
  valkyrie: {
    name: 'VALKYRIE', subtitle: 'Thyra', color: '#44f', darkColor: '#22a',
    hp: 650, maxHp: 650, speed: 110, damage: 20, armor: 4, range: 28,
    attackType: 'melee', special: 'Shield Block', specialCooldown: 4000,
    desc: 'Balanced stats\nShield defense'
  },
  wizard: {
    name: 'WIZARD', subtitle: 'Merlin', color: '#ee2', darkColor: '#aa0',
    hp: 400, maxHp: 400, speed: 100, damage: 35, armor: 1, range: 180,
    attackType: 'ranged', special: 'Nova Blast', specialCooldown: 5000,
    desc: 'Ranged magic\nLow HP, High damage'
  },
  elf: {
    name: 'ELF', subtitle: 'Questor', color: '#2e2', darkColor: '#1a1',
    hp: 550, maxHp: 550, speed: 140, damage: 18, armor: 2, range: 160,
    attackType: 'ranged', special: 'Rapid Shot', specialCooldown: 3500,
    desc: 'Fast movement\nRanged bow attacks'
  }
};
const CLASS_KEYS = ['warrior', 'valkyrie', 'wizard', 'elf'];

// ===== PLAYER CONTROLS =====
const CONTROLS = [
  { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', attack: 'Space', special: 'KeyQ', label: 'P1: WASD+Space+Q' },
  { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', attack: 'Enter', special: 'ShiftRight', label: 'P2: Arrows+Enter+RShift' },
  { up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', attack: 'KeyU', special: 'KeyO', label: 'P3: IJKL+U+O' },
  { up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', attack: 'Numpad0', special: 'NumpadEnter', label: 'P4: Num8456+Num0+NumEnter' }
];

// ===== LOOT DEFINITIONS =====
const RARITY_COLORS = { common: '#aaa', uncommon: '#2f2', rare: '#44f', legendary: '#f80' };
const RARITY_NAMES = ['common', 'uncommon', 'rare', 'legendary'];
const RARITY_MULT = { common: 1, uncommon: 1.5, rare: 2.2, legendary: 3.5 };
const LOOT_TYPES = ['weapon', 'armor', 'boots', 'ring'];
const LOOT_NAMES = {
  weapon: ['Rusty Sword', 'Iron Blade', 'Steel Edge', 'Doom Cleaver'],
  armor: ['Leather Vest', 'Chain Mail', 'Plate Armor', 'Dragon Scale'],
  boots: ['Sandals', 'Light Boots', 'Speed Boots', 'Winged Shoes'],
  ring: ['Copper Ring', 'Silver Ring', 'Gold Ring', 'Ring of Power']
};

// ===== GENERATOR CAPS =====
const GEN_GLOBAL_CAP = 180;
const GEN_CONCURRENT_CAP = 6;
