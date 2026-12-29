'use strict';
/* Stone physics: ice friction, late curl, sweeping, collisions, hog line. */
function addStone(team, x, y, vx, vy, spin) {
  const s = { team, x, y, vx, vy, spin, alive: true, touched: false, angle: Math.random() * 6 };
  stones.push(s); return s;
}
function burst(x, y) {
  for (let i = 0; i < 16; i++) particles.push({
    x, y, vx: (Math.random() - 0.5) * 190, vy: (Math.random() - 0.5) * 190, life: 0.45 });
}
function isSweeping(s) {
  return s === moving && s.team === 'red' && (keys.Shift || keys[' ']);
}
function stepPhysics(dt) {
  if (aiTimer > 0) { aiTimer -= dt * 60; if (aiTimer <= 0 && state === 'aim' && turn === 'blue') aiThrow(); }
  if (charging && state === 'aim' && turn === 'red') power = Math.min(1, power + dt * 0.75);
  let anyMoving = false;
  for (const s of stones) {
    if (!s.alive) continue;
    const speed = Math.hypot(s.vx, s.vy);
    if (speed < 2) { s.vx = s.vy = 0; continue; }
    anyMoving = true;
    const sweeping = isSweeping(s);
    const riding = onLane(s);
    const friction = (sweeping ? Math.min(SWEPT_FRICTION, iceFriction()) : iceFriction()) * (riding ? 0.9 : 1);
    const next = Math.max(0, speed - friction * dt), k = next / speed;
    s.vx *= k; s.vy *= k;
    /* Curl bites late: lateral drift grows as the stone slows.
       Sweeping holds the line straighter; A/D steers while sweeping. */
    const steer = sweeping ? ((keys.d || keys.D) ? 1 : (keys.a || keys.A) ? -1 : 0) : 0;
    const bend = (s.spin * (sweeping ? 1.0 : 3.4) * (riding ? 0.75 : 1) + steer * 6) *
      (1 - Math.min(1, next / 420)) * dt;
    const px = -s.vy / (speed || 1), py = s.vx / (speed || 1);
    s.vx += px * bend * 8; s.vy += py * bend * 8;
    s.x += s.vx * dt; s.y += s.vy * dt; s.angle += s.spin * dt * 1.4;
    if (s === moving) {
      trail.push({ x: s.x, y: s.y, a: 0.55, sweep: sweeping });
      if (sweeping && lane.length < 240 && (!lane.length || Math.hypot(s.x - lane[lane.length-1].x, s.y - lane[lane.length-1].y) > 18))
        lane.push({ x: s.x + 30, y: s.y, a: 1 }); /* brush burnishes ahead of the stone */
      if (trail.length > 280) trail.shift();
      if (sweeping) for (let i = 0; i < 3; i++) particles.push({
        x: s.x + 26 + Math.random() * 18, y: s.y - 24 + Math.random() * 48,
        vx: 40 + Math.random() * 60, vy: (Math.random() - 0.5) * 50, life: 0.5 });
    }
    if (s.x > house.x + house.r + STONE_R || s.y < sheet.y - 10 || s.y > sheet.y + sheet.h + 10) /* fully past the back line: removed */
      s.alive = false;
  }
  collideStones();
  particles = particles.filter(p => (p.life -= dt) > 0);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; }
  for (const t of trail) t.a *= 0.995;
  if (state === 'slide' && !anyMoving) finishThrow();
}
function collideStones() {
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
    if (!a.alive || !b.alive) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0 && d < 2 * STONE_R) {
      const nx = dx / d, ny = dy / d, overlap = (2 * STONE_R - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (p > 0) {
        a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny;
        a.touched = b.touched = true;
        burst((a.x + b.x) / 2, (a.y + b.y) / 2); contactSound(p);
      }
    }
  }
}
function finishThrow() {
  /* Hog line: a stone that stops short without touching another is removed. */
  if (moving && moving.alive && !moving.touched && moving.x < HOG_X) {
    moving.alive = false; setMsg('Hogged! Short of the hog line — stone removed.');
  }
  lastTrail = trail.slice(); /* ghost of the last stone, for the next read */
  for (const p of lane) p.a *= 0.82; lane = lane.filter(p => p.a > 0.18);
  moving = null;
  if (thrown.red >= PER_END && thrown.blue >= PER_END) return scoreEnd();
  turn = turn === 'red' ? 'blue' : 'red'; state = 'aim'; power = 0;
  if (!msg.textContent.startsWith('Hogged'))
    setMsg(turn === 'red' ? 'Your throw — call the shot.' : 'Blue to throw…');
  updateHud(); maybeAI();
}
