'use strict';
/* Tiny WebAudio rink sounds: delivery, stone contact, scoring chime. */
let audioCtx = null;
function rinkTone(freq, dur, type, gain) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator(), vol = audioCtx.createGain();
    osc.type = type || 'sine'; osc.frequency.value = freq;
    vol.gain.setValueAtTime(gain || 0.06, audioCtx.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.12));
    osc.connect(vol).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + (dur || 0.12));
  } catch (e) { /* sound is decoration, never break the game */ }
}
function deliverySound(team) { rinkTone(team === 'red' ? 520 : 380, 0.15, 'triangle'); }
function contactSound(force) { rinkTone(180 + Math.min(320, force * 1.2), 0.08, 'square', 0.04); }
function scoreSound(team) { rinkTone(team === 'red' ? 784 : 587, 0.35, 'triangle', 0.08); }
