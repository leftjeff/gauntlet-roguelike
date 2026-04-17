'use strict';

// ===== MAIN LOOP =====
let lastTime = 0;

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  switch(gameState) {
    case 'title': updateTitle(dt); break;
    case 'charselect': updateCharSelect(dt); break;
    case 'playing': updatePlaying(dt); break;
    case 'shop': updateShop(dt); break;
    case 'lootscreen': updateLootScreen(dt); break;
    case 'gameover': updateGameOver(dt); break;
  }

  switch(gameState) {
    case 'title': renderTitle(); break;
    case 'charselect': renderCharSelect(); break;
    case 'playing': renderGameplay(); break;
    case 'shop': renderShop(); break;
    case 'lootscreen': renderLootScreen(); break;
    case 'gameover': renderGameOver(); break;
  }

  clearJustPressed();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
