// The fields: reading them from a person's own ROM, checking one they have
// drawn, and working out the computer's routes round it, as tools/routes.py
// does for the original two. Runs in the page, in a worker, and in Node.
//
// A field is a quarter of the screen, twelve rows of twenty squares, as text:
// '#' for a wall. The console mirrors it across and up and down.
(function (root) {
  'use strict';
  const ROWS = 12, COLS = 20, W = 160, H = 96;
  // where each lives in the original. The left four columns are shared by every
  // tank field, and the clouds are one small shape, so those stay as they are
  const SLOTS = {
    one: { games: [4, 5, 7], pf1: 0x785, pf2: 0x791, points: 6, first: 0 },
    two: { games: [2, 3, 6, 9, 11, 12, 14], pf1: 0x7ae, pf2: 0x7ba, points: 4, first: 6 },
    sky: { games: [15, 16, 17, 21, 22, 25], shape: 0x7aa },
  };
  const OURS = {
    Pillars: ['####################', '#...................', '#...................', '#.....##.....##.....', '#.....##.....##.....', '#...................', '#...................', '#...................', '#.........##......##', '#.........##......##', '#...................', '#...................'],
    Rooms: ['####################', '#.........#.........', '#.........#.........', '#.........#.........', '#...................', '#...................', '#...................', '#......####.....####', '#.........#.........', '#.........#.........', '#...................', '#...................'],
    Corners: ['####################', '#...................', '#...................', '#...................', '#...................', '#.....#######.......', '#...........#.......', '#...........#.......', '#...........#.......', '#...................', '#...................', '#...................'],
  };
  const EMPTY = { maze: OURS.Corners.map((r, i) => i ? '#' + '.'.repeat(19) : r), sky: Array(ROWS).fill('.'.repeat(COLS)) };

  // the square a touch at (r, c) of the whole screen stands for, or why it can't change
  function square(slot, r, c) {
    r = r < ROWS ? r : 2 * ROWS - 1 - r; c = c < COLS ? c : 2 * COLS - 1 - c;
    if (slot === 'sky') { if (r < 9 || c < 4) return { no: 'The clouds are one small shape, used eight times over. Draw in the lighter part.' }; return { r, c: c < 12 ? c : 23 - c }; }
    if (!r || !c) return { no: 'The edge stays, or the tanks would drive off.' };
    if (c < 4) return { no: 'This strip is shared by all the tank fields, so it stays clear.' };
    if (r > 9 && c < 6) return { no: 'The tanks start here, so it stays clear.' };
    return { r, c };
  }
  function put(grid, slot, r, c, on) {
    const s = square(slot, r, c); if (s.no) return grid;
    const ch = on ? '#' : '.', set = (row, k) => row.slice(0, k) + ch + row.slice(k + 1);
    return grid.map((row, i) => i !== s.r ? row : slot === 'sky' ? set(set(row, s.c), 23 - s.c) : set(row, s.c));
  }

  const bits = (row, at, up) => [0, 1, 2, 3, 4, 5, 6, 7].reduce((b, i) => b | (row[at + i] === '#') << (up ? i : 7 - i), 0);
  function read(rom, slot) {
    const s = SLOTS[slot], row = (a, b) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => a >> (7 - i) & 1 ? '#' : '.').join('') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => b >> i & 1 ? '#' : '.').join('');
    if (slot === 'sky') return EMPTY.sky.map((r, i) => i < 9 ? r : '....' + row(rom[s.shape + i - 9], rom[s.shape + i - 9]));
    return EMPTY.maze.map((r, i) => r.slice(0, 4) + row(rom[s.pf1 + i], rom[s.pf2 + i]));
  }
  function write(rom, slot, grid) {
    const s = SLOTS[slot];
    if (slot === 'sky') for (let i = 9; i < ROWS; i++) rom[s.shape + i - 9] = bits(grid[i], 4, false);
    else grid.forEach((row, i) => { rom[s.pf1 + i] = bits(row, 4, false); rom[s.pf2 + i] = bits(row, 12, true); });
  }

  // the arena as places a tank can stand. Space: 160 dots by 96 pairs of lines
  function space(grid) {
    const cell = (r, c) => grid[r < ROWS ? r : 23 - r][c < COLS ? c : 39 - c] === '#' ? 1 : 0;
    const S = new Int32Array((W + 1) * (H + 1)), at = (x, y) => y * (W + 1) + x;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) S[at(x + 1, y + 1)] = cell(y >> 2, x >> 2) + S[at(x + 1, y)] + S[at(x, y + 1)] - S[at(x, y)];
    const fr = {};
    for (const r of [4, 5, 6, 7]) { const f = fr[r] = new Uint8Array(W * H); for (let y = r; y + r < H; y++) for (let x = r; x + r < W; x++) f[y * W + x] = S[at(x + r + 1, y + r + 1)] - S[at(x + r + 1, y - r)] - S[at(x - r, y + r + 1)] + S[at(x - r, y - r)] === 0 ? 1 : 0; }
    return fr;
  }
  // can the two tanks meet, and how much of the open ground can they get to?
  function check(grid) {
    const f = space(grid)[4], seen = new Uint8Array(W * H), todo = [48 * W + 15]; let n = 0, all = 0;
    if (!f[todo[0]]) return { meet: false, reach: 0 };
    seen[todo[0]] = 1;
    while (todo.length) { const p = todo.pop(); n++; for (const q of [p - 1, p + 1, p - W, p + W]) if (f[q] && !seen[q]) { seen[q] = 1; todo.push(q); } }
    for (const v of f) all += v;
    return { meet: !!seen[48 * W + 144], reach: n / all };
  }

  // a second, longer look if the first does badly: it also tries points in gaps
  // just three squares wide, which the first passes over
  function solve(grid, N) { const a = search(grid, N, false); if (a.finds > .97) return a; const b = search(grid, N, true); return b.finds > a.finds ? b : a; }
  function search(grid, N, hard) {
    let seed = 1; const rnd = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const int = (n) => Math.floor(rnd() * n), any = (a) => a[int(a.length)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), M = 4 * N, FAR = 1e9;
    const fr = space(grid), flip = (p, f) => [f & 4 ? 159 - p[0] : p[0], f & 8 ? 95 - p[1] : p[1]];
    const clear = (a, b, r) => { const n = Math.floor(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) / 2) + 1, f = fr[r]; for (let i = 0; i <= n; i++) if (!f[Math.round(a[1] + (b[1] - a[1]) * i / n) * W + Math.round(a[0] + (b[0] - a[0]) * i / n)]) return false; return true; };
    const spots = [], cand = [];
    for (let y = 8; y < 90; y += 8) for (let x = 8; x < 154; x += 8) if (fr[4][y * W + x]) spots.push([x, y]);
    for (let y = 8; y < 48; y += 4) for (let x = 10; x < 80; x += 4) if (fr[6][y * W + x]) cand.push([x, y]);
    if (hard) for (let y = 8; y < 48; y += 2) for (let x = 10; x < 80; x += 2) if (fr[5][y * W + x] && !fr[6][y * W + x]) cand.push([x, y]);
    const key = (p) => p[1] * W + p[0], legs = new Map(), views = new Map();
    const leg = (a, b) => { const i = key(a), j = key(b), k = i < j ? i * 16384 + j : j * 16384 + i; let v = legs.get(k); if (v === undefined) { v = clear(a, b, 7) ? dist(a, b) + 6 : clear(a, b, 5) ? dist(a, b) + 60 : FAR; legs.set(k, v); } return v; };
    const view = (n) => { let v = views.get(key(n)); if (!v) { v = spots.map((s) => clear(n, s, 4) ? dist(n, s) : FAR); views.set(key(n), v); } return v; };
    const graph = (ch) => { const nodes = Array.from({ length: M }, (_, i) => flip(ch[i % N], Math.floor(i / N) << 2)); return [nodes, nodes.map((a) => nodes.map((b) => leg(a, b)))]; };
    const score = (ch) => {
      const [nodes, d] = graph(ch);
      for (let k = 0; k < M; k++) for (let i = 0; i < M; i++) { const x = d[i][k]; if (x < FAR) for (let j = 0; j < M; j++) if (x + d[k][j] < d[i][j]) d[i][j] = x + d[k][j]; }
      const near = spots.map(() => FAR); for (const n of nodes) view(n).forEach((v, i) => { if (v < near[i]) near[i] = v; });
      let a = 0, hidden = 0, b = 0; for (const r of d) for (const v of r) a += Math.min(v, 600); for (const v of near) { if (v >= FAR) hidden++; b += Math.min(v, 100); }
      return a / (16 * N * N) + 25 * hidden + b / near.length;
    };
    let best = [Infinity, null];
    for (let start = 0; start < 4; start++) {
      let ch = []; while (ch.length < N) { const c = any(cand); if (!ch.includes(c) || cand.length < N) ch.push(c); }
      let sc = score(ch);
      for (let it = 0; it < (hard ? 1200 : 400); it++) {
        const c2 = [...ch], i = int(N);
        if (it % 2 === 0) c2[i] = any(cand); else { const t = [ch[i][0] + int(19) - 9, ch[i][1] + int(19) - 9]; c2[i] = cand.reduce((a, b) => dist(b, t) < dist(a, t) ? b : a); }
        const s2 = score(c2); if (s2 <= sc) { ch = c2; sc = s2; }
      }
      if (sc < best[0]) best = [sc, ch];
    }
    const ch = best[1], [nodes, vis] = graph(ch), hop = Array.from({ length: N }, () => Array(M).fill(0));
    for (let g = 0; g < M; g++) {
      const D = Array(M).fill(FAR), nx = nodes.map((_, i) => i), done = Array(M).fill(false); D[g] = 0;
      for (;;) { let i = -1; for (let k = 0; k < M; k++) if (!done[k] && D[k] < FAR && (i < 0 || D[k] < D[i])) i = k; if (i < 0) break; done[i] = true; for (let j = 0; j < M; j++) if (vis[j][i] + D[i] < D[j]) { D[j] = vis[j][i] + D[i]; nx[j] = i; } }
      for (let q = 0; q < N; q++) hop[q][g] = nx[q];
    }
    const xor = (i, f) => i % N + N * (Math.floor(i / N) ^ f >> 2), enter = [];
    for (let cy = 0; cy < 6; cy++) for (let cx = 0; cx < 10; cx++) {
      let ps = []; for (let y = cy * 8; y < cy * 8 + 8; y += 2) for (let x = cx * 8; x < cx * 8 + 8; x += 2) if (fr[4][y * W + x]) ps.push([x, y]);
      if (!ps.length) ps = [[cx * 8 + 4, cy * 8 + 4]];
      let b = [Infinity, 0]; nodes.forEach((n, i) => { const v = ps.reduce((s, p) => s + (clear(p, n, 4) ? dist(p, n) : 300), 0); if (v < b[0]) b = [v, i]; }); enter.push(b[1]);
    }
    // test drives: a dot that follows the tables, by the rules the cartridge uses
    let ok = 0; const tries = 1500, find = (p) => { const f = (p[0] >= 80 ? 4 : 0) | (p[1] >= 48 ? 8 : 0), q = flip(p, f); return xor(enter[(q[1] >> 3) * 10 + (q[0] >> 3)], f); };
    for (let t = 0; t < tries; t++) {
      let p = any(spots), node = null; const g = any(spots), goal = find(g);
      for (let k = 0; k < 60; k++) {
        if (clear(p, g, 4)) { ok++; break; }
        if (node === null) node = find(p);
        else { const f = Math.floor(node / N) << 2, next = xor(hop[node % N][xor(goal, f)], f); if (next === node) { node = null; let b = [Infinity, p]; for (const s of spots) if (clear(p, s, 4) && dist(s, g) < b[0]) b = [dist(s, g), s]; p = b[1]; continue; } node = next; }
        p = nodes[node];
      }
    }
    const code = (i) => i % N + 8 * Math.floor(i / N);
    return { x: ch.map((c) => c[0]), y: ch.map((c) => c[1]), enter: enter.map(code), hop: hop.map((r) => r.map(code)), finds: ok / tries };
  }
  // into the opponent's own tables, which are the same size for any field
  function route(code, sym, slot, r) {
    const { points, first } = SLOTS[slot], at = (n, v, i) => code.set(v, sym[n] - 0xf800 + i);
    if (r.x.length !== points) throw new Error('Those routes are for another field.');
    at('PointX', r.x, first); at('PointY', r.y, first); at('Enter', r.enter, first ? 60 : 0); at('Hop', r.hop.flat(), first ? 144 : 0);
  }
  root.Fields = { SLOTS, OURS, EMPTY, square, put, read, write, check, solve, route };
})(typeof globalThis === 'undefined' ? self : globalThis);
