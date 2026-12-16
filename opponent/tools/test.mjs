import { load } from './sim.mjs';
import fs from 'node:fs';
const sym = Object.fromEntries(fs.readFileSync('build/opponent.sym', 'utf8').split('\n').map((l) => l.match(/^(\S+)\s+([0-9a-f]{4})/)).filter(Boolean).map((m) => [m[1], parseInt(m[2], 16)]));
const game = Number(process.argv[2] ?? 1), secs = Number(process.argv[3] ?? 120), mode = process.argv[4] ?? 'still';
const s = await load(process.env.ROM ?? 'build/combat-opponent.bin');
let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n; };
s.run(30);
while (s.peek(0x80) + 1 !== game) { s.select(true); s.run(3); s.select(false); s.run(70); }
s.reset(true); s.run(4); s.reset(false);
const at = (c) => { let x0 = 999, x1 = -1; for (let y = 25; y < s.H; y++) for (let x = 0; x < s.W; x++) if (s.img[y * s.W + x] === c) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } return [x0, x1]; };
let min = 999, armed = false, sp = 255; const rd = s.bus.read.bind(s.bus);
s.bus.read = (a) => { const v = rd(a); if ((a & 0x1fff) === 0x284 && armed) { min = Math.min(min, v); armed = false; } return v; };
s.counts = {}; s.odd.length = 0;
let path = [], first = null, keys = '', worst = 0, shots = 0, was = 0;
const cols = () => { const c = s.colours().map(([k]) => k); return c; };
for (let f = 0; f < secs * 60; f++) {
  if (mode === 'wander' && f % 25 === 0) keys = ['U', 'U', 'UL', 'UR', 'L', 'R'][rnd(6)] + (rnd(4) === 0 ? 'F' : '');
  if (mode === 'fight' && f % 25 === 0) keys = ['U', 'U', 'UL', 'UR'][rnd(4)] + 'F';
  s.stick(0, keys); armed = true; s.step();
  const m = s.peek(0x9a); if (m > was) shots++; was = m;
  const sc = [s.peek(0xa1), s.peek(0xa2)].map((v) => v.toString(16));
  if (first === null && sc[1] !== '0') first = f;
  if (f % 60 === 0 && f < 1800) path.push(`${s.peek(sym.CX)},${(s.peek(0xa5) - 39) >> 1}/${s.peek(0x96) & 15}${s.peek(sym.FLAGS) & 64 ? '*' : ''}`);
  if ([300, 900].includes(f)) s.png(`build/g${game}-${f}.png`);
  if (!s.peek(0x88)) break;
}
console.log(`game ${game} ${mode}: score ${s.peek(0xa1).toString(16)}-${s.peek(0xa2).toString(16)}, first hit ${first === null ? 'never' : (first / 60).toFixed(1) + 's'}, shots ${shots}, lines ${JSON.stringify(s.counts)}, spare ${min}`);
if (process.argv[5]) console.log(path.join(' '));
