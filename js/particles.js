'use strict';

// ===== PARTICLES =====
function spawnParticles(x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = speed * (0.3 + Math.random() * 0.7);
    particles.push({
      x, y, dx: Math.cos(angle) * spd, dy: Math.sin(angle) * spd,
      life: 0.3 + Math.random() * 0.4, maxLife: 0.7,
      color, size: 1 + Math.random() * 3
    });
  }
  if (particles.length > 300) particles.splice(0, particles.length - 300);
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}
