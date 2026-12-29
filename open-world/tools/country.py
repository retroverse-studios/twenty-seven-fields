#!/usr/bin/env python3
"""Draws the nine places, the tanks and the words, as tables for the cartridge.

    python3 tools/country.py build

A place is 40 blocks by 22. The machine mirrors the left half to make the
right, except the last four blocks at each side, which can differ: that is what
lets a place have a way out on one side only. A gap in one place always meets a
gap in the next, and the tool stops if a place cannot be reached.
"""
import math
import sys

GREEN, GOLD, RED, BLUE, GREY, DARK = 0xC4, 0x18, 0x36, 0x86, 0x06, 0xB2
# name, ground, hedge, kind (1 a field that is fought over, 2 the same but misty), blocks: (left, top, right, bottom, colour)
PLACES = [
    ("MILL FIELD", 0x2C, GREEN, 1, [(6, 4, 9, 5), (6, 6, 6, 9), (13, 9, 15, 12), (6, 15, 9, 16)]),
    ("THE FORD", 0xCA, BLUE, 0, [(1, 10, 15, 12)]),
    ("NORTH FIELD", 0xEA, GREEN, 1, [(4, 5, 12, 5), (12, 6, 12, 9), (8, 12, 8, 17), (14, 14, 19, 14)]),
    ("THE FARM", 0xDA, DARK, 0, [(8, 4, 12, 7, RED), (13, 13, 13, 17)]),
    ("CROSS FIELD", 0x18, GREEN, 1, [(7, 6, 11, 6), (17, 9, 19, 12), (7, 15, 11, 15)]),
    ("THE TOWN", 0x0C, GREY, 0, [(8, 9, 10, 11, RED), (12, 9, 14, 11, RED), (8, 14, 10, 16, RED), (12, 14, 14, 16, RED), (12, 3, 14, 5, RED)]),
    ("THE DEPOT", 0x28, DARK, 0, [(13, 4, 19, 7, GREY), (6, 10, 6, 13)]),
    ("SOUTH FIELD", 0xDC, GREEN, 1, [(7, 7, 7, 13), (12, 5, 15, 5), (12, 16, 19, 16)]),
    ("THE MARSH", 0xB8, 0xB4, 2, [(5, 6, 6, 7), (12, 11, 13, 12), (6, 15, 7, 16)]),
]
# the ways through: between a place and the one to its right (rows), and the one below ("C" centre, "P" a pair)
ACROSS = {0: (4, 8), 1: (2, 6), 3: (9, 13), 4: (2, 6), 6: (14, 18)}
DOWN = {0: "C", 3: "P", 4: "C", 2: "C", 5: "C"}
GAP = {"C": range(16, 20), "P": range(6, 10)}
WORDS = ["FIELD QUIET", "THE BELL", "WAIT FOR IT", "BURNT OUT", "GRASS IN IT", "NOBODY DIES", "IT GOES ON", "NO BRIDGE", "FETCH MENDER", "LIFT PLEASE", "TO THE FORD", "WITH MENDER", "HE GOT OUT", "BRIDGE OPEN", "HOLD ON", "TO THE TITLE"]
ROWS = 22
FONT = {
    "A": ".#. #.# ### #.# #.#",
    "B": "##. #.# ##. #.# ##.",
    "C": ".## #.. #.. #.. .##",
    "D": "##. #.# #.# #.# ##.",
    "E": "### #.. ##. #.. ###",
    "F": "### #.. ##. #.. #..",
    "G": ".## #.. #.# #.# .##",
    "H": "#.# #.# ### #.# #.#",
    "I": "### .#. .#. .#. ###",
    "J": "..# ..# ..# #.# .#.",
    "K": "#.# #.# ##. #.# #.#",
    "L": "#.. #.. #.. #.. ###",
    "M": "#.# ### ### #.# #.#",
    "N": "##. #.# #.# #.# #.#",
    "O": "### #.# #.# #.# ###",
    "P": "##. #.# ##. #.. #..",
    "Q": "### #.# #.# ### ..#",
    "R": "##. #.# ##. #.# #.#",
    "S": ".## #.. .#. ..# ##.",
    "T": "### .#. .#. .#. .#.",
    "U": "#.# #.# #.# #.# ###",
    "V": "#.# #.# #.# #.# .#.",
    "W": "#.# #.# ### ### #.#",
    "X": "#.# #.# .#. #.# #.#",
    "Y": "#.# #.# .#. .#. .#.",
    "Z": "### ..# .#. #.. ###",
    " ": "... ... ... ... ...",
}
FONT = {k: v.replace(" ", "") for k, v in FONT.items()}


def place(i):
    name, ground, hedge, kind, blocks = PLACES[i]
    g = [[0] * 40 for _ in range(ROWS)]
    col = [hedge] * ROWS
    for r in range(ROWS):
        g[r][0] = g[r][39] = 1
    for c in range(40):
        g[0][c] = g[ROWS - 1][c] = 1
    for b in blocks:
        x0, y0, x1, y1 = b[:4]
        for r in range(y0, y1 + 1):
            for c in range(x0, x1 + 1):
                g[r][c] = g[r][39 - c] = 1
            if len(b) == 5:
                assert x0 >= 8, f"{name}: a coloured block too near the edge"
                col[r] = b[4]
    if i in ACROSS:
        for r in range(ACROSS[i][0], ACROSS[i][1] + 1):
            g[r][39] = 0
    if i % 3 and i - 1 in ACROSS:
        for r in range(ACROSS[i - 1][0], ACROSS[i - 1][1] + 1):
            g[r][0] = 0
    for key, row in ((i, ROWS - 1), (i - 3, 0)):
        if key in DOWN:
            for c in GAP[DOWN[key]]:
                g[row][c] = g[row][39 - c] = 0
    return g, col


def check(grids):
    """Drives everywhere a tank fits, from the depot, and needs all nine."""
    solid = [[grids[(r // 22) * 3 + c // 40][r % 22][c % 40] for c in range(120)] for r in range(66)]
    free = lambda c, r: 0 <= c <= 118 and 0 <= r <= 64 and not any(solid[r + b][c + a] for a in (0, 1) for b in (0, 1))
    start = (19, 44 + 14)
    assert free(*start), "the start is in a wall"
    seen, todo = {start}, [start]
    while todo:
        c, r = todo.pop()
        for n in ((c + 1, r), (c - 1, r), (c, r + 1), (c, r - 1)):
            if n not in seen and free(*n):
                seen.add(n)
                todo.append(n)
    got = {(r // 22) * 3 + c // 40 for c, r in seen}
    assert got == set(range(9)), f"cannot reach {set(range(9)) - got}"
    for i, p in enumerate(PLACES):                       # where a rival can come in
        if p[3]:
            for x in (16, 136):
                assert all(not grids[i][(SPOT[i] + dy) // 4][(x + dx) // 4] for dx in (0, 7) for dy in (0, 7)), f"{p[0]}: no room at {x}"


SPOT = [24, 0, 24, 0, 44, 0, 0, 64, 40]                  # how far down each field a rival comes in


# our own tank, pointing up and then in four steps of a sixteenth of a circle to the right
TANKS = [
    "...##... ...##... ##.##.## ######## ######## ######## ##.##.## ##....##",
    "....##.. .##.##.. .####.## #######. ######## .####### ###.###. ....##..",
    "...#..## ..##.##. .#####.. ######.# .####### ..#####. ...###.. ....#...",
    "..##.... .####... #####.## .####### ..#####. .####... ..#####. ....##..",
    "######.. ######.. ..####.. ..###### ..###### ..####.. ######.. ######..",
]


def tank(turn):
    return [int(r.replace("#", "1").replace(".", "0"), 2) for r in TANKS[turn].split()]


def words(w):
    assert len(w) <= 12, w
    w = w.center(12)
    rows = ["".join(FONT[ch][r * 3:r * 3 + 3] + "." for ch in w) for r in range(5)]
    return [int(rows[r][c * 8:c * 8 + 8].replace("#", "1").replace(".", "0"), 2) for c in range(6) for r in reversed(range(5))]


def table(name, v, per=16):
    return f"{name}\n" + "".join("\t.byte " + ",".join(f"${b & 255:02x}" for b in v[i:i + per]) + "\n" for i in range(0, len(v), per))


def main():
    assert all(len(f) == 15 for f in FONT.values())
    grids, cols = zip(*(place(i) for i in range(9)))
    check(grids)
    bit = lambda cells, order: sum(cells[c] << b for c, b in order)
    low = [(c, 4 + c) for c in range(4)]
    head = "; made by tools/country.py\n"
    out = [head]
    for i, g in enumerate(grids):                        # a place is its five columns of 22, one after another
        out.append(table(f"Place{i}", [bit(r, low) for r in g] + [bit(r, [(c, 11 - c) for c in range(4, 12)]) for r in g]
                         + [bit(r, [(c, c - 12) for c in range(12, 20)]) for r in g] + [bit(r, [(39 - c, 4 + c) for c in range(4)]) for r in g] + cols[i], 22))
    out.append("PlaceLo\n" + "".join(f"\t.byte <Place{i}\n" for i in range(9)) + "PlaceHi\n" + "".join(f"\t.byte >Place{i}\n" for i in range(9)))
    open(sys.argv[1] + "/places.inc", "w").write("".join(out))
    sin = [math.sin(d * math.pi / 8) for d in range(16)]
    pics = [tank(d) for d in range(5)]
    pics += [list(reversed(pics[8 - d])) for d in range(5, 9)]
    open(sys.argv[1] + "/small.inc", "w").write(
        head + table("Tanks", [b for p in pics for b in reversed(p)], 8)
        + "Person\t.byte $28,$28,$38,$7C,$BA,$38,$10,$38\nWreck\t.byte $C9,$7E,$FD,$BE,$7C,$5A,$21,$48\n"
        + table("Mask", [1 << (4 + c) if c < 4 else 1 << (11 - c) if c < 12 else 1 << (c - 12) for c in list(range(20)) + list(range(19, -1, -1))])
        + table("DirX", [round(76 * s) for s in sin]) + table("DirY", [round(-61 * math.sin(d * math.pi / 8 + math.pi / 2)) for d in range(16)])
        + table("Ground", [p[1] for p in PLACES]) + table("Kind", [p[3] for p in PLACES]) + table("Spot", SPOT) + table("Edge", [p[2] for p in PLACES])
        + '\t.include "small1.inc"\n\t.include "small2.inc"\n')
    out = []
    every = [p[0] for p in PLACES] + WORDS
    for k, w in enumerate(every):
        if k % 8 == 0:
            out.append("\talign 256\n")
        out.append(table(f"Say{k}", words(w)))
    out.append("SayLo\n" + "".join(f"\t.byte <Say{k}\n" for k in range(len(every))))
    out.append("SayHi\n" + "".join(f"\t.byte >Say{k}\n" for k in range(len(every))))
    out.append("".join(f"W_{w.replace(' ', '_')} = {9 + k}\n" for k, w in enumerate(WORDS)))
    open(sys.argv[1] + "/words.inc", "w").write("; made by tools/country.py\n" + "".join(out))
    if len(sys.argv) > 2:
        for y in range(8):
            print("  ".join(f"{p[y]:08b}".replace("0", ".").replace("1", "#") for p in pics[:5]))


if __name__ == "__main__":
    main()
