// Drives the cartridge with no window, and stops at the first thing wrong.
import fs from 'node:fs';
import { load } from '../../opponent/tools/sim.mjs';
const sym = Object.fromEntries(fs.readFileSync(new URL('../build/world.sym', import.meta.url), 'utf8').split('\n').map((l) => l.match(/^(\S+)\s+([0-9a-f]{4})/)).filter(Boolean).map((m) => [m[1], parseInt(m[2], 16)]));
const rom = new URL('../build/twenty-seven-fields.bin', import.meta.url).pathname.replaceAll('%20', ' ');
const must = (ok, what) => { console.log(ok ? 'ok   ' : 'WRONG', what); if (!ok) process.exitCode = 1; };
const open = async () => { const s = await load(rom); s.p = (n, i = 0) => s.peek(sym[n] + i); s.poke = (n, v, i = 0) => s.bus.write(sym[n] + i, v); s.lows = [999, 999]; s.run(60); return s; };   // the emulator settles where the picture sits in the first second
const only = (s) => Object.keys(s.counts).join() === '262';
// the time left when the waiting starts, in the top and the bottom of the frame
const watch = (s) => { const rd = s.bus.read.bind(s.bus); let last = 0; s.bus.read = (a) => { const v = rd(a); if ((a & 0x1fff) === 0x284 && s.lines - last > 5) { const k = s.lines - s.lastLine < 60 ? 0 : 1; s.lows[k] = Math.min(s.lows[k], v > 128 ? v - 256 : v); } if ((a & 0x1fff) === 0x284) last = s.lines; return v; }; };

{ // every way out leads to the place next door, and back
  const s = await open(), seen = new Set(); let bad = 0, n = 0;
  const gaps = { 0: [0, 1, 'R', 24], 1: [1, 2, 'R', 16], 3: [3, 4, 'R', 44], 4: [4, 5, 'R', 16], 6: [6, 7, 'R', 64] };
  const down = { '0D': [0, 3, 74], '3D': [3, 6, 28], '4D': [4, 7, 74], '2D': [2, 5, 74], '5D': [5, 8, 74] };
  const go = (room, x, y, dir) => { s.poke('room', room); s.poke('quiet', 255); s.poke('xh', x); s.poke('yh', y); s.poke('dir', dir); s.poke('need', 1); s.poke('foe', 0); s.poke('spin', 0); s.stick(0, 'U'); for (let f = 0; f < 80 && s.p('room') === room; f++) s.step(); s.run(30); return s.p('room'); };
  for (const [a, b, , y] of Object.values(gaps)) { n += 2; if (go(a, 140, y, 4) !== b || s.p('xh') > 60) bad++; if (go(b, 12, y, 12) !== a || s.p('xh') < 90) bad++; }
  for (const [a, b, x] of Object.values(down)) { n += 2; if (go(a, x, 70, 8) !== b || s.p('yh') > 40) bad++; if (go(b, x, 10, 0) !== a || s.p('yh') < 40) bad++; }
  must(!bad, `${n} ways between places, each driven both ways` + (bad ? `: ${bad} failed` : ''));
  s.stick(0, ''); for (let r = 0; r < 9; r++) { s.poke('quiet', 0); s.poke('room', r); s.poke('need', 1); s.poke('hedge', [196, 134, 196, 178, 196, 6, 178, 196, 180][r]); s.poke('xh', 76); s.poke('yh', r === 4 ? 24 : 40); s.poke('foe', 0); s.poke('sayt', 0); s.run(3); s.png(`build/place${r}.png`); }
}
{ // winning a field, and the bell
  const s = await open(); watch(s); s.counts = {}; s.png('build/start.png'); must(s.p('shield') === 3 && s.p('room') === 6, 'starts at the depot with three shields');
  s.poke('xh', 140); s.poke('yh', 64); s.poke('dir', 4); s.stick(0, 'U'); for (let f = 0; f < 60 && s.p('room') === 6; f++) s.step(); s.stick(0, ''); s.run(2);
  must(s.p('room') === 7 && s.p('foe') === 128, 'a rival comes in to SOUTH FIELD'); s.png('build/field.png');
  for (let k = 0; k < 3; k++) { s.poke('sxh', s.p('xh', 1)); s.poke('syh', s.p('yh', 1)); s.poke('slife', 9); s.poke('sdir', 4); s.step(); must(s.p('hits') === k + 1 && s.p('spin', 1) > 0, `hit ${k + 1} spins it round`); s.run(60); }
  must(s.p('foe') === 0 && s.p('quiet') === 8, 'after three it goes, and the field is quiet'); s.png('build/quiet.png');
  s.poke('bell', 0); s.poke('bellf', 5); s.poke('bellf', 0, 1); s.run(8); must(s.p('quiet') === 0 && s.p('foe') === 128 && s.p('bell') === 16, 'the bell rings, and the rival is back'); s.run(20); s.png('build/bell.png');
  s.poke('shield', 1); s.poke('spin', 0); for (let k = 0; k < 400 && !s.p('out'); k++) { if (!s.p('spin')) { s.poke('sxh', s.p('xh'), 1); s.poke('syh', s.p('yh'), 1); s.poke('slife', 9, 1); s.poke('sdir', 4, 1); } s.step(); }
  must(s.p('out') === 128 && s.p('shield') === 0, 'the last shield goes, and you wait for the bell'); s.run(30); s.png('build/out.png');
  let n = 0; while (s.p('out') && n++ < 1200) s.step(); must(n < 1000 && s.p('room') === 6 && s.p('shield') === 3, `and wake at the depot ${(n / 60).toFixed(1)}s later`);
  must(only(s), 'every frame 262 lines ' + JSON.stringify(s.counts)); console.log('time left, in 64ths:', s.lows.join(' and '));
}
const SPOT = [24, 0, 24, 0, 44, 0, 0, 64, 40];
// a minute and a half in each field. One player wanders; the other turns to the rival, a little late, and fires
for (const kind of ['wanders', 'fights']) {
  const total = [0, 0];
  for (const r of [0, 2, 4, 7, 8]) {
    const s = await open(); watch(s); s.counts = {}; let seed = 11 + r, you = 0, it = 0, wh = 0, stuck = 0, px = 0, py = 0, see = 0; const rnd = (n) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % 65537 % n;
    const back = () => { s.poke('room', r); s.poke('need', 1); s.poke('quiet', 0); s.poke('spin', 0); s.poke('xh', 20); s.poke('yh', SPOT[r]); s.poke('foe', 128); s.poke('xh', 136, 1); s.poke('yh', SPOT[r], 1); }; back();
    for (let f = 0; f < 5400; f++) {
      if (f % 30 === 0) see = (s.p('aim') + 8) & 15;
      if (kind === 'wanders') { if (f % 22 === 0) s.stick(0, ['U', 'U', 'UL', 'UR', 'F', 'UF'][rnd(6)]); }
      else { const d = (see - s.p('dir')) & 15; s.stick(0, d === 0 ? (s.p('sees') ? (f & 8 ? 'F' : '') : 'U') : d < 8 ? 'R' : 'L'); if (f % 300 > 220) s.stick(0, f % 600 > 300 ? 'UL' : 'U'); }
      if (s.p('room') !== r) { s.step(); back(); } // let it finish going in next door first
      s.step(); const h = s.p('hits'); if (h > wh) you++; wh = h; if (h > 1 && !s.p('spin', 1)) s.poke('hits', wh = 0); if (s.p('shield') < 3) { it++; s.poke('shield', 3); }
      if (f % 240 === 0) { if (Math.abs(s.p('xh', 1) - px) + Math.abs(s.p('yh', 1) - py) < 4) stuck++; px = s.p('xh', 1); py = s.p('yh', 1); }
    }
    total[0] += you; total[1] += it; console.log(`  field ${r}, player ${kind}: rival ${it}, player ${you}; rival stood still ${stuck} of 23; time left ${s.lows.join('/')}`); if (!only(s)) must(false, 'lines ' + JSON.stringify(s.counts)); s.png(`build/duel${r}.png`);
  }
  must(total[0] + total[1] > 5, `a player who ${kind}: rival ${total[1]}, player ${total[0]}, over seven and a half minutes`);
}
{ // the map, and the walls
  const s = await open(); s.counts = {}; const tap = () => { s.stick(0, 'F'); s.run(4); s.stick(0, ''); s.run(4); };
  tap(); must(s.p('map') === 128, 'the button opens the map at the depot'); const x = s.p('yh'); s.stick(0, 'U'); s.run(60); must(s.p('yh') === x, 'the tank stays put while it is up'); s.stick(0, '');
  for (const r of [3, 0, 1, 4]) s.poke('seen', 1, r); s.poke('quiet', 4); s.run(8); while (!(s.p('frame') & 16)) s.step(); s.step(); s.png('build/map.png'); for (const r of [4, 8]) { s.poke('room', r); s.run(2); while (!(s.p('frame') & 16)) s.step(); s.step(); s.png(`build/map${r}.png`); } s.poke('room', 6); tap(); must(s.p('map') === 0, 'and closes it');
  s.poke('room', 7); s.poke('need', 1); s.poke('foe', 128); s.poke('xh', 136, 1); s.poke('yh', 64, 1); tap(); must(s.p('map') === 0 && s.p('slife') > 0, 'but with a rival there it fires');
  must(only(s), 'every frame 262 lines, map or not ' + JSON.stringify(s.counts));
  let deep = 0; for (let r = 0; r < 9; r++) for (const d of [0, 4, 8, 12]) { s.poke('room', r); s.poke('quiet', 255); s.poke('need', 1); s.poke('foe', 0); s.poke('xh', 30); s.poke('yh', 12); s.poke('dir', d); s.stick(0, 'U'); s.run(200); if (s.p('room') !== r) continue; if (d === 12) deep = Math.max(deep, 4 - s.p('xh')); if (d === 4 && s.p('xh') > 140) deep = Math.max(deep, s.p('xh') + 8 - 156); } must(deep <= 1, `a tank goes no more than a dot into the outer hedge (${deep})`);
}
{ // the wreck and the two people
  const s = await open(), said = {}; const names = ['MILL FIELD', 'THE FORD', 'NORTH FIELD', 'THE FARM', 'CROSS FIELD', 'THE TOWN', 'THE DEPOT', 'SOUTH FIELD', 'THE MARSH', 'FIELD QUIET', 'THE BELL', 'WAIT FOR IT', 'BURNT OUT', 'GRASS IN IT', 'NOBODY DIES', 'IT GOES ON', 'NO BRIDGE', 'FETCH MENDER', 'LIFT PLEASE', 'TO THE FORD', 'WITH MENDER', 'HE GOT OUT', 'BRIDGE OPEN', 'HOLD ON'];
  for (const [r, x, y] of [[1, 100, 34], [3, 76, 54], [5, 76, 58]]) { s.poke('room', r); s.poke('need', 1); s.poke('foe', 64); s.poke('xh', { 1: 100, 3: 76, 5: 76 }[r], 1); s.poke('yh', { 1: 24, 3: 44, 5: 48 }[r], 1); s.poke('hedge', [196, 134, 196, 178, 196, 6][r]); s.poke('xh', x); s.poke('yh', y); said[r] = new Set(); for (let f = 0; f < 300; f++) { s.step(); if (s.p('sayt')) said[r].add(names[s.p('say')]); } s.png(`build/meet${r}.png`); }
  must(Object.values(said).every((v) => v.size === 2), 'each has two things to say: ' + Object.values(said).map((v) => [...v].join(', ')).join('; '));
}
{ // the errand: the mender, from the town to the ford, and the bridge that stays
  const s = await open(); watch(s); s.counts = {};
  const at = (n) => process.env.SAY && console.log('   frame', s.frame, n);
  const be = (r, x, y, d = 0) => { s.poke('room', r); s.poke('need', 1); s.poke('xh', x); s.poke('yh', y); s.poke('dir', d); s.poke('foe', 0); s.poke('spin', 0); }, drive = (r, f = 120) => { s.stick(0, 'U'); for (let i = 0; i < f && s.p('room') !== r; i++) s.step(); s.stick(0, ''); s.run(3); return s.p('room') === r; };
  const town = () => { s.poke('quiet', 255); be(2, 76, 72, 8); return drive(5); };
  must(town() && s.p('foe') === 64, 'the mender waits in the town'); be(1, 76, 70, 8); s.stick(0, 'U'); s.run(90); s.stick(0, ''); must(s.p('room') === 1 && s.p('yh') < 80, 'there is no way south from the ford');
  town(); s.poke('xh', 76); s.poke('yh', 52); s.run(5); must(s.p('mend') === 1 && s.p('foe') === 0, 'drive up to him and he climbs in'); at('in'); s.run(10); s.png('build/aboard.png');
  const hit = () => { s.poke('spin', 0); s.poke('sxh', s.p('xh'), 1); s.poke('syh', s.p('yh'), 1); s.poke('slife', 9, 1); s.poke('sdir', 4, 1); s.step(); s.step(); }; s.poke('quiet', 0); s.poke('foe', 128); s.poke('xh', 20, 1); s.poke('yh', 70, 1);
  hit(); must(s.p('mend') === 1 && s.p('shield') === 2, 'a hit, and he holds on'); hit(); must(s.p('mend') === 0 && s.p('shield') === 1, 'a second, and he gets out'); at('hit'); s.run(60);
  town(); must(s.p('foe') === 64, 'and is back in the town'); s.poke('xh', 76); s.poke('yh', 52); s.run(5);
  be(0, 140, 24, 4); must(drive(1) && s.p('mend') === 1, 'he stays aboard from place to place'); s.poke('xh', 76); s.poke('yh', 50); s.poke('dir', 8); s.stick(0, 'U'); for (let i = 0; i < 60 && s.p('mend') !== 2; i++) s.step(); must(s.p('mend') === 2, 'at the far end of the ford he opens the bridge'); at('open'); s.run(3); if (s.p('room') === 1) s.png('build/bridge.png');
  s.poke('bell', 0); s.poke('bellf', 3); s.poke('bellf', 0, 1); for (let i = 0; i < 200 && s.p('room') === 1; i++) s.step(); s.stick(0, ''); s.run(5); must(s.p('room') === 4 && s.p('bell') === 16 && s.p('mend') === 2, 'the bell rings, the bridge stays, and it leads to CROSS FIELD'); at('over'); s.png('build/over.png');
  s.poke('quiet', 255); s.poke('foe', 0); s.poke('dir', 0); must(drive(1), 'and back'); town(); must(s.p('foe') === 0, 'he is not in the town any more');
  s.reset(true); s.run(4); s.reset(false); s.run(4); must(s.p('mend') === 0 && s.p('room') === 6, 'RESET puts it all back'); at('reset'); must(only(s), 'every frame 262 lines ' + JSON.stringify(s.counts) + ' ' + s.odd.filter((o) => o[1] !== 262).slice(0, 9).join(' ')); console.log('time left, in 64ths:', s.lows.join(' and '));
}
