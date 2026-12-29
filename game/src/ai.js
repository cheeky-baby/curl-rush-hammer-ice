'use strict';
/* Blue AI skip: reads the house, calls draw / guard / takeout, plays the hammer. */
function aiPlan() {
  const shot = countingStone();
  const stonesLeft = PER_END - thrown.blue;
  const lastStone = stonesLeft === 1;
  if (shot && shot.team === 'red' && dist(shot, house) < house.r) {
    /* Red is counting: take it out, unless a guard already covers it. */
    const guard = stones.find(s => s.alive && s.team === 'red' &&
      s.x > house.x - 300 && s.x < shot.x - 60 && Math.abs(s.y - shot.y) < 46);
    if (!guard) return { call: 'takeout', tx: shot.x, ty: shot.y };
    return { call: 'draw', tx: house.x + 30, ty: house.y + (shot.y < house.y ? 62 : -62) };
  }
  if (shot && shot.team === 'blue' && !lastStone)
    return { call: 'guard', tx: house.x - 215, ty: shot.y }; /* protect the counter */
  if (lastStone && hammer === 'blue')
    return { call: 'draw', tx: house.x, ty: house.y };        /* hammer: draw for the win */
  if (thrown.blue === 0 && hammer !== 'blue')
    return { call: 'guard', tx: house.x - 230, ty: house.y - 40 }; /* open with a guard */
  return { call: 'draw', tx: house.x - 18, ty: house.y + (Math.random() < 0.5 ? -44 : 44) };
}
function aiThrow() {
  const plan = aiPlan();
  const err = [0.055, 0.02, 0.004][difficulty - 1];
  const spin = Math.random() < 0.5 ? -1 : 1;
  const d = Math.hypot(plan.tx - hack.x, plan.ty - hack.y);
  let speed = Math.sqrt(2 * iceFriction() * d);
  if (plan.call === 'takeout') speed *= 1.28;
  if (plan.call === 'guard') speed *= 0.99;
  /* Curl only bites as the stone slows: a takeout at full weight barely
     bends, so full draw compensation would miss the target stone wide.
     Scale the compensation down as delivery speed rises (calibrated:
     draw ~305 needs ~0.125, takeout ~390 needs ~0.013 (measured bend curve 2026-12-29), takeout ~390 needs almost none). */
  const curlComp = 0.125 * Math.max(0, Math.min(1, (400 - speed) / 95));
  const angle = Math.atan2(plan.ty - hack.y, plan.tx - hack.x) - spin * curlComp + (Math.random() - 0.5) * 2 * err;
  speed *= 0.985 + Math.random() * [0.05, 0.03, 0.016][difficulty - 1];
  setMsg('Blue calls ' + plan.call.toUpperCase() + '…');
  throwStone('blue', angle, speed, spin);
}
function maybeAI() { if (state === 'aim' && turn === 'blue' && !winner) aiTimer = 55; }
