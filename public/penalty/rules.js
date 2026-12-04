// Coordinates are in goal-plane pixels; positive depth is behind the line.
(() => {
'use strict';
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const goal = {left:176, top:102, width:448, height:149, floor:251};
const center = goal.left + goal.width / 2;
const ballRadius = 6, postRadius = 2.5, distance = 660;
const restBall = {x:center, y:352, r:13, ground:365, spin:0};
const afterShot = 1960, resetTime = 1270;
const flightTime = shot => 940 - 2.2 * shot.power;
function target(aim, power) {
  const lift = Math.pow(clamp((power - 23) / 67), 1.35) * (goal.height - 12);
  return {x:center + goal.width * aim / 100, y:goal.floor - ballRadius - lift - Math.max(0, power - 90) * 3.1};
}
function spread(power, stamina) {
  const fatigue = 1 + clamp((70 - stamina) / 70), p = power / 100;
  return {rx:fatigue * goal.width * (.009 + .115 * p * p),
          ry:fatigue * goal.height * (.012 + .18 * p * p) * smooth((p - .23) / .5)};
}
function energy(stats, now = Date.now()) {
  const minute = 60_000;
  const remaining = Number.isFinite(stats?.staminaFullAt) ? clamp(stats.staminaFullAt - now, 0, 10 * minute) : 0;
  const steps = Math.ceil(remaining / minute);
  return {percent:100 - 10 * steps, next:steps ? Math.ceil((remaining - (steps - 1) * minute) / 1000) : 0,
          afterKick:now + remaining + minute};
}
// Percent of full goal width, with the midpoint at zero.
const leftRange = [-50,-10], rightRange = [10,50], middleRange = [-27,27];
function keeperRange(shot) {
  return shot.reading ? middleRange : shot.side < 0 ? leftRange : rightRange;
}
function covers(shot,x) {
  const percent = 100 * (x-center) / goal.width, [lo,hi] = keeperRange(shot);
  return percent >= lo - 1e-9 && percent <= hi + 1e-9;
}
// The middle 40% of the goal height is always in range. Reaching diagonally
// towards a post reduces the height a keeper can cover on the same dive.
function verticalInset(shot,x) {
  const lateral=Math.abs(x-center)/(goal.width/2);
  const nearPost=smooth((lateral-.55)/.45);
  const roll=shot.reachRoll ?? .5;
  const inset=clamp((roll-.20)*.31 + nearPost*(.055+.11*roll),0,.30);
  return goal.height*inset*(shot.stamina<30 ? .85 : 1);
}
window.MinePenalty = {clamp, mix, smooth, goal, center, ballRadius, postRadius, distance,
  keeperRange, covers, verticalInset, keeperDepth:-8, restBall, afterShot, resetTime, flightTime, target, spread, energy};
})();
