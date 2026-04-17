'use strict';

// ===== INPUT =====
const keys = {};
const keysJustPressed = {};
document.addEventListener('keydown', e => {
  if (!keys[e.code]) keysJustPressed[e.code] = true;
  keys[e.code] = true;
  e.preventDefault();
});
document.addEventListener('keyup', e => { keys[e.code] = false; e.preventDefault(); });
function justPressed(code) { return !!keysJustPressed[code]; }
function clearJustPressed() { for (let k in keysJustPressed) delete keysJustPressed[k]; }
