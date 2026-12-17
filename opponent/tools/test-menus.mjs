// Works both menus as a person would and stops at the first thing that is wrong.
import { load } from './sim.mjs';
const must = (ok, what) => { if (!ok) { console.log('WRONG:', what); process.exit(1); } console.log('ok  ', what); };
const only = (s, ...n) => Object.keys(s.counts).every((k) => n.includes(+k));
const tapper = (s) => (k, n = 5) => { s.stick(0, k); s.run(n); s.stick(0, ''); s.run(6); };

{ // the 4K cartridge
  const s = await load('build/combat-4k.bin'), tap = tapper(s), on = () => s.peek(0x88) === 0xff;
  s.run(200); must(!on() && s.peek(0x80) === 0 && s.peek(0xa1) === 1, '4K: waits at game 1'); s.png('build/4k-title.png');
  tap('R'); tap('R'); tap('L'); must(s.peek(0xa1) === 2, '4K: right, right, left gives game 2');
  const lev = s.peek(0xf6); tap('U'); must(s.peek(0xa2) === Math.min(3, lev + 1), '4K: up raises the level shown');
  for (let i = 0; i < 4; i++) tap('D'); must(s.peek(0xa2) === 0, '4K: down stops at two people');
  tap('L'); tap('L'); must(s.peek(0xa1) === 0x27, '4K: left from game 1 is game 27'); tap('R'); must(s.peek(0xa1) === 1, '4K: and right is game 1');
  s.stick(0, 'F'); s.run(10); must(!on(), '4K: the button does nothing until let go'); s.stick(0, ''); s.run(4); must(on() && s.peek(0xed) & 0x80, '4K: then starts, with a person on the right');
  must(only(s, 262, 263), '4K: every frame 262 or 263 lines');
  let n = 0; while (on() && n++ < 9000) s.step(); tap('F'); must(!on(), '4K: the last shots of a game do not start another');
  s.run(250); tap('F'); must(on(), '4K: the button starts one later');
}
{ // the 8K cartridge
  const s = await load('build/combat-8k.bin'), tap = tapper(s);
  s.run(200); must(s.peek(0xf7) === 0 && only(s, 262), '8K: the title holds 262 lines'); s.png('build/8k-title.png');
  tap('R'); must(s.peek(0xf7) === 5, '8K: right on TANK goes to TANK PONG, game 6'); tap('L');
  tap('D'); tap('D'); const lev = s.peek(0xf6); tap('R'); must(s.peek(0xf6) === ((lev + 1) & 3), '8K: the third line changes the rival');
  while (s.peek(0xf6) !== 3) tap('R');
  for (let g = 1; g <= 27; g++) {
    let n = 0; while (s.peek(0xf7) + 1 !== g && n++ < 30) { s.select(true); s.run(3); s.select(false); s.run(3); }
    tap('F'); s.run(60); const right = s.peek(0x80) + 1 === g && s.peek(0x81) === parseInt(String(g), 16) && s.peek(0x88) === 0xff && !!(s.peek(0xed) & 0x80) === (g > 14);
    s.select(true); s.run(6); s.select(false); s.run(10);
    if (!right || s.peek(0xf7) + 1 !== g || s.peek(0xf6) !== 3) must(false, `8K: game ${g} starts and comes back`);
  }
  must(true, '8K: all 27 games start, and SELECT comes back with the choices kept');
}
// nobody scores in the first second, whatever the title was drawing when the game began
for (const size of ['4k', '8k']) {
  const s = await load(`build/combat-${size}.bin`), tap = tapper(s); let bad = [];
  s.run(200); if (size === '8k') { tap('D'); tap('D'); while (s.peek(0xf6)) tap('R'); } else for (let i = 0; i < 3; i++) tap('D');
  for (let k = 0; k < 40; k++) {
    s.run(37); tap('F'); s.run(60); if (s.peek(0xa1) || s.peek(0xa2)) bad.push(k);
    s.reset(true); s.run(5); s.reset(false); s.select(true); s.run(6); s.select(false); s.run(250);
  }
  must(!bad.length, `${size}: forty games from different moments of the title all begin 0-0` + (bad.length ? ` (not ${bad.length} of them)` : ''));
}
