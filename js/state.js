'use strict';

// ===== GAME STATE =====
let gameState = 'title';
let floor = 1;
let players = [];
let enemies = [];
let projectiles = [];
let items = [];
let particles = [];
let generators = [];
let map = [];
let rooms = [];
let exitPos = { x: 0, y: 0 };
let cameraX = 0, cameraY = 0;
let titleBlink = 0;
let warnings = [];
let warningTimer = 0;
let shopItems = [];
let lootSummary = [];
let playersAtExit = new Set();
let deathSpawnTimer = 0;
let deathEntity = null;
let crtEnabled = true;
let floorStartTime = 0;
let totalGameTime = 0;
let enemiesKilledTotal = 0;
let goldCollectedTotal = 0;
let distanceMaps = [];
let distanceMapTimer = 0;
let joinedPlayers = [false, false, false, false];
let selectedClass = [0, 0, 0, 0];
let shopCursors = [0, 0, 0, 0];
let floorTransitionTimer = 0;
let gameOverStats = {};

// ===== JUICE / FEEL =====
let shakeMag = 0, shakeTime = 0;
let hitStopTimer = 0;
let damageNumbers = [];
let flashAlpha = 0, flashColor = '#fff';
