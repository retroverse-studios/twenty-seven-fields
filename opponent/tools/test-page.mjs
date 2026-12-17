// The page must make the same cartridges as the Makefile, and hold none of the original.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import '../page/fields.js';
import '../page/games.js';
import '../page/patcher.js';
const parts = JSON.parse(fs.readFileSync('build/parts.json', 'utf8')), file = new Uint8Array(fs.readFileSync('rom/combat.a26'));
const { rom, known } = Patcher.read(file, Patcher.crc32(file)); let bad = 0;
const must = (ok, what) => { console.log(ok ? 'ok   ' : 'WRONG', what); if (!ok) bad++; };
must(rom && known, 'knows the ROM');
must(Patcher.read(new Uint8Array([...file, ...file])).rom?.length === 2048, 'takes a doubled 4K file');
must(Patcher.read(new Uint8Array(2048)).error && Patcher.read(new Uint8Array(4096)).error && Patcher.read(new Uint8Array([0x50, 0x4b, 3, 4])).error, 'refuses other files');
const ramp = [0x42, 0x44, 0x46, 0x36, 0x38, 0x28, 0x2a, 0x1a, 0x1c, 0x1e], base = { opponent: true, level: 2, word: 'TANKS', kinds: true, hue: 0x10, ramp };
const same = (a, f) => Buffer.compare(Buffer.from(a), fs.readFileSync(f)) === 0;
for (const [level, word] of [[2, 'TANKS'], [1, 'COMBAT'], [3, 'DUEL']]) {
  if (word !== 'TANKS') execFileSync('make', ['-B', `LEVEL=${level}`, `NAME=${word}`, 'all', 'plain'], { stdio: 'ignore' });
  for (const [title, f] of [['none', 'plain'], ['small', '4k'], ['full', '8k']]) must(same(Patcher.build(rom, { ...base, level, word, title }, parts), `build/combat-${f}.bin`), `${word}, level ${level}, ${title}: the same as make`);
}
execFileSync('make', ['-B', 'all', 'plain'], { stdio: 'ignore' });
for (const title of ['small', 'full']) fs.writeFileSync(`build/no-opponent-${title}.bin`, Patcher.build(rom, { ...base, opponent: false, title, word: 'TANKS', hue: 0x90 }, parts));
must(['', 'TOOLONG', 'A1', 'MMMMMMM'].every((w) => Patcher.blocks(w, parts.font) === null), 'refuses words that do not fit');
// no eight bytes in a row of the original anywhere in our parts, apart from runs of one value
const page = fs.readFileSync('../site/combat-patcher.html', 'latin1'); let found = [];
for (const [n, p] of Object.entries(parts)) { if (!p.code) continue; must(page.includes(p.code), `${n}: the page holds the parts tested here`); const ours = Buffer.from(p.code, 'base64'); for (let i = 0; i + 8 <= 2048; i++) { const run = Buffer.from(file.subarray(i, i + 8)); if (new Set(run).size > 2 && ours.includes(run)) found.push(`${n} $${(0xf000 + i).toString(16)}: ${run.toString('hex')}`); } }
must(!found.length, 'no eight bytes in a row of the original in our parts' + (found.length ? '\n' + found.join('\n') : ''));
must(!page.includes(Buffer.from(file).toString('base64').slice(0, 40)), 'the original is not in the page');
process.exit(bad ? 1 : 0);
