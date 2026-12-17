// Drawn fields, and plain colours on the title. The picture must match the drawing, every frame must keep its
// length, and the computer must find its way and score.
//    node tools/test-fields.mjs [seconds of each game]
import fs from 'node:fs';
import '../page/fields.js';
import '../page/games.js';
import '../page/patcher.js';
import { load } from './sim.mjs';
const parts = JSON.parse(fs.readFileSync('build/parts.json', 'utf8')), rom = new Uint8Array(fs.readFileSync('rom/combat.a26')), secs = Number(process.argv[2] ?? 110); let bad = 0;
const must = (ok, what) => { console.log(ok ? 'ok   ' : 'WRONG', what); if (!ok) bad++; };
const base = { opponent: true, level: 2, title: 'small', word: 'TANKS', kinds: true, hue: 0x10, ramp: [0x42, 0x44, 0x46, 0x36, 0x38, 0x28, 0x2a, 0x1a, 0x1c, 0x1e] };
const make = (want) => Patcher.build(rom, { ...base, ...want }, parts);
// every square that may be drawn on, drawn and rubbed out again, leaves the ROM as it was
for (const s of Object.keys(Fields.SLOTS)) { const g = Fields.read(rom, s); let h = g; for (let r = 0; r < 24; r++) for (let c = 0; c < 40; c++) { const q = Fields.square(s, r, c); if (!q.no) { const was = h[q.r][q.c] === '#'; h = Fields.put(Fields.put(h, s, r, c, !was), s, r, c, was); } } const out = make({ title: 'none', fields: { [s]: h }, opponent: false }); must(h.join() === g.join() && out.subarray(0x775, 0x7c6).every((v, i) => v === rom[0x775 + i]), `${s}: the original, drawn again, is the original`); }
{ const g = Fields.OURS.Rooms, a = make({ fields: {} }), b = make({ fields: { one: g } }), n = [...a].map((v, i) => v !== b[i] ? i : -1).filter((i) => i >= 0), y = parts.small.sym; const inside = (i) => (i >= 0x785 && i < 0x79d) || (i >= y.PointX - 0xf000 && i < y.Hop - 0xf000 + 208); must(n.length && n.every(inside), `a drawn field changes only the field and its routes (${n.length} bytes)`); }
{ const wall = Fields.EMPTY.maze.map((r, i) => i ? r.slice(0, 19) + '#' : r); must(!Fields.check(wall).meet && Fields.check(Fields.EMPTY.maze).meet, 'knows when the tanks cannot meet'); }

async function play(file, game, grid, title, luck) {
  const s = await load(file), y = parts[title].sym; s.run(30);
  while (s.peek(0x80) + 1 !== game) { s.select(true); s.run(3); s.select(false); s.run(70); }
  s.reset(true); s.run(4); s.reset(false); s.run(40);
  let wrong = 0, seen = 0; const top = 16;                  // the field's first line
  const edge = s.img[(top + 4) * s.W + 1];
  for (let r = 0; r < 24; r++) for (let c = 0; c < 40; c++) { const on = grid[r < 12 ? r : 23 - r][c < 20 ? c : 39 - c] === '#', p = s.img[(top + r * 8 + 4) * s.W + c * 4 + 2], q = r > 8 && r < 15 && (c < 6 || c > 33); if (!q) { seen++; if ((p === edge) !== on) wrong++; } }
  let seed = luck, keys = ''; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n; };
  s.png(`build/field-${game}.png`); s.counts = {}; let still = 0, worst = 0, was = '';
  for (let f = 0; f < secs * 60 && s.peek(0x88) & 128; f++) { if (f % 25 === 0) keys = ['U', 'U', 'UL', 'UR', 'L', 'R'][rnd(6)] + (rnd(4) ? '' : 'F'); s.stick(0, keys); s.step(); if (f % 60 === 0) { const at = s.peek(0xa5) + ',' + s.peek(0xe7); still = at === was ? still + 1 : 0; worst = Math.max(worst, still); was = at; } }
  return { wrong, seen, lines: s.counts, score: [s.peek(0xa1), s.peek(0xa2)].map((v) => v.toString(16)), worst };
}
// three of ours, and some scribbles with ways through them
const scribble = (n) => { let seed = n * 7919; const rnd = (k) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % k; }; for (;;) { let g = Fields.EMPTY.maze; for (let i = 0; i < 4; i++) { const r = 2 + rnd(9), c = 5 + rnd(13), long = 2 + rnd(5), down = rnd(2); for (let k = 0; k < long; k++) if (r + (down ? k : 0) < 11 && c + (down ? 0 : k) < 20) g = Fields.put(g, 'one', r + (down ? k : 0), c + (down ? 0 : k), true); } if (Fields.check(g).meet && Fields.check(g).reach > .97) return g; } };
const all = { ...Fields.OURS, 'Scribble 1': scribble(1), 'Scribble 2': scribble(2), 'Scribble 3': scribble(3) };
for (const [n, grid] of Object.entries(all)) for (const [slot, game] of [['one', 4], ['two', 2]]) {
  const rest = Fields.solve(grid, Fields.SLOTS[slot].points).finds; fs.writeFileSync('build/field.bin', make({ fields: { [slot]: grid } }));
  let r = await play('build/field.bin', game, grid, 'small', 7); if (parseInt(r.score[1], 16) === 0) r = await play('build/field.bin', game, grid, 'small', 8);   // a minute and a half can go by without a hit
  must(r.wrong === 0 && Object.keys(r.lines).join() === '263' && (rest <= .97 || parseInt(r.score[1], 16) > 0), `${n}, game ${game}: ${r.wrong} of ${r.seen} squares wrong, lines ${Object.keys(r.lines)}, player ${r.score[0]}, computer ${r.score[1]}, routes ${(rest * 100).toFixed(0)}%${rest > .97 ? '' : ' (the page warns)'}, longest stop ${r.worst}s`);
}
// a plain colour: the word is all one colour, on both titles
for (const title of ['small', 'full']) for (const [solid, want] of [[0x44, 1], [undefined, 8]]) {
  fs.writeFileSync('build/plain-word.bin', make({ title, solid, ...(solid ? { ramp: Array(10).fill(solid) } : {}) })); const s = await load('build/plain-word.bin'); s.run(40);
  const hues = new Set(), rows = title === 'small' ? [26, 56] : [20, 54], px = (x, y) => s.img[y * s.W + x], back = px(1, 40);
  let first = 0; for (let y = rows[0]; y < rows[1] && !first; y++) for (let x = 0; x < s.W && !first; x++) if (px(x, y) !== back) first = y;
  for (let y = rows[0]; y < rows[1]; y++) { const m = new Map(); for (let x = 0; x < s.W; x++) if (px(x, y) !== back) m.set(px(x, y), (m.get(px(x, y)) ?? 0) + 1); for (const k of m.keys()) hues.add(k); }
  s.png(`build/word-${title}-${solid ? 'plain' : 'shaded'}.png`); must(solid ? hues.size <= (title === 'full' ? 2 : 1) : hues.size >= want, `${title} title, ${solid ? 'plain' : 'shaded'}: ${hues.size} colours in the word${solid && title === 'full' ? ', the glint allowed for' : ''}, lines ${Object.keys(s.counts)}`);
}
process.exit(bad ? 1 : 0);
