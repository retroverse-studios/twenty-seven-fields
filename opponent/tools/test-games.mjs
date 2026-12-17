// Mixed games: every mix the page offers must run, keep its frame length and
// let somebody score, and the full title must say what each game is.
import fs from 'node:fs';
import '../page/fields.js';
import '../page/games.js';
import '../page/patcher.js';
import { load } from './sim.mjs';
const parts = JSON.parse(fs.readFileSync('build/parts.json', 'utf8')), rom = new Uint8Array(fs.readFileSync('rom/combat.a26')); let bad = 0;
const must = (ok, what) => { console.log(ok ? 'ok   ' : 'WRONG', what); if (!ok) bad++; };
const base = { opponent: true, level: 2, title: 'full', word: 'TANKS', kinds: true, hue: 0x10, ramp: [0x42, 0x44, 0x46, 0x36, 0x38, 0x28, 0x2a, 0x1a, 0x1c, 0x1e] }, make = (want) => Patcher.build(rom, { ...base, ...want }, parts), same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const old = Games.readAll(rom);
must(same(Patcher.build(rom, { ...base, games: old }, parts), make({})), 'the 27 as they were, written again, change nothing: rules, words and menu');
must(JSON.stringify(Games.fromTitle(Patcher.bytes(parts.title.code), parts.title.sym, parts.title.words)) === JSON.stringify(old), 'our own words for the 27 agree with the ROM');
must(old.every(Games.good) && !Games.good({ who: 'tanks', field: 'clouds', shells: 'steer', hidden: false, sides: 0 }) && !Games.good(null), 'knows a game that makes sense from one that does not');
const tank = [], plane = []; for (const field of ['open', 'easy', 'hard']) for (const shells of Object.keys(Games.TANK)) for (const hidden of [false, true]) tank.push({ who: 'tanks', field, shells, hidden, sides: 0 });
for (const who of ['biplanes', 'jets']) for (const field of ['clear', 'clouds']) for (const shells of Object.keys(Games.PLANE)) for (const sides of [0, 1, 2, 3]) plane.push({ who, field, shells, hidden: false, sides });
must(new Set([...tank, ...plane].map(Games.byte)).size === tank.length + plane.length, `${tank.length} tank games and ${plane.length} plane games, no two with the same byte`);
let seed = 5; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n; };
async function play(g, secs) {
  fs.writeFileSync('build/game.bin', make({ title: 'none', games: [g, ...old.slice(1)] })); const s = await load('build/game.bin'); s.run(30); s.reset(true); s.run(4); s.reset(false); s.run(30); s.counts = {}; let k = ['', ''];
  for (let f = 0; f < secs * 60 && s.peek(0x88) & 128; f++) { if (f % 25 === 0) k = [0, 1].map(() => ['U', 'U', 'UL', 'UR', 'L', 'R'][rnd(6)] + (rnd(2) ? 'F' : '')); s.stick(0, k[0]); if (g.who !== 'tanks') s.stick(1, k[1]); s.step(); }
  return { lines: Object.keys(s.counts), score: [s.peek(0xa1), s.peek(0xa2)].map((v) => parseInt(v.toString(16))) };
}
const odd = [], none = [], sum = {}; const usual = new Set(); for (const g of old) (await play(g, 6)).lines.forEach((l) => usual.add(l));
for (const g of [...tank, ...plane]) { let r = await play(g, 60); if (r.score[0] + r.score[1] === 0) r = await play(g, 128); const n = Object.values(g).join(' '); if (r.lines.some((l) => !usual.has(l))) odd.push(`${n}: ${r.lines}`); if (r.score[0] + r.score[1] === 0) none.push(n); if (g.who === 'tanks') { const t = sum[g.shells] ??= [0, 0]; t[0] += r.score[0]; t[1] += r.score[1]; } }
must(!odd.length, `every mix keeps the frame lengths the original has (${[...usual]})` + (odd.length ? '\n' + odd.join('\n') : '')); must(!none.length, 'somebody scores in every mix' + (none.length ? ', except\n' + none.join('\n') : ''));
for (const [k, v] of Object.entries(sum)) console.log(`      tanks, ${k}: player ${v[0]}, computer ${v[1]}`);
{ // a list with no pong, no ghosts and no biplanes, worked from the title
  const g = old.map((v, i) => Games.tidy(i < 5 ? { ...v, shells: i ? v.shells : 'both' } : i < 20 ? { ...v, who: 'jets', sides: 0 } : v)); for (let i = 1; i < 5; i++) g[i] = { ...g[i], shells: 'plain' }; g[0] = { ...g[0], shells: 'steer' };
  fs.writeFileSync('build/game.bin', make({ games: g })); const s = await load('build/game.bin'), tap = (k) => { s.stick(0, k); s.run(5); s.stick(0, ''); s.run(6); }; s.run(100);
  tap('R'); must(s.peek(0xf7) === 5, 'the title: right goes past the kinds nobody chose, to JETS'); tap('R'); must(s.peek(0xf7) === 0, 'and round to TANK'); tap('L'); must(s.peek(0xf7) === 5, 'and left the same way'); s.run(40); must(Object.keys(s.counts).join() === '262', 'the title keeps 262 lines');
}
{ const g = [...old]; g[0] = { who: 'tanks', field: 'hard', shells: 'both', hidden: true, sides: 0 }; fs.writeFileSync('build/game.bin', make({ games: g })); const s = await load('build/game.bin'); s.run(80); s.stick(0, 'F'); s.run(6); s.stick(0, ''); s.run(3); fs.writeFileSync('build/game.bin', make({ games: g })); const t = await load('build/game.bin'); t.run(70); t.png('build/mixed-title.png'); s.run(60); must(s.peek(0xa3) === 0x61 && s.peek(0x88) === 0xff, 'and game 1, remade as ghosts with steered, bouncing shells, starts from it'); }
{ let n = 0; for (let i = 0; i < 200; i++) { const l = Games.shuffle(old); if (l.length === 27 && l.every(Games.good) && new Set(l.map(Games.byte)).size === 27 && l.filter((g) => g.who === 'tanks').length === 14) n++; } must(n === 200, 'two hundred shuffles, every list whole and with no two games alike'); }
process.exit(bad ? 1 : 0);
