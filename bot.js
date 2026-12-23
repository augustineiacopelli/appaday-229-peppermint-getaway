/* Test bot: a careful player, used to check that levels are winnable and get harder.
   node bot.js [runs] [levels, comma separated] [diffs, comma separated] */
'use strict';
const C = require('./core-reference.js');
const SIGHT = 9; // like a person, it only worries about kids this many steps from a tile
const N = ['left', 'right', 'up', 'down'];
function think(S) {
  const e = S.elf, m = S.m, me = C.dist(m, e.x, e.y), v = S.T.kidSpeed;
  const near = new Float64Array(C.COLS * C.ROWS).fill(99); // seconds until some kid can be there
  for (const k of S.kids) {
    if (k.st === 'tucked') continue;
    const wait = k.st === 'bed' ? k.wait : k.st === 'sleepy' ? S.power : 0, d = C.dist(m, k.x, k.y);
    for (let i = 0; i < d.length; i++) if (d[i] >= 0 && d[i] <= SIGHT) near[i] = Math.min(near[i], wait + (d[i] - 0.9) / v);
  }
  // tiles he can reach before any kid can
  const q = [[e.x, e.y, 0, null]], seen = { [C.idx(e.x, e.y)]: 1 }, room = {}; let goal = null, gs = 1e9;
  const danger = Math.min(...S.kids.filter((k) => k.st === 'chase' || k.st === 'bed').map((k) => me[C.idx(k.x, k.y)]), 99);
  for (let h = 0; h < q.length; h++) {
    const [x, y, n, f] = q[h];
    if (f) room[f] = (room[f] || 0) + 1;
    if (n) { const i = C.idx(x, y), slack = near[i] - n / C.ELF_SPEED; let s = n + (slack < 0.5 ? 6 : 0) + (f === C.OPP[e.dir] ? 3 : 0);
      const prey = S.power > 1 && S.kids.some((k) => k.st === 'sleepy' && k.x === x && k.y === y && n / 2.7 < S.power);
      if (prey) s -= 9; if (S.milks[i]) s += danger < 7 ? -8 : 12; if ((S.mints[i] || S.milks[i] || prey) && s < gs) { gs = s; goal = f; } }
    for (const k of N) { const a = x + C.DIRS[k][0], b = y + C.DIRS[k][1], i = C.idx(a, b); if (C.wall(m, a, b) || seen[i]) continue; if ((n + 1) / C.ELF_SPEED >= near[i] - 0.12) continue; seen[i] = 1; q.push([a, b, n + 1, f || k]); }
  }
  let big = null; for (const k in room) if (!big || room[k] > room[big]) big = k;
  if (goal && (danger > 7 || room[goal] >= Math.min(10, room[big]))) return goal;
  if (big) return big;
  return C.exits(m, e.x, e.y).sort((a, b) => near[C.idx(e.x + C.DIRS[b][0], e.y + C.DIRS[b][1])] - near[C.idx(e.x + C.DIRS[a][0], e.y + C.DIRS[a][1])])[0];
}
function play(level, diff, seed, lives, base) {
  const S = C.newGame(level, diff, seed, lives, base); let last = '', n = 0, caught = 0, dir = null;
  while (S.mode !== 'clear' && S.mode !== 'fail' && S.t < 240) {
    const k = S.elf.x + ',' + S.elf.y + ',' + (S.elf.p >= 1);
    if (k !== last || n % 12 === 0) { dir = think(S); last = k; }
    C.step(S, 1 / 40, dir); n++; for (const e of S.events) if (e.type === 'caught') caught++; S.events.length = 0;
  }
  return { win: S.mode === 'clear', t: S.t, caught, score: S.score, lives: S.lives, share: S.eaten / S.total };
}
module.exports = { play };
if (require.main === module) {
  const runs = +process.argv[2] || 10, L = (process.argv[3] || '1,6,12,18,24').split(',').map(Number), Ds = (process.argv[4] || '0,1,2,3,4').split(',').map(Number);
  for (const d of Ds) console.log(C.DIFFS[d].padEnd(7), L.map((l) => { let w = 0, c = 0, t = 0, s = 0; for (let i = 0; i < runs; i++) { const r = play(l, d, 1000 * l + i); w += r.win; c += r.caught; t += r.t; s += r.score; } return `D${l}: ${Math.round(100 * w / runs)}% c${(c / runs).toFixed(1)} ${Math.round(t / runs)}s ${Math.round(s / runs)}`; }).join(' | '));
}
