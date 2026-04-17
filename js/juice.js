'use strict';

// ===== JUICE HELPERS =====
function addShake(mag, dur) {
  shakeMag = Math.max(shakeMag, mag);
  shakeTime = Math.max(shakeTime, dur);
}
function addHitStop(dur) { hitStopTimer = Math.max(hitStopTimer, dur); }
function addFlash(a, c) {
  if (a > flashAlpha) { flashAlpha = a; flashColor = c || '#fff'; }
}
function addDamageNumber(x, y, amt, color) {
  damageNumbers.push({
    x, y: y - 6, text: '' + Math.max(1, Math.round(amt)),
    color: color || '#fff',
    life: 0.75, maxLife: 0.75,
    vy: -38, vx: (Math.random() - 0.5) * 20
  });
  if (damageNumbers.length > 60) damageNumbers.splice(0, damageNumbers.length - 60);
}
function updateDamageNumbers(dt) {
  for (let i = damageNumbers.length - 1; i >= 0; i--) {
    const d = damageNumbers[i];
    d.x += d.vx * dt; d.y += d.vy * dt;
    d.vy += 60 * dt;
    d.life -= dt;
    if (d.life <= 0) damageNumbers.splice(i, 1);
  }
}
