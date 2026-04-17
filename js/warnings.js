'use strict';

// ===== WARNINGS =====
function addWarning(text, color) {
  warnings.push({ text, color, timer: 3.0 });
}

function updateWarnings(dt) {
  for (let i = warnings.length - 1; i >= 0; i--) {
    warnings[i].timer -= dt;
    if (warnings[i].timer <= 0) warnings.splice(i, 1);
  }
}
