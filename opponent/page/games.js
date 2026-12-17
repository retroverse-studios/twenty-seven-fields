// The twenty-seven games. The original keeps each one's rules in a single byte,
// so any mix of them is one byte too. Runs in the page, and in Node.
//
// A game is { who, field, shells, hidden, sides }:
//   who     tanks, biplanes, jets
//   field   open, easy, hard for tanks; clear, clouds for planes
//   shells  plain, steer, bounce, bank, both, bankboth for tanks; plain, steer, guns, steerguns for planes
//   hidden  tanks only: they cannot be seen until they fire or bump
//   sides   planes only: 0 one each, 1 two each, 2 one against three, 3 a bomber against three
(function (root) {
  'use strict';
  const TABLE = 0x7d8, COUNT = 27;
  const FIELD = { open: [4, 'OPEN FIELD'], easy: [8, 'EASY MAZE'], hard: [0, 'HARD MAZE'], clear: [0, 'CLEAR SKY'], clouds: [8, 'CLOUDS'] };
  const TANK = { plain: [0, 'PLAIN SHOTS'], steer: [0x20, 'STEER SHOTS'], bounce: [0x40, 'BOUNCE SHOTS'], bank: [0x50, 'BANK SHOTS'], both: [0x60, 'STEER BOUNCE'], bankboth: [0x70, 'STEER BANK'] };
  const PLANE = { plain: [0, 'PLAIN SHOTS'], steer: [0x20, 'STEER SHOTS'], guns: [0x10, 'MACHINE GUNS'], steerguns: [0x30, 'STEER GUNS'] };
  const SIDES = ['TWO PLAYERS', '2 VS 2', '1 VS 3', 'BOMBER VS 3'];
  const tanks = (g) => g.who === 'tanks', shells = (g) => (tanks(g) ? TANK : PLANE)[g.shells];
  const byte = (g) => tanks(g) ? FIELD[g.field][0] | shells(g)[0] | (g.hidden ? 1 : 0) : 0x80 | (g.who === 'jets' ? 0x40 : 0) | FIELD[g.field][0] | shells(g)[0] | g.sides;
  const kind = (g) => tanks(g) ? (g.hidden ? 2 : 0) + (shells(g)[0] & 0x40 ? 1 : 0) : g.who === 'jets' ? 5 : 4;
  function read(v) {
    const find = (o, n) => Object.keys(o).find((k) => o[k][0] === n);
    if (v & 0x80) return { who: v & 0x40 ? 'jets' : 'biplanes', field: v & 8 ? 'clouds' : 'clear', shells: find(PLANE, v & 0x30), hidden: false, sides: v & 3 };
    return { who: 'tanks', field: v & 8 ? 'easy' : v & 4 ? 'open' : 'hard', shells: find(TANK, v & 0x70), hidden: !!(v & 1), sides: 0 };
  }
  // the same game with anything that does not go with its machine put right
  function tidy(g) { const t = tanks(g); return { who: g.who, field: t ? (['open', 'easy', 'hard'].includes(g.field) ? g.field : 'easy') : g.field === 'clouds' ? 'clouds' : 'clear', shells: (t ? TANK : PLANE)[g.shells] ? g.shells : 'steer', hidden: t && !!g.hidden, sides: t ? 0 : g.sides & 3 }; }
  const good = (g) => !!g && ['tanks', 'biplanes', 'jets'].includes(g.who) && JSON.stringify(tidy(g)) === JSON.stringify({ who: g.who, field: g.field, shells: g.shells, hidden: g.hidden, sides: g.sides });
  const readAll = (rom) => Array.from({ length: COUNT }, (_, i) => read(rom[TABLE + i]));
  const writeAll = (rom, list) => list.forEach((g, i) => { rom[TABLE + i] = byte(g); });
  // the full title says what each game is, from tables of its own
  function label(top, sym, words, list) {
    const put = (n, i, v) => { top[sym[n] - 0xf000 + i] = v; }, word = (w) => { if (!(w in words)) throw new Error('No word for ' + w); return words[w]; };
    list.forEach((g, i) => { put('GameKind', i, kind(g)); put('FieldWord', i, word(FIELD[g.field][1])); put('ShotWord', i, word(shells(g)[1])); put('SideWord', i, tanks(g) ? 0 : word(SIDES[g.sides])); });
    for (let k = 0; k < 6; k++) { const i = list.findIndex((g) => kind(g) === k); put('FirstOf', k, i < 0 ? 0xff : i); }
  }
  // the 27 as they were, from our own title's words, for before there is a ROM to read
  function fromTitle(top, sym, words) {
    const at = (n, i) => top[sym[n] - 0xf000 + i], say = Object.fromEntries(Object.entries(words).map(([t, i]) => [i, t])), key = (o, t) => Object.keys(o).find((k) => o[k][1] === t);
    return Array.from({ length: COUNT }, (_, i) => { const k = at('GameKind', i), t = k < 4; return { who: t ? 'tanks' : k === 4 ? 'biplanes' : 'jets', field: key(FIELD, say[at('FieldWord', i)]), shells: key(t ? TANK : PLANE, say[at('ShotWord', i)]), hidden: k === 2 || k === 3, sides: t ? 0 : SIDES.indexOf(say[at('SideWord', i)]) }; });
  }
  const SAY = { open: 'open field', easy: 'maze 2', hard: 'maze 1', clear: 'clear sky', clouds: 'clouds', plain: 'straight shells', steer: 'steered shells', bounce: 'bouncing shells', bank: 'must bounce first', both: 'steered, bouncing shells', bankboth: 'steered, must bounce first', guns: 'machine guns', steerguns: 'steered machine guns' };
  const describe = (g) => `${g.hidden ? 'Invisible tanks' : { tanks: 'Tanks', biplanes: 'Biplanes', jets: 'Jets' }[g.who]}, ${SAY[g.field]}, ${SAY[g.shells]}${['', ', two each', ', one against three', ', a bomber against three'][g.sides]}`;
  // which games use a field: one is the hard maze, two the easy one
  const using = (list, slot) => list.map((g, i) => g.field === { one: 'hard', two: 'easy', sky: 'clouds' }[slot] ? i + 1 : 0).filter(Boolean);
  function shuffle(list, rnd = Math.random) {                  // fourteen tank games and thirteen for planes, as before, and no two alike
    const any = (a) => a[Math.floor(rnd() * a.length)], had = new Set();
    return list.map((g) => { for (;;) { const t = tanks(g), n = tidy({ who: t ? 'tanks' : any(['biplanes', 'jets']), field: any(t ? ['open', 'easy', 'hard'] : ['clear', 'clouds']), shells: any(Object.keys(t ? TANK : PLANE)), hidden: t && rnd() < .3, sides: t ? 0 : any([0, 0, 1, 2, 3]) }); if (!had.has(byte(n))) { had.add(byte(n)); return n; } } });
  }
  root.Games = { COUNT, FIELD, TANK, PLANE, SIDES, byte, kind, read, tidy, good, readAll, writeAll, label, fromTitle, describe, using, shuffle };
})(typeof globalThis === 'undefined' ? self : globalThis);
