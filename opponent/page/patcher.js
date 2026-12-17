// Joins a person's own 2K ROM to our parts, as tools/patch.py does, and sets
// the choices. Runs in the page, and in Node for the tests. No part of the
// original program is in here: only where it is changed, and to what.
(function (root) {
  'use strict';
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const crc32 = (a) => { let c = ~0; for (const v of a) { c ^= v; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };

  // the places changed: where, what must be there (null: anything), and what goes in
  const jsr = (p, n) => [0x20, p.sym[n] & 255, p.sym[n] >> 8];
  const CHANGES = [
    [0xf029, [0x20, 0xf2, 0xf1], (p) => jsr(p, 'Frame')],
    [0xf27c, [0x95, 0x20, 0x29, 0x0f], (p) => [...jsr(p, 'MoveHook'), 0xea]],
    [0xf313, [0xad, null, null], (p) => jsr(p, 'PadHook')],
    [0xf3b7, [0x24, 0x88, 0x10, 0x04, 0xb5, null, 0x10, 0x37], (p) => [...jsr(p, 'TrigHook'), 0x10, 0x3a, 0xea, 0xea, 0xea]],
    [0xf011, [0x20, 0xa3, 0xf1], (p) => p.sym.Boot && jsr(p, 'Boot')],
    [0xf0d3, [0xa9, 0x05, 0x85, 0x0a], (p) => p.sym.NameHook && [...jsr(p, 'NameHook'), 0xea]],
  ];
  const fits = (rom, at, old) => old.every((v, i) => v === null || rom[at - 0xf000 + i] === v);

  // what a file is: { rom, known } or { error }
  function read(file, knownCrc) {
    let rom = file;
    if (rom.length === 4096 && rom.subarray(0, 2048).every((v, i) => v === rom[2048 + i])) rom = rom.subarray(0, 2048);
    if (rom[0] === 0x50 && rom[1] === 0x4b) return { error: 'That is a zip file. Unzip it and choose the file inside.' };
    if (rom.length !== 2048) return { error: `That file is ${file.length.toLocaleString()} bytes. The original cartridge is 2,048.` };
    if (!CHANGES.every(([at, old]) => fits(rom, at, old))) return { error: 'That file is the right size, but it is not the Combat this page knows.' };
    return { rom: rom.slice(), known: crc32(rom) === knownCrc };
  }

  // the name as blocks: five rows, forty wide. Null if it does not fit
  function blocks(word, font) {
    const w = word.toUpperCase().split('');
    if (!w.length || w.length > 6 || !w.every((c) => font[c])) return null;
    const rows = [0, 1, 2, 3, 4].map((r) => w.map((c) => font[c][r]).join('.'));
    if (rows[0].length > 40) return null;
    const left = Math.floor((40 - rows[0].length) / 2);
    return rows.map((r) => ('.'.repeat(left) + r).padEnd(40, '.'));
  }
  // and as the console's six columns, bottom row first
  function columns(rows) {
    const up = [...rows].reverse(), out = [];
    for (const half of [0, 20]) {
      const on = (r, i) => r[half + i] === '#';
      out.push(up.map((r) => [0, 1, 2, 3].reduce((b, i) => b | on(r, i) << (4 + i), 0)));
      out.push(up.map((r) => [0, 1, 2, 3, 4, 5, 6, 7].reduce((b, i) => b | on(r, 4 + i) << (7 - i), 0)));
      out.push(up.map((r) => [0, 1, 2, 3, 4, 5, 6, 7].reduce((b, i) => b | on(r, 12 + i) << i, 0)));
    }
    return out;
  }

  // want: { opponent, level 1-3, title 'none'|'small'|'full', word, kinds, hue, ramp,
  //   solid: one colour for the small title in place of shades of the hue,
  //   fields: { one, two, sky }, each a drawing for fields.js, or nothing to leave it alone,
  //   games: all 27 as games.js has them, or nothing to leave them alone }
  function build(rom, want, parts) {
    const drawn = Object.entries(want.fields || {}).filter(([, g]) => g);
    if (want.title === 'none' && !want.opponent && !drawn.length && !want.games) throw new Error('Nothing to add.');
    const part = parts[{ none: 'plain', small: 'small', full: 'full' }[want.title]];
    const ours = bytes(part.code), low = rom.slice();
    const set = (code, sym, base, name, v) => { code[sym[name] + 1 - base] = v; };
    for (const [at, old, make] of CHANGES) {
      const now = make(part); if (!now) continue;
      if (!fits(low, at, old) || now.length !== old.length) throw new Error('This ROM is not the one expected.');
      low.set(now, at - 0xf000);
    }
    if (want.games) root.Games.writeAll(low, want.games);
    for (const [slot, grid] of drawn) {
      root.Fields.write(low, slot, grid);
      const n = root.Fields.SLOTS[slot].points; if (n && want.opponent) root.Fields.route(ours, part.sym, slot, root.Fields.solve(grid, n));
    }
    const level = want.opponent ? want.level : 0, o = (n, v) => set(ours, part.sym, 0xf800, n, v);
    const pic = want.title === 'none' ? null : blocks(want.word, parts.font);
    if (want.title !== 'none' && !pic) throw new Error('That word does not fit the title.');
    if (want.title === 'none') o('P_LEVEL', level);
    if (want.title === 'small') {
      o('P_LEVEL', level); o('P_LOCK', want.opponent ? level + 1 : 2); o('P_TOP', want.opponent ? 4 : 1); o('P_SHOW', want.opponent ? 0x0f : 0x80);
      o('P_HUE', want.solid ?? want.hue); if (want.solid != null) ours[part.sym.P_HUE - 0xf800] = 0xa9;   // set the colour, where it was mixed with a shade
      o('P_KIND', want.kinds ? 0x0e : 0);
      ours.set(columns(pic).flat(), part.sym.NameG - 0xf800);
    }
    if (want.title !== 'full') return join(low, ours);
    const top = bytes(parts.title.code), t = parts.title.sym;
    set(top, t, 0xf000, 'P_LEVEL', level); set(top, t, 0xf000, 'P_RIVAL', want.opponent ? 3 : 0);
    if (want.games) root.Games.label(top, t, parts.title.words, want.games);
    columns(pic).forEach((col, i) => top.set(col.flatMap((v) => Array(8).fill(v)), t[['PF0L', 'PF1L', 'PF2L', 'PF0R', 'PF1R', 'PF2R'][i]] - 0xf000));
    top.set(want.ramp.flatMap((v) => Array(4).fill(v)), t.NameCol - 0xf000);
    return join(top, low, ours);
  }
  function join(...a) { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of a) { out.set(x, at); at += x.length; } return out; }

  root.Patcher = { read, build, blocks, bytes, crc32 };
})(typeof window === 'undefined' ? globalThis : window);
