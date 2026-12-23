/* node core-reference.test.js   rules, mazes, scores and merge (fast). Bot checks are in bot.test.js */
'use strict';
const A = require('assert'), C = require('./core-reference.js'), B = require('./bot.js');
let n = 0; const ok = (v, m) => { A.ok(v, m); n++; }, eq = (a, b, m) => { A.deepStrictEqual(a, b, m); n++; };
const go = (S, s, d) => { for (let i = 0; i < s * 60; i++) C.step(S, 1 / 60, i ? null : d); };

// mazes
eq(C.MAZES.length, 24);
C.MAZES.forEach((m, i) => {
  const tag = 'Dec ' + (i + 1); eq([m.length, ...new Set(m.map((r) => r.length))], [17, 15], tag);
  const f = C.dist(m, ...C.START); let open = 0;
  for (let y = 0; y < 17; y++) for (let x = 0; x < 15; x++) {
    if (!x || !y || x === 14 || y === 16) A.ok(C.wall(m, x, y), tag + ' edge');
    if (C.wall(m, x, y)) continue; open++;
    A.ok(f[C.idx(x, y)] >= 0, tag + ' reachable'); A.ok(C.exits(m, x, y).length >= 2, tag + ' dead end');
    A.ok(C.wall(m, x + 1, y) || C.wall(m, x, y + 1) || C.wall(m, x + 1, y + 1), tag + ' open square');
  }
  n += 4; ok(open >= 115 && open <= 135, tag + ' size');
  C.KIDS.forEach((k) => ok(f[C.idx(...C.BEDS[k])] >= 8, tag + ' bed far from start'));
  const milk = C.milkSpots(i + 1); eq(new Set(milk.map(String)).size, C.tuning(i + 1, 2).milks, tag + ' milk');
});
eq(new Set(C.MAZES.map(String)).size, 24);

// every level and every difficulty step is harder on paper
const harder = (a, b, t) => { ok(b.kidSpeed > a.kidSpeed && b.sleepySeconds < a.sleepySeconds && b.bedWait < a.bedWait && b.slip < a.slip && b.wanderSeconds < a.wanderSeconds, t); ok(b.kids >= a.kids && b.milks <= a.milks && b.lives <= a.lives, t); };
for (let d = 0; d < 5; d++) for (let l = 2; l <= 24; l++) harder(C.tuning(l - 1, d), C.tuning(l, d), `L${l} D${d}`);
for (let d = 1; d < 5; d++) for (let l = 1; l <= 24; l++) harder(C.tuning(l, d - 1), C.tuning(l, d), `L${l} D${d}`);
ok(C.tuning(24, 4).kidSpeed * 1.06 < C.ELF_SPEED, 'even Gus charging on Insane Dec 24 is slower than Fidget');

// movement
let S = C.newGame(1, 0, 7); go(S, 1.6); eq(S.mode, 'play');
S = C.newGame(1, 0, 7); S.kids = []; const d0 = C.exits(S.m, ...C.START)[0]; go(S, 1.6, d0); eq(S.elf.dir, d0); ok(S.elf.p < 1); go(S, 0.05, C.OPP[d0]); eq(S.elf.dir, C.OPP[d0], 'turns around between tiles');
S = C.newGame(1, 0, 7); S.kids = []; S.T.kids = 0; go(S, 6); ok(!S.elf.moving && C.wall(S.m, S.elf.x + C.DIRS[S.elf.dir][0], S.elf.y + C.DIRS[S.elf.dir][1]), 'stops at a wall');

// milk, tagging, waking, being caught
const stage = () => { const s = C.newGame(1, 0, 3); s.mode = 'play'; s.kids.length = 1; const k = s.kids[0]; Object.assign(k, { st: 'chase', x: 3, y: 1, px: 3, py: 1, p: 1, dir: 'left' }); Object.assign(s.elf, { x: 1, y: 1, px: 1, py: 1, p: 1, dir: 'right' }); return s; };
S = stage(); go(S, 0.6); eq(S.mode, 'caught'); eq(S.lives, 4); const left = S.left; go(S, 1.8); eq(S.mode, 'ready'); eq(S.left, left, 'candy stays taken');
S = stage(); S.power = 5; S.kids[0].st = 'sleepy'; S.kids[0].dir = 'left'; go(S, 1.5); ok(S.events.some((e) => e.type === 'tag' && e.pts === 100)); ok(['tucked', 'bed'].includes(S.kids[0].st)); eq(S.lives, 5);
S = stage(); S.lives = 1; go(S, 0.6); go(S, 2); eq(S.mode, 'fail');
S = stage(); S.kids = []; S.power = 0.1; go(S, 0.2); ok(S.events.some((e) => e.type === 'awake'));

// same seed, same game
eq(B.play(9, 2, 42), B.play(9, 2, 42));

// scores and the board
const e0 = C.emptyBest(); eq(C.unlocked(e0, 0), 1); let r = C.record(e0, 1, 0, 900); eq([r.improved, C.unlocked(r.best, 0), C.unlocked(r.best, 1)], [true, 2, 1]); eq(C.record(r.best, 1, 0, 500).improved, false); eq(e0[0][0], 0, 'record copies');
const full = C.emptyBest(); full[0] = full[0].map(() => 1); eq(C.unlocked(full, 0), 24);
eq(C.cleanName('  <b>Ros\u00e9  Lee\n12345678 '), 'bRos Lee1234');
eq(C.normBest([[1e9, -4, 'x', NaN, 12.7]])[0].slice(0, 5), [0, 0, 0, 0, 12]);
const rr = C.rng(5), rnd = () => { const p = {}; ['aaaaaaaa', 'bbbbbbbb', 'cccccccc'].forEach((id) => { if (rr() < 0.8) p[id] = { n: 'N' + (rr() * 9 | 0), up: rr() * 5 | 0, gone: rr() < 0.2 ? 9 : 0, best: C.emptyBest().map((b) => b.map(() => rr() * 2000 | 0)) }; }); return { v: 1, players: p }; };
for (let i = 0; i < 100; i++) { const a = rnd(), b = rnd(), c = rnd(), m = C.mergeDoc; eq(m(a, b), m(b, a)); eq(m(m(a, b), c), m(a, m(b, c))); eq(m(m(a, b), b), m(a, b)); }
eq(C.normDoc('junk'), { v: 1, players: {} }); eq(C.normDoc({ players: { __proto__x: 1, 'bad id': {} } }), { v: 1, players: {} });
const P = (nm, a, b) => { const x = C.emptyBest(); x[0][0] = a; x[4][0] = b; return { n: nm, up: 1, gone: 0, best: x }; };
const doc = C.normDoc({ players: { aaaaaaaa: P('Ann', 900, 100), bbbbbbbb: P('Bea', 900, 0), cccccccc: P('Cy', 100, 1000) } });
eq(C.board(doc, 0).map((x) => x.name + x.rank), ['Ann1', 'Bea1', 'Cy3']); eq(C.board(doc, 4).map((x) => x.name), ['Cy', 'Ann']);
C.OPTIONS.boardPerDifficulty = false; eq(C.board(doc, 0).map((x) => x.name), ['Cy', 'Ann', 'Bea']); C.OPTIONS.boardPerDifficulty = true;

console.log(n + ' checks passed');

// lives carry over, replays bank nothing, extra lives every 10,000 plain points, spare-life bonus capped
(() => {
  const A = require('assert'), C = require('./core-reference.js');
  const best = C.emptyBest(), left = C.normLives();
  A.strictEqual(C.entryLives(best, left, 1, 0), 5);
  best[0][0] = 100; left[0][0] = 2; A.strictEqual(C.entryLives(best, left, 2, 0), 2);
  A.strictEqual(C.entryLives(best, left, 1, 0), 5);
  const S = C.newGame(2, 0, 1, 12, 19990); A.strictEqual(S.lives, 12);
  const drain = () => { S.mode = 'play'; S.kids.forEach((k) => { k.wait = 99; k.st = 'bed'; }); const i = +Object.keys(S.mints)[0], x = i % 15, y = (i - x) / 15;
    Object.assign(S.elf, { x, y, px: x, py: y, p: 0.999, moving: true }); S.mints = { [i]: 1 }; S.milks = {}; S.left = 1; C.step(S, 1 / 60, null); };
  drain(); const clear = S.events.find((e) => e.type === 'clear');
  A.strictEqual(clear.life, 5 * C.PTS.life, 'bonus capped'); A.strictEqual(S.lives, 13, 'one life for passing 20,000'); A.ok(S.score <= C.maxScore(2, 0));
  console.log('lives checks passed');
})();
