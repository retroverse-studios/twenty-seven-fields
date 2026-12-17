#!/usr/bin/env python3
"""Draws the country on the landing page: twenty-seven fields from the air, in
the console's own colours and wide dots. It is a drawing of the idea and not a
picture of a game.

    python3 tools/country.py site/assets/country.png
"""
import random
import sys
from PIL import Image

W, H, CW, CH = 200, 88, 8, 6
GRASS = [((0x68, 0x8a, 0x3a), (0x5c, 0x7c, 0x32)), ((0x86, 0x9c, 0x46), (0x78, 0x8e, 0x3c)), ((0xa8, 0xa8, 0x50), (0x9a, 0x9a, 0x44)),
         ((0xd0, 0xb0, 0x58), (0xc2, 0xa0, 0x4a)), ((0xb0, 0x80, 0x48), (0xa0, 0x72, 0x3e)), ((0x4e, 0x7a, 0x44), (0x44, 0x6c, 0x3a))]
HEDGE, ROAD, WATER, DEEP, ROOF, WALL = (0x24, 0x44, 0x28), (0xec, 0xe0, 0xb0), (0x4a, 0x86, 0xb8), (0x3c, 0x72, 0xa4), (0xb8, 0x48, 0x30), (0xf0, 0xe4, 0xc8)
TANK = ["..###...", "..#####.", ".#####..", "########", "########", ".######."]


def main():
    rnd = random.Random(27)
    # twenty-seven seeds, well apart, none in a row
    seeds = []
    while len(seeds) < 27:
        best = max(((rnd.uniform(2, W - 2), rnd.uniform(2, H - 2)) for _ in range(14)),
                   key=lambda p: min([((p[0] - x) ** 2 + (1.5 * (p[1] - y)) ** 2) for x, y in seeds] or [0]))
        seeds.append(best)
    near = [[min(range(27), key=lambda i: abs(x - seeds[i][0]) ** 1.7 + abs(1.5 * (y - seeds[i][1])) ** 1.7) for x in range(W)] for y in range(H)]
    assert len({i for row in near for i in row}) == 27
    tint = {}
    for i in range(27):                                  # no two neighbours alike
        beside = {near[y][x + 1] for y in range(H) for x in range(W - 1) if near[y][x] == i} | {near[y + 1][x] for y in range(H - 1) for x in range(W) if near[y][x] == i}
        beside |= {near[y][x] for y in range(H) for x in range(W - 1) if near[y][x + 1] == i} | {near[y][x] for y in range(H - 1) for x in range(W) if near[y + 1][x] == i}
        free = [c for c in range(6) if c not in {tint.get(b) for b in beside}] or list(range(6))
        tint[i] = rnd.choice(free)
    px = [[GRASS[tint[near[y][x]]][(y // 2) % 2] for x in range(W)] for y in range(H)]
    for y in range(H):
        for x in range(W):
            if (x and near[y][x] != near[y][x - 1]) or (y and near[y][x] != near[y - 1][x]):
                if (x * 7 + y * 13) % 23 > 1:            # a hedge, with gaps
                    px[y][x] = HEDGE
    c = 132.0
    for y in range(H):                                   # the river
        c += rnd.choice([-1.5, -1, -.5, 0, .5, 1]) - .25
        for x in range(int(c) - 3, int(c) + 4):
            px[y][x % W] = DEEP if abs(x - int(c)) < 2 else WATER
    r = 58.0
    for x in range(W):                                   # the road, over the river by a bridge
        r += rnd.choice([-.5, 0, 0, .5]) - (.12 if x > 90 else -.05)
        for y in (int(r), int(r) + 1):
            px[y][x] = ROAD
    for k in range(16):                                  # a small town by the bridge
        hx, hy = 146 + (k % 6) * 6 + rnd.randint(0, 1), int(r) - 11 + (k // 6) * 5 + 14
        if hy < H - 3:
            for y in range(3):
                for x in range(4):
                    px[hy + y][hx + x] = ROOF if y < 2 else WALL

    def tank(tx, ty, colour, flip):
        for y, row in enumerate(TANK):
            for x, ch in enumerate(row[::-1] if flip else row):
                if ch == "#":
                    px[ty + y][tx + x] = colour
    tank(92, 24, (0xb0, 0x20, 0x20), False)
    tank(166, 16, (0x20, 0x28, 0x98), True)
    im = Image.new("RGB", (W, H))
    im.putdata([p for row in px for p in row])
    im.resize((W * CW, H * CH), Image.NEAREST).quantize(64).save(sys.argv[1], optimize=True)


main()
