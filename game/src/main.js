'use strict';
/* Match flow: ends, hammer, delivery, screenshot presets (?shot=2 sweep, ?shot=3 score,
   ?shot=4 final-end hammer), main loop. Screenshot presets only set up a scene; play is identical. */
function resetMatch() {
  endNo = 1; score = { red: 0, blue: 0 }; hammer = 'blue';
  winner = null; endHistory = []; paused = false; demo = false;
  startEnd();
}
function startEnd() {
  stones = []; trail = []; particles = []; lane = []; lastTrail = [];
  thrown = { red: 0, blue: 0 };
  turn = hammer === 'red' ? 'blue' : 'red';
  state = 'aim'; power = 0; lastScore = '';
  ice = ICE_CONDITIONS[(endNo - 1) % ICE_CONDITIONS.length];
  setMsg(turn === 'red' ? 'Your throw — aim for the button.' : 'Blue throws first this end.');
  updateHud(); maybeAI();
}
function throwStone(team, angle, speed, spin) {
  if (demo) demo = false; /* cover scene is a real end-6 position: play the last stones out */
  const s = addStone(team, hack.x, hack.y,
    Math.cos(angle) * speed, Math.sin(angle) * speed, spin);
  thrown[team]++; moving = s; state = 'slide';
  deliverySound(team);
  setMsg(team === 'red' ? 'Sweep with Shift — A/D steers the curl!'
                        : 'Blue stone sliding…');
  updateHud();
}
function seedHouseStones() {
  addStone('blue', house.x - 38, house.y - 30, 0, 0, 1);
  addStone('red', house.x + 24, house.y + 42, 0, 0, -1);
  addStone('blue', house.x - 120, house.y + 86, 0, 0, 1);
  addStone('red', house.x - 205, house.y - 58, 0, 0, 1);   /* red guard */
  addStone('blue', house.x + 66, house.y - 52, 0, 0, -1);
  addStone('red', house.x - 74, house.y + 18, 0, 0, 1);
}
function seedBrushTrail() {
  trail = [];
  for (let i = 0; i < 30; i++)
    trail.push({ x: 640 + i * 9, y: house.y + 118 - i * 0.8, a: 0.4, sweep: i > 18 });
}
function seedLane() {
  lane = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    lane.push({ x: 500 + t * 520, y: house.y + 96 - Math.sin(t * 2.4) * 78 - t * 42, a: 0.45 + t * 0.55 });
  }
  lastTrail = lane.map(p => ({ x: p.x, y: p.y - 14, a: 0.4, sweep: false }));
}
/* Opening scene: a live end 6, so the first screen already shows the
   house, both teams, a brush trail, end, hammer and score. */
resetMatch(); demo = true;
endNo = 6; score = { red: 5, blue: 4 }; hammer = 'red';
endHistory = [{ team: 'red', pts: 2 }, { team: 'blue', pts: 1 },
  { team: 'red', pts: 1 }, { team: 'blue', pts: 3 }, { team: 'red', pts: 2 }];
thrown = { red: 3, blue: 3 }; turn = 'red'; state = 'aim'; power = 0.62;
seedHouseStones(); seedBrushTrail(); seedLane();
setMsg('End 6 — hammer with RED. Draw for two!');
updateHud();
const shot = new URLSearchParams(location.search).get('shot');
if (shot === '2') {
  demo = false; state = 'slide'; power = 0;
  stones = []; seedHouseStones();
  moving = addStone('red', 752, 322, 150, -18, 1); moving.touched = true;
  keys.Shift = true; seedBrushTrail();
  for (let i = 0; i < 26; i++) particles.push({
    x: 770 + Math.random() * 40, y: 292 + Math.random() * 60,
    vx: 50, vy: 0, life: 0.5 });
  setMsg('Sweep with Shift — A/D steers the curl!');
}
if (shot === '3') {
  demo = false; state = 'between'; power = 0;
  lastScore = 'RED scores 2 in end 6!'; score = { red: 7, blue: 4 };
  stones = []; seedHouseStones(); seedBrushTrail(); seedLane(); updateHud();
  setTimeout(() => { if (state === 'between') startEnd(); }, 2600);
}
if (shot === '4') {
  demo = false; endNo = 8; score = { red: 6, blue: 6 }; hammer = 'red';
  endHistory.push({ team: 'blue', pts: 1 }, { team: 'red', pts: 1 });
  thrown = { red: 3, blue: 4 }; turn = 'red'; state = 'aim'; power = 0.58;
  stones = []; seedHouseStones(); seedBrushTrail(); seedLane();
  setMsg('Final end, tied — hammer shot for the match!');
  updateHud();
}
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!paused) stepPhysics(dt);
  if (state === 'slide') updateHud(); /* live counting label follows the stones */
  draw();
  requestAnimationFrame(frame);
}
document.getElementById('restart').onclick = resetMatch;
requestAnimationFrame(frame);
