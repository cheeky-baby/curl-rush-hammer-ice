'use strict';
/* Rendering: pebbled sheet, house rings, stones, sweepers, scoreboard. */
function line(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function ring(r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(house.x, house.y, r, 0, 7); ctx.fill(); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function drawSheet() {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#c9e7f6'); g.addColorStop(0.6, '#eef9fe'); g.addColorStop(1, '#d7eef9');
  ctx.fillStyle = '#123a5e'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = g; ctx.fillRect(sheet.x, sheet.y, sheet.w, sheet.h);
  /* pebbled ice, deterministic so every render matches */
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 420; i++) {
    const x = sheet.x + ((i * 173) % sheet.w), y = sheet.y + ((i * 271) % sheet.h);
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(70,130,170,.22)'; ctx.lineWidth = 1;
  for (let x = sheet.x + 40; x < sheet.x + sheet.w; x += 46) line(x, sheet.y, x, sheet.y + sheet.h);
  /* boards with original rink character */
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 17px Verdana';
  ctx.fillText('★ CURL RUSH ARENA ★  HAMMER ICE  ★  EST. 2026  ★', 360, 38);
  ctx.fillStyle = '#9fd0ee'; ctx.font = 'bold 15px Verdana';
  ctx.fillText('RED = YOU', 92, 38); ctx.fillText('BLUE = AI SKIP · LV' + difficulty, 1030, 38);
  ctx.fillStyle = '#ffd166'; ctx.fillText('SWEEP TO CUT A POLISHED LANE — THEN RIDE IT HOME', 430, 540);
  ctx.strokeStyle = '#2c6e9b'; ctx.lineWidth = 4; ctx.strokeRect(sheet.x, sheet.y, sheet.w, sheet.h);
  ctx.strokeStyle = 'rgba(200,40,40,.8)'; ctx.lineWidth = 6;
  line(HOG_X, sheet.y, HOG_X, sheet.y + sheet.h);
  line(house.x, sheet.y, house.x, sheet.y + sheet.h);
  ctx.strokeStyle = 'rgba(40,90,160,.5)'; ctx.lineWidth = 3;
  line(sheet.x, house.y, sheet.x + sheet.w, house.y);
  ctx.fillStyle = '#33475b'; ctx.fillRect(hack.x - 26, hack.y - 34, 10, 68);
  /* Label sits below the scoreboard box so it is never covered by it. */
  ctx.fillStyle = 'rgba(255,255,255,.88)'; rr(HOG_X + 6, sheet.y + 98, 76, 20, 6); ctx.fill();
  ctx.fillStyle = '#7a1f2b'; ctx.font = 'bold 13px Verdana'; ctx.fillText('HOG LINE', HOG_X + 12, sheet.y + 112);
  ring(house.r, '#2f6fb4'); ring(house.r * 0.72, '#ffffff');
  ring(house.r * 0.46, '#d63a3a'); ring(house.r * 0.2, '#ffffff'); ring(9, '#d63a3a');
  ctx.fillStyle = '#17324d'; ctx.font = 'bold 13px Verdana';
  ctx.fillText('HOUSE', house.x - 26, house.y - house.r - 8);
}
function drawLane() {
  if (lane.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[34, 'rgba(0,210,255,.20)'], [18, 'rgba(0,225,255,.34)'], [6, 'rgba(190,250,255,.75)']]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    lane.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.stroke();
  }
  const mid = lane[Math.floor(lane.length * 0.45)];
  ctx.fillStyle = 'rgba(6,60,90,.88)'; rr(mid.x - 72, mid.y - 52, 150, 24, 12); ctx.fill();
  ctx.fillStyle = '#aef3ff'; ctx.font = 'bold 14px Verdana';
  ctx.fillText('✦ POLISHED LANE', mid.x - 62, mid.y - 35);
  ctx.restore();
}
function drawGhost() {
  ctx.save(); ctx.setLineDash([3, 9]); ctx.strokeStyle = 'rgba(90,110,140,.55)'; ctx.lineWidth = 3;
  ctx.beginPath();
  lastTrail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.stroke(); ctx.restore();
}
function drawMagnifier() {
  const cx = 1128, cy = 428, r = 54, k = 0.22;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  ctx.fillStyle = '#e8f6fd'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const ringAt = (rr2, c) => { ctx.fillStyle = c; ctx.beginPath();
    ctx.arc(cx, cy, rr2 * k * 1.9, 0, 7); ctx.fill(); };
  ringAt(house.r, '#2f6fb4'); ringAt(house.r * .72, '#fff');
  ringAt(house.r * .46, '#d63a3a'); ringAt(house.r * .2, '#fff');
  for (const s of stones) if (s.alive) {
    ctx.fillStyle = s.team === 'red' ? '#d63a3a' : '#2f6fb4';
    ctx.beginPath();
    ctx.arc(cx + (s.x - house.x) * k * 1.9, cy + (s.y - house.y) * k * 1.9, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.fillStyle = '#17324d'; ctx.font = 'bold 12px Verdana';
  ctx.fillText('HOUSE ×2', cx - 34, cy - r - 8);
}
function drawBrushTrail() {
  for (const t of trail) {
    ctx.fillStyle = t.sweep ? 'rgba(255,190,60,' + t.a + ')' : 'rgba(120,180,215,' + t.a * 0.8 + ')';
    ctx.beginPath(); ctx.ellipse(t.x, t.y, t.sweep ? 32 : 17, t.sweep ? 16 : 9, 0, 0, 7); ctx.fill();
  }
}
function drawAimGuide() {
  if (state !== 'aim' || turn !== 'red') return;
  const ang = Math.atan2(mouse.y - hack.y, mouse.x - hack.x);
  ctx.save(); ctx.setLineDash([10, 9]); ctx.strokeStyle = 'rgba(20,70,110,.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hack.x, hack.y);
  ctx.quadraticCurveTo(hack.x + Math.cos(ang) * 430, hack.y + Math.sin(ang) * 430 + curl * 46,
    hack.x + Math.cos(ang) * 820, hack.y + Math.sin(ang) * 820 + curl * 150);
  ctx.stroke(); ctx.restore();
  drawStone({ team: 'red', x: hack.x, y: hack.y, angle: 0 });
  const call = SHOT_CALLS[shotCall], spd = call.min + power * (call.max - call.min);
  const land = Math.min(1150, spd * spd / (2 * iceFriction()));
  const lx = hack.x + Math.cos(ang) * land, ly = hack.y + Math.sin(ang) * land + curl * land * 0.13;
  ctx.strokeStyle = '#d63a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(lx, ly, 17, 0, 7); ctx.stroke();
  line(lx - 24, ly, lx + 24, ly); line(lx, ly - 24, lx, ly + 24);
  /* weight meter with guard / draw / takeout zones */
  ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(120, 470, 320, 28, 14); ctx.fill();
  ctx.fillStyle = power > 0.82 ? '#d63a3a' : '#2f9e5f';
  rr(124, 474, 312 * power, 20, 10); ctx.fill();
  ctx.fillStyle = '#17324d'; ctx.font = 'bold 15px Verdana';
  ctx.fillText(call.label + ' WEIGHT  ' + (curl > 0 ? '↻ curl right' : '↺ curl left') + ' (A/D)', 128, 462);
}
function drawStone(s) {
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.fillStyle = 'rgba(30,60,90,.28)';
  ctx.beginPath(); ctx.ellipse(4, 7, STONE_R, STONE_R * 0.82, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(-7, -8, 3, 0, 0, STONE_R);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#cfd9de'); g.addColorStop(1, '#8fa3ad');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5d7280'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = s.team === 'red' ? '#d63a3a' : '#2f6fb4';
  ctx.beginPath(); ctx.arc(0, 0, STONE_R * 0.62, 0, 7); ctx.fill();
  ctx.rotate(s.angle || 0); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  line(-11, 0, 11, 0); ctx.restore();
}
function drawSweepers(s) {
  for (const dy of [-44, 44]) {
    ctx.save(); ctx.translate(s.x + 36, s.y + dy);
    ctx.strokeStyle = '#17324d'; ctx.lineWidth = 6; ctx.lineCap = 'round'; line(0, -16, -22, 14);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(3, -24, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5; line(-4, -8, -36, 20);
    ctx.fillStyle = '#ff9f2e'; ctx.fillRect(-48, 18, 28, 9); ctx.restore();
  }
}
function drawScoreboard() {
  ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(86, 66, 430, 40, 10); ctx.fill();
  ctx.fillStyle = '#17324d'; ctx.font = 'bold 14px Verdana';
  let text = 'ENDS ';
  for (let i = 0; i < ENDS; i++) {
    const e = endHistory[i];
    text += (i + 1) + ':' + (e ? (e.team === 'blank' ? '–' : e.team[0].toUpperCase() + e.pts) : '·') + ' ';
  }
  ctx.fillText(text + ' AI Lv' + difficulty + (paused ? ' ⏸ PAUSED' : ''), 96, 91);
  if (lastScore && state !== 'aim') {
    ctx.fillStyle = 'rgba(10,40,70,.82)'; rr(390, 86, 500, 58, 16); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 27px Verdana'; ctx.textAlign = 'center';
    ctx.fillText(winner || lastScore, 640, 124); ctx.textAlign = 'left';
  }
  if (winner) {
    ctx.fillStyle = 'rgba(10,40,70,.55)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 64px Verdana'; ctx.textAlign = 'center';
    ctx.fillText(winner, 640, 270);
    ctx.font = 'bold 30px Verdana'; ctx.fillText('RED ' + score.red + ' — ' + score.blue + ' BLUE', 640, 325);
    ctx.font = '20px Verdana'; ctx.fillText('Press R for a new match', 640, 365);
    ctx.textAlign = 'left';
  }
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  drawSheet(); drawLane(); drawGhost(); drawBrushTrail(); drawAimGuide();
  for (const s of stones) if (s.alive) drawStone(s);
  /* Gold halo on the stones that are counting right now. */
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4;
  for (const s of liveCount().stones) {
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 5, 0, 7); ctx.stroke();
  }
  for (const p of particles) {
    ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, p.life * 1.6) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, 7); ctx.fill();
  }
  if (state === 'slide' && moving && moving.team === 'red') drawSweepers(moving);
  drawMagnifier(); drawScoreboard();
}
