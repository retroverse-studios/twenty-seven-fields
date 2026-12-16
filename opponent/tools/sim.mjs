// Runs a ROM in an emulator with no window; used to measure and test.
import { createRequire } from 'node:module';
import { deflateSync } from 'node:zlib';
import fs from 'node:fs';
import os from 'node:os';
const require = createRequire(os.homedir() + '/.claude/skills/atari-2600/scripts/check.mjs');
const un = (m) => { while (m && typeof m === 'object' && 'default' in m) m = m.default; return m; };
const Board = un(require('6502.ts/lib/machine/stella/Board'));
const Config = un(require('6502.ts/lib/machine/stella/Config'));
const Fact = un(require('6502.ts/lib/machine/stella/cartridge/CartridgeFactory'));
export async function load(file) {
  const cart = await new Fact().createCartridge(new Uint8Array(fs.readFileSync(file)));
  const board = new Board(Config.create({ tvMode: 0 }), cart);
  const video = board.getVideoOutput(), bus = board.getBus();
  const W = video.getWidth(), H = video.getHeight();
  const s = { board, bus, W, H, frame: 0, lines: 0, lastLine: 0, counts: {}, img: null, odd: [] };
  video.setSurfaceFactory(() => { const px = new Uint32Array(W * H); const f = { getWidth: () => W, getHeight: () => H, getBuffer: () => px, getByteOrder: () => 0, fill(v) { px.fill(v); return f; } }; return f; });
  video.newFrame.addHandler((f) => { s.frame++; const n = s.lines - s.lastLine; s.lastLine = s.lines; if (s.frame > 5) { s.counts[n] = (s.counts[n] ?? 0) + 1; if (n !== 263) s.odd.push([s.frame, n]); } s.img = new Uint32Array(f.getBuffer()); });
  board.boot();
  const j = [board.getJoystick0(), board.getJoystick1()].map((k) => ({ L: k.getLeft(), R: k.getRight(), U: k.getUp(), D: k.getDown(), F: k.getFire() }));
  const cp = board.getControlPanel();
  s.stick = (p, keys) => { for (const k of 'LRUDF') j[p][k].toggle(keys.includes(k)); };
  s.reset = (v) => cp.getResetButton().toggle(v); s.select = (v) => cp.getSelectSwitch().toggle(v);
  s.panel = cp;
  s.step = () => { const f = s.frame; let g = 0; while (s.frame === f) { board.tick(228); s.lines++; if (++g > 2000) throw new Error('no frame'); } };
  s.run = (n) => { for (let i = 0; i < n; i++) s.step(); };
  s.peek = (a) => bus.peek(a);
  // left edge (0-159) and top of everything in a colour, below the score
  s.find = (c) => { let x0 = 999, x1 = -1, y0 = 999, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (s.img[y * W + x] === c) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, x1, y0, y1 }; };
  s.colours = () => { const m = new Map(); for (const p of s.img) m.set(p, (m.get(p) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
  s.png = (out) => { const sx = 4, sy = 2, raw = Buffer.alloc((W * sx * 3 + 1) * H * sy); let o = 0; for (let y = 0; y < H * sy; y++) { raw[o++] = 0; for (let x = 0; x < W * sx; x++) { const p = s.img[((y / sy) | 0) * W + ((x / sx) | 0)]; raw[o++] = p & 255; raw[o++] = (p >> 8) & 255; raw[o++] = (p >> 16) & 255; } } const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } const crc = (b) => { let c = ~0 >>> 0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; }; const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const e = Buffer.alloc(4); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); }; const h = Buffer.alloc(13); h.writeUInt32BE(W * sx, 0); h.writeUInt32BE(H * sy, 4); h[8] = 8; h[9] = 2; fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', h), ch('IDAT', deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); };
  return s;
}
