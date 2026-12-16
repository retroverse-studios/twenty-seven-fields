"""Work out routes round the walls of an arena, for the computer's tank.

Reads the arenas from the player's own ROM and writes two small tables for each:

  Hop    standing at this turning point, to reach that part of the arena,
         go to this turning point next (or straight there)
  Enter  from this part of the arena (8 by 8), the turning point to make for first

The arenas look the same in a mirror, across and up and down, so six turning
points in one quarter stand for twenty-four. A turning point's number is 0 to 5
for which one, plus 8 if flipped across, plus 16 if flipped up and down.

Space: x 0-159 in dots, y 0-95 in pairs of TV lines, so a step is as long one
way as the other. Parts are 16 by 16: 10 across and 6 down.
"""
import sys, heapq, math, random
rom = open(sys.argv[1], 'rb').read()
out = sys.argv[2]
PLFPNT = 0x7CC
W, H = 160, 96
N = 6                                 # most turning points in a quarter
flip = lambda p, f: (159-p[0] if f & 4 else p[0], 95-p[1] if f & 8 else p[1])

def arena(x):
    lo = [rom[PLFPNT+x], rom[PLFPNT+4+x], rom[PLFPNT+8+x]]
    rows = []
    for Y in range(4, 16):
        p0, p1, p2 = [rom[0x700+l+Y] for l in lo]
        half = [(p0 >> (4+i)) & 1 for i in range(4)] + [(p1 >> (7-i)) & 1 for i in range(8)] + [(p2 >> i) & 1 for i in range(8)]
        rows.append(half + half[::-1])
    return rows + rows[::-1]          # 24 rows of 40; a cell is 4 dots by 4 pairs

def solve(cells, name, N):
    random.seed(1)
    S = [[0]*(W+1) for _ in range(H+1)]
    for y in range(H):
        for x in range(W):
            S[y+1][x+1] = cells[y//4][x//4] + S[y][x+1] + S[y+1][x] - S[y][x]
    def free(x, y, r):
        x0, x1, y0, y1 = x-r, x+r+1, y-r, y+r+1
        return x0 >= 0 and y0 >= 0 and x1 <= W and y1 <= H and S[y1][x1]-S[y0][x1]-S[y1][x0]+S[y0][x0] == 0
    fr = {r: [[free(x, y, r) for x in range(W)] for y in range(H)] for r in (0, 4, 5, 6, 7)}
    def clear(a, b, r):
        n = int(max(abs(a[0]-b[0]), abs(a[1]-b[1]))//2)+1
        return all(fr[r][round(a[1]+(b[1]-a[1])*i/n)][round(a[0]+(b[0]-a[0])*i/n)] for i in range(n+1))
    spots = [(x, y) for y in range(8, 90, 8) for x in range(8, 154, 8) if fr[4][y][x]]
    cand = [(x, y) for y in range(8, 48, 4) for x in range(10, 80, 4) if fr[6][y][x]]
    def leg(a, b):                     # a tight gap costs extra, as the tank snags there
        if clear(a, b, 7): return math.dist(a, b)+6
        return math.dist(a, b)+60 if clear(a, b, 5) else 1e9
    legs = {}
    def graph(ch):
        nodes = [flip(ch[i % N], (i//N) << 2) for i in range(4*N)]
        vis = []
        for a in nodes:
            row = []
            for b in nodes:
                k = (a, b) if a < b else (b, a)
                if k not in legs: legs[k] = leg(*k)
                row.append(legs[k])
            vis.append(row)
        return nodes, vis
    seen_from = {}
    def sees(n):
        if n not in seen_from: seen_from[n] = [math.dist(n, s) if clear(n, s, 4) else 1e9 for s in spots]
        return seen_from[n]
    def score(ch):
        nodes, d = graph(ch); d = [r[:] for r in d]; R = range(4*N)
        for k in R:
            dk = d[k]
            for i in R:
                x = d[i][k]
                if x < 1e9: d[i] = [u if u < x+v else x+v for u, v in zip(d[i], dk)]
        near = [min(c) for c in zip(*[sees(n) for n in nodes])]
        hidden = sum(v >= 1e9 for v in near)
        return sum(min(v, 600) for r in d for v in r)/(16*N*N) + 25*hidden + sum(min(v, 100) for v in near)/len(near)
    best = (1e9, None)
    for start in range(4):
        ch = random.sample(cand, N); sc = score(ch)
        for it in range(400):
            c2 = ch[:]; i = random.randrange(N)
            c2[i] = random.choice(cand) if it % 2 == 0 else min(cand, key=lambda c: math.dist(c, (ch[i][0]+random.randint(-9, 9), ch[i][1]+random.randint(-9, 9))))
            s2 = score(c2)
            if s2 <= sc: ch, sc = c2, s2
        best = min(best, (sc, ch))
    ch = best[1]; nodes, vis = graph(ch); M = 4*N
    goals = [(cx, cy) for cy in range(6) for cx in range(10)]
    pts = {t: [(x, y) for y in range(t[1]*16+2, t[1]*16+16, 4) for x in range(t[0]*16+2, t[0]*16+16, 4) if fr[4][y][x]] for t in goals}
    hop = [[0]*60 for _ in range(N)]
    for g, t in enumerate(goals):
        D = [1e9]*M; nx = list(range(M)); h = []
        for i, n in enumerate(nodes):
            if not pts[t]: continue
            seen = [math.dist(n, p) for p in pts[t] if clear(n, p, 4)]
            if seen:
                D[i] = sum(seen)/len(seen) + 150*(1-len(seen)/len(pts[t])); h.append((D[i], i))
        heapq.heapify(h)
        while h:
            d, i = heapq.heappop(h)
            if d > D[i]: continue
            for j in range(M):
                if vis[j][i]+d < D[j]: D[j] = vis[j][i]+d; nx[j] = i; heapq.heappush(h, (D[j], j))
        for q in range(N): hop[q][g] = nx[q]
    xor = lambda i, f: i % N + N*((i//N) ^ (f >> 2))
    enter = []
    for cy in range(6):                # finer parts here, 8 by 8, to know which side of a wall we are
        for cx in range(10):
            ps = [(x, y) for y in range(cy*8, cy*8+8, 2) for x in range(cx*8, cx*8+8, 2) if fr[4][y][x]] or [(cx*8+4, cy*8+4)]
            enter.append(min(range(M), key=lambda i: sum(math.dist(p, nodes[i]) if clear(p, nodes[i], 4) else 300 for p in ps)))
    # test drives: a dot that follows the tables, with the same rules as the cartridge
    ok = tot = 0; long = []
    for _ in range(4000):
        p = random.choice(spots); g = random.choice(spots); tot += 1; d0 = math.dist(p, g); node = None; trip = 0
        t = (g[0]//16, g[1]//16)
        for _ in range(60):
            if clear(p, g, 4): ok += 1; long.append((trip+math.dist(p, g))/max(d0, 10)); break
            if node is None:
                f = (4 if p[0] >= 80 else 0) | (8 if p[1] >= 48 else 0)
                q = flip(p, f); node = xor(enter[int(q[1]//8)*10+int(q[0]//8)], f)
            else:
                f = (node//N) << 2; tt = (9-t[0] if f & 4 else t[0], 5-t[1] if f & 8 else t[1])
                new = xor(hop[node % N][tt[1]*10+tt[0]], f)
                if new == node: node = None; p = min(spots, key=lambda s: math.dist(s, g) if clear(p, s, 4) else 1e9); continue
                node = new
            trip += math.dist(p, nodes[node]); p = nodes[node]
    print(f'{name}: turning points {ch}; {ok} of {tot} test drives arrive; trip {sum(long)/len(long):.2f} times the straight line')
    code = lambda i: i % N + 8*(i//N)
    return ch+[(0, 0)]*(6-N), [[code(i) for i in r] for r in hop], [code(i) for i in enter]

lines = ['; Made by tools/routes.py. Do not edit.', f'POINTS = {N}']
made = [solve(arena(0), 'harder', 6), solve(arena(2), 'easier', 4)]
byte = lambda v: '\t.byte ' + ','.join(str(a) for a in v)
lines += ['PointX', byte([c[0] for m in made for c in m[0]]), 'PointY', byte([c[1] for m in made for c in m[0]])]
lines += ['Enter'] + [byte(m[2]) for m in made]
rows = [row for m in made for row in m[1]]
lines += ['HopLo', '\t.byte ' + ','.join(f'#<(Hop+{i*60})' for i in range(len(rows))), 'HopHi', '\t.byte ' + ','.join(f'#>(Hop+{i*60})' for i in range(len(rows)))]
lines += ['Hop'] + [byte(row) for row in rows]
open(out, 'w').write('\n'.join(lines)+'\n')
