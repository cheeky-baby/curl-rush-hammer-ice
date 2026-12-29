'use strict';
/* Curl Rush: Hammer Ice — sheet geometry, match state, shot calls. */
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const hud = document.getElementById('hud'), msg = document.getElementById('msg');
const W = 1280, H = 560;
const sheet = { x: 70, y: 55, w: 1140, h: 450 };
const house = { x: 1035, y: 280, r: 118 };
const hack = { x: 190, y: 280 };
const HOG_X = 430, STONE_R = 21, ENDS = 8, PER_END = 4;
const ICE_FRICTION = 55, SWEPT_FRICTION = 44; /* sweeping carries ~25% farther, not 2.3x */
/* Ice changes every end: keen ice runs long, heavy ice dies early. */
const ICE_CONDITIONS = [
  { label: 'KEEN', friction: 46 }, { label: 'STANDARD', friction: 55 },
  { label: 'HEAVY', friction: 64 }, { label: 'STANDARD', friction: 55 }];
let ice = ICE_CONDITIONS[1];
function iceFriction() { return ice.friction; }
const SHOT_CALLS = {
  guard:   { label: 'GUARD',   min: 200, max: 300, hint: 'GUARD — park in front of the house and block the path.' },
  draw:    { label: 'DRAW',    min: 230, max: 360, hint: 'DRAW — land in the house, button weight is mid-bar.' },
  takeout: { label: 'TAKEOUT', min: 360, max: 580, hint: 'TAKEOUT — knock their stone out and roll clear.' },
  freeze:  { label: 'FREEZE',  min: 240, max: 380, hint: 'FREEZE — touch their counter and stop beside it.' }
};
let stones = [], trail = [], particles = [], state = 'aim';
/* Original mechanic — the Polished Lane: sweeping burnishes a glowing lane
   into the ice. Later stones riding it run ~10% freer and bend ~25% less,
   so a swept line becomes a road both teams can borrow. It fades a little
   after every throw and is re-cut fresh each end. */
let lane = [], lastTrail = [];
function onLane(s) {
  if (Math.hypot(s.vx, s.vy) > 380) return false; /* takeout weight barely feels it */
  for (const p of lane) if (p.a > 0.25 && Math.hypot(s.x - p.x, s.y - p.y) < 36) return true;
  return false;
}
let mouse = { x: 980, y: 250, down: false }, keys = {};
let power = 0, charging = false, curl = 1, shotCall = 'draw';
let endNo = 1, score = { red: 0, blue: 0 }, hammer = 'blue';
let thrown = { red: 0, blue: 0 }, turn = 'red', moving = null;
let aiTimer = 0, winner = null, lastScore = '', endHistory = [];
let difficulty = 2, paused = false, muted = false, demo = true;
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function setMsg(s) { msg.textContent = s; }
function updateHud() {
  const text = 'END ' + endNo + '/' + ENDS + '   🔨 HAMMER: ' + hammer.toUpperCase() +
    '   SCORE  RED ' + score.red + ' — ' + score.blue + ' BLUE' +
    '   Stones R ' + (PER_END - thrown.red) + ' · B ' + (PER_END - thrown.blue) +
    '   ICE ' + ice.label + countingLabel();
  if (hud.textContent !== text) hud.textContent = text;
}
function countingStone() {
  const inHouse = stones.filter(s => s.alive && dist(s, house) <= house.r + STONE_R * 0.4)
    .sort((a, b) => dist(a, house) - dist(b, house));
  return inHouse[0] || null;
}

/* Live count: who is scoring right now, and by how many. */
function liveCount() {
  const inHouse = stones.filter(s => s.alive && dist(s, house) <= house.r + STONE_R * 0.4)
    .sort((a, b) => dist(a, house) - dist(b, house));
  if (!inHouse.length) return { team: null, pts: 0, stones: [] };
  const team = inHouse[0].team, scoring = [];
  for (const s of inHouse) { if (s.team === team) scoring.push(s); else break; }
  return { team, pts: scoring.length, stones: scoring };
}
function countingLabel() {
  const c = liveCount();
  return c.team ? '   COUNTING ' + c.team.toUpperCase() + ' +' + c.pts : '   COUNTING —';
}
