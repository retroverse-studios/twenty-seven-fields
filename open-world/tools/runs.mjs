// Is winning a field worth it? Crosses each field on the mender's way many times
// once running for the way out with him aboard, once winning the field alone and
// then crossing with him. A field lost, or a mender who gets out, is a failure.
//    node tools/runs.mjs [tries]
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { load } from '../../opponent/tools/sim.mjs';
const sym = Object.fromEntries(fs.readFileSync(new URL('../build/world.sym', import.meta.url), 'utf8').split('\n').map((l) => l.match(/^(\S+)\s+([0-9a-f]{4})/)).filter(Boolean).map((m) => [m[1], parseInt(m[2], 16)]));
const rom = new URL('../build/twenty-seven-fields.bin', import.meta.url).pathname.replaceAll('%20', ' '), tries = Number(process.argv[2] ?? 24);
// from where (place, spot, facing), through which field, to which place
const LEGS = [['town to the ford by NORTH FIELD', 5, 76, 8, 0, 2, 1], ['town to the farm by CROSS FIELD', 5, 8, 14, 12, 4, 3], ['farm to the ford by MILL FIELD', 3, 76, 8, 0, 0, 1]];
const turn = (dx, dy) => Math.round(Math.atan2(dx, -dy * 1.25) / (Math.PI / 8)) & 15;

function route(s, x, y, to, room) { // squares of four dots by four steps, the tank two by two
  const solid = (c, r) => { const p = (o) => s.peek(0xf080 + o + r); return c < 4 ? p(0) >> (4 + c) & 1 : c < 12 ? p(22) >> (11 - c) & 1 : c < 20 ? p(44) >> (c - 12) & 1 : c < 28 ? p(44) >> (27 - c) & 1 : c < 36 ? p(22) >> (c - 28) & 1 : p(66) >> (43 - c) & 1; };
  const free = (c, r) => c >= 0 && r >= 0 && c < 39 && r < 21 && !solid(c, r) && !solid(c + 1, r) && !solid(c, r + 1) && !solid(c + 1, r + 1);
  const d = to - room, goal = d === -1 ? (c) => c === 0 : d === 1 ? (c) => c === 38 : d === -3 ? (c, r) => r === 0 : (c, r) => r === 20;
  const start = [Math.min(38, (x + 2) >> 2), Math.min(20, (y + 2) >> 2)], from = new Map([[start.join(), null]]), todo = [start];
  for (const n of todo) { if (goal(...n)) { const path = []; for (let k = n; k; k = from.get(k.join())) path.unshift(k); return path; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = [n[0] + a, n[1] + b]; if (!from.has(m.join()) && free(...m)) { from.set(m.join(), n); todo.push(m); } } }
  return null;
}
async function cross(leg, way, wait) {
  const [, a, x, y, dir, field, to] = leg, s = await load(rom), p = (n, i = 0) => s.peek(sym[n] + i), k = (n, v, i = 0) => s.bus.write(sym[n] + i, v);
  s.run(60); s.stick(0, 'F'); s.run(4); s.stick(0, ''); s.run(4 + wait); k('room', a); k('need', 1); k('xh', dir ? x : x - 10 + wait % 5 * 5); k('yh', y); k('dir', dir); k('foe', 0); k('mend', way === 'run' ? 1 : 0); k('grip', 1); k('hedge', 0); k('shield', 3); s.stick(0, 'U'); for (let f = 0; f < 200 && p('room') !== field; f++) s.step();
  const t0 = s.frame; let won = 0, see = 0, path = null, at = 0, still = 0, lx = 0, ly = 0;
  for (let f = 0; f < 60 * 45; f++) {
    if (p('room') === to) return { ok: p('mend') === 1, t: (s.frame - t0) / 60, shield: p('shield') };
    if (p('out')) return { ok: false, t: (s.frame - t0) / 60, shield: 0 };
    if (p('room') !== field && p('room') !== to) { k('room', field); k('need', 1); } // pushed out: straight back
    if (way === 'win' && !(p('foe') & 128) && !won) { won = s.frame - t0; k('mend', 1); }
    const me = [p('xh'), p('yh')], dirNow = p('dir'); let d;
    if (f % 30 === 0) { see = turn(p('xh', 1) - me[0], p('yh', 1) - me[1]); if (me[0] === lx && me[1] === ly) still++; else still = 0; [lx, ly] = me; }
    if (way === 'win' && p('foe') & 128) { d = (see - dirNow) & 15; s.stick(0, d === 0 ? (p('sees') ? (f & 8 ? 'F' : '') : 'U') : d < 8 ? 'R' : 'L'); if (f % 300 > 220) s.stick(0, f % 600 > 300 ? 'UL' : 'U'); s.step(); path = null; continue; }
    if (!path || f % 30 === 0) path = route(s, ...me, to, field);
    if (!path) { s.stick(0, 'U'); s.step(); continue; }
    const n = path[Math.min(path.length - 1, still > 1 ? 1 : 3)], last = path.length < 4;
    if (last) { // line up with the gap first, or it drives into the hedge beside it for ever
      const end = path[path.length - 1], side = Math.abs(to - field) === 1, off = side ? me[1] - end[1] * 4 : me[0] - end[0] * 4;
      if (Math.abs(off) > 1) { d = ((side ? (off < 0 ? 8 : 0) : (off < 0 ? 4 : 12)) - dirNow) & 15; s.stick(0, d === 0 ? 'U' : d < 8 ? 'R' : 'L'); s.step(); continue; }
    }
    d = last ? ({ '-1': 12, 1: 4, '-3': 0, 3: 8 })[to - field] : turn(n[0] * 4 - me[0], n[1] * 4 - me[1]); d = (d - dirNow) & 15;
    s.stick(0, d === 0 ? 'U' : d === 1 ? 'UR' : d === 15 ? 'UL' : d < 8 ? 'R' : 'L'); s.step();
  }
  return { ok: false, t: 45, shield: p('shield') };
}
if (process.env.LEG) { // one road, one way of crossing it
  const leg = LEGS[+process.env.LEG], way = process.env.WAY, r = []; for (let i = 0; i < tries; i++) r.push(await cross(leg, way, i * 7)); const ok = r.filter((v) => v.ok);
  if (process.env.ALL) console.log(r.map((v) => `${v.ok ? 'yes' : 'no'} ${v.t.toFixed(0)}s`).join(', '));
  console.log(`${leg[0]}: ${way === 'run' ? 'running' : 'winning first'}, the mender got there ${ok.length} times in ${tries}, ${(r.reduce((a, v) => a + v.t, 0) / tries).toFixed(1)}s, shields left ${(r.reduce((a, v) => a + v.shield, 0) / tries).toFixed(1)}`);
} else { // all six, three at a time
  const jobs = LEGS.flatMap((_, l) => ['run', 'win'].map((w) => [l, w])), out = [], self = fileURLToPath(import.meta.url);
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) { const at = j[0] * 2 + (j[1] === 'win'); out[at] = (await promisify(execFile)(process.execPath, [self, String(tries)], { env: { ...process.env, LEG: j[0], WAY: j[1] } })).stdout; } }));
  process.stdout.write(out.join(''));
}
