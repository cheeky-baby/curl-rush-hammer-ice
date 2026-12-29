'use strict';
/* Input: mouse aim, hold-to-charge weight, curl keys, shot-call buttons. */
function releaseThrow() {
  if (!charging) return;
  charging = false;
  if (paused || state !== 'aim' || turn !== 'red') return;
  const call = SHOT_CALLS[shotCall];
  /* Clamp aim to a forward cone: no throwing backwards off the sheet. */
  const angle = Math.max(-0.55, Math.min(0.55, Math.atan2(mouse.y - hack.y, mouse.x - hack.x)));
  throwStone('red', angle, call.min + power * (call.max - call.min), curl);
}
function setShotCall(name) {
  shotCall = name;
  document.querySelectorAll('#shots button').forEach(b =>
    b.classList.toggle('on', b.dataset.shot === name));
  setMsg(SHOT_CALLS[name].hint);
}
cv.addEventListener('mousemove', e => {
  const r = cv.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * W / r.width;
  mouse.y = (e.clientY - r.top) * H / r.height;
});
cv.addEventListener('mousedown', () => {
  if (state === 'aim' && turn === 'red' && !paused) { charging = true; power = 0; }
});
window.addEventListener('mouseup', releaseThrow);
window.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (state === 'aim' && (e.key === 'a' || e.key === 'A')) curl = -1; /* sliding A/D steers, must not flip next curl */
  if (state === 'aim' && (e.key === 'd' || e.key === 'D')) curl = 1;
  if (e.key === 'q' || e.key === 'Q') setShotCall('guard');
  if (e.key === 'w' || e.key === 'W') setShotCall('draw');
  if (e.key === 'e' || e.key === 'E') setShotCall('takeout');
  if (e.key === 'f' || e.key === 'F') setShotCall('freeze');
  if (e.key === ' ' && state === 'aim' && turn === 'red' && !charging && !paused) {
    charging = true; power = 0; e.preventDefault();
  }
  if (e.key === 'r' || e.key === 'R') resetMatch();
  if (e.key === 'p' || e.key === 'P') {
    paused = !paused; setMsg(paused ? 'Paused — press P to resume.' : 'Resumed.');
  }
  if (e.key === 'm' || e.key === 'M') {
    muted = !muted; setMsg(muted ? 'Sound off.' : 'Sound on.');
  }
  if (['1', '2', '3'].includes(e.key)) {
    difficulty = +e.key; setMsg('AI difficulty level ' + difficulty); updateHud();
  }
});
window.addEventListener('keyup', e => {
  keys[e.key] = false;
  if (e.key === ' ') releaseThrow();
});
document.querySelectorAll('#shots button').forEach(b =>
  b.addEventListener('click', () => setShotCall(b.dataset.shot)));

/* Touch: drag to aim, hold to charge, release to throw. */
function touchPos(t) {
  const r = cv.getBoundingClientRect();
  mouse.x = (t.clientX - r.left) * W / r.width;
  mouse.y = (t.clientY - r.top) * H / r.height;
}
cv.addEventListener('touchstart', e => {
  touchPos(e.touches[0]);
  if (state === 'aim' && turn === 'red' && !paused) { charging = true; power = 0; }
  e.preventDefault();
}, { passive: false });
cv.addEventListener('touchmove', e => { touchPos(e.touches[0]); e.preventDefault(); }, { passive: false });
cv.addEventListener('touchend', e => { e.preventDefault(); releaseThrow(); }, { passive: false });
