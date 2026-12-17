// Builds ../../site/combat-patcher.html: page.html with our parts, the patcher and the
// player put inside. Run `make page`, which builds the parts first.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import './fields.js';
import './games.js';
import './patcher.js';
const require = createRequire(import.meta.url), out = '../build/';
const symbols = (f, keep) => Object.fromEntries(fs.readFileSync(out + f + '.sym', 'utf8').split('\n').map((l) => l.match(/^(\w+)\s+([0-9a-f]{4})/)).filter((m) => m && keep(m[1])).map((m) => [m[1], parseInt(m[2], 16)]));
const hooks = (n) => /^(Frame|MoveHook|PadHook|TrigHook|Boot|NameHook|NameG|Kind[ABC]|PointX|PointY|Enter|Hop|P_\w+)$/.test(n);
const part = (f, keep) => ({ code: fs.readFileSync(out + f + '.bin').toString('base64'), sym: symbols(f, keep) });
const font = JSON.parse(execFileSync('python3', ['-c', 'import json,name; print(json.dumps(name.FONT))'], { cwd: '../tools' }));
const parts = { plain: part('plain', hooks), small: part('small', hooks), full: part('full', hooks), font,
  title: part('title', (n) => /^(P_\w+|PF[012][LR]|NameCol|Dusk|Tank[01]|Word(Lo|Hi)|(Kind|Game|Rival|Field|Shot|Side)Word|GameKind|FirstOf|HINT)$/.test(n)) };
parts.title.words = Object.fromEntries([...fs.readFileSync(out + 'title.inc', 'utf8').matchAll(/^W(\d+)\t; (.*)$/gm)].map((m) => [m[2], +m[1]]));
const pal = [...require('6502.ts/lib/machine/stella/tia/palette').NTSC].slice(0, 128).map((v) => [v & 255, v >> 8 & 255, v >> 16 & 255].map((b) => b.toString(16).padStart(2, '0')).join('')).join('');
const alias = { fs: './empty.js', path: './empty.js', crypto: './empty.js' };
const used = new Set();                                   // the packages that end up in the page
const bundle = async (f) => {
  const r = await build({ entryPoints: [f], bundle: true, minify: true, format: 'iife', write: false, metafile: true, alias, legalComments: 'inline' });
  for (const i of Object.keys(r.metafile.inputs)) { const m = i.match(/^.*node_modules\/((?:@[^/]+\/)?[^/]+)/); if (m) used.add(m[0]); }
  return r.outputFiles[0].text;
};
const notices = () => [...used].sort().map((d) => {
  const p = JSON.parse(fs.readFileSync(d + '/package.json', 'utf8')), f = fs.readdirSync(d).find((n) => /^(licen[cs]e|copying)/i.test(n));
  const readme = f ? '' : (fs.readFileSync(d + '/README.md', 'utf8').match(/\n[^\n]*licen[cs]e[^\n]*\n[\s\S]*Permission is hereby[\s\S]*/i)?.[0] ?? '').trim();   // some keep it there
  if (!f && !readme) throw new Error('No licence text for ' + p.name);
  return `${p.name} ${p.version} (${typeof p.license === 'string' ? p.license : p.license?.type})\n\n${f ? fs.readFileSync(d + '/' + f, 'utf8').trim() : readme}`;
}).join('\n\n----\n\n').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const crc = Patcher.crc32(fs.readFileSync('../rom/combat.a26'));
const inside = { WORKER: await bundle('worker.js'), PLAYER: await bundle('player.js'), FIELDS: fs.readFileSync('fields.js', 'utf8'), GAMES: fs.readFileSync('games.js', 'utf8'), PATCHER: fs.readFileSync('patcher.js', 'utf8'), PARTS: JSON.stringify(parts), PALETTE: pal, CRC: String(crc) };
inside.NOTICES = notices();
let page = fs.readFileSync('page.html', 'utf8');
for (const [k, v] of Object.entries(inside)) page = page.replace(new RegExp(`/\\*${k}\\*/(null|0)?`), () => k === 'CRC' ? v : v.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'));
fs.writeFileSync('../../site/combat-patcher.html', page);
fs.writeFileSync(out + 'parts.json', JSON.stringify(parts));
console.log('Made site/combat-patcher.html,', Math.round(page.length / 1024), 'KB');
