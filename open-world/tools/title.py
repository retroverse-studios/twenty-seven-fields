#!/usr/bin/env python3
"""Draws the title screen, as tables for the cartridge.

    python3 tools/title.py build

The name, the bell between two tanks, and a country of exactly twenty-seven
fields: nine in the far row, then seven, five, three and three.
"""
import sys
from country import table, words

# five dots wide, seven high; a few are wider or narrower
BIG = {
    "T": "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
    "W": "#.....# #.....# #.....# #..#..# #..#..# #.#.#.# .#...#.",
    "E": "##### #.... #.... ####. #.... #.... #####",
    "N": "#...# ##..# ##..# #.#.# #..## #..## #...#",
    "Y": "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..",
    "S": ".#### #.... #.... .###. ....# ....# ####.",
    "V": "#...# #...# #...# #...# .#.#. .#.#. ..#..",
    "F": "##### #.... #.... ####. #.... #.... #....",
    "I": "### .#. .#. .#. .#. .#. ###",
    "L": "#.... #.... #.... #.... #.... #.... #####",
    "D": "####. #...# #...# #...# #...# #...# ####.",
    "-": "... ... ... ### ... ... ...",
}
# the bottom row stands on the horizon
TANK = "........ ........ ........ ........ ..###... ..###### ..###... .######. ######## #.#.#.## ######## .######."      # from the side, facing right
BELL = "...##... ..####.. .######. .######. .######. .######. .######. .######. ######## ######## ...##... ........"
# rows of fields, the far one first: lines high, lines of hedge above, the two colours, how wide each field
# is out from the left edge (the last is half of the middle one)
FIELDS = [
    (5, 1, 0xC8, 0xE8, (4, 4, 5, 5, 2)),
    (7, 1, 0x1A, 0xC6, (6, 6, 5, 3)),
    (9, 2, 0xD8, 0xF6, (8, 8, 4)),
    (14, 2, 0xE8, 0xC6, (12, 8)),
    (21, 2, 0xC8, 0x1A, (9, 11)),
]


def line(word):
    return [".".join(BIG[ch].split()[r] for ch in word) for r in range(7)]


def bits(s):
    return int(s.replace("#", "1").replace(".", "0"), 2)


def main():
    assert sum(2 * len(f[4]) - 1 for f in FIELDS) == 27 and all(sum(f[4]) == 20 for f in FIELDS)
    out = ["; made by tools/title.py\n\talign 256\n"]
    for name in ("TWENTY-", "SEVEN"):                    # the players, six copies side by side
        rows = [r.center(48, ".") for r in line(name)]
        out.append(table("T_" + name.strip("-"), [bits(rows[r][c * 8:c * 8 + 8]) for c in range(6) for r in reversed(range(7))], 7))
    out.append(table("T_FIRE", words("PRESS FIRE"), 5))
    rows = [("...." + r).ljust(40, ".") for r in line("FIELDS")]
    assert all(len(r) == 40 for r in rows)
    back = lambda s: s[::-1]
    for name, a, turn in (("F1L", 4, 0), ("F2L", 12, 1), ("F0R", 16, 1), ("F1R", 24, 0), ("F2R", 32, 1)):
        out.append(table(name, [bits(back(r[a:a + 8]) if turn else r[a:a + 8]) & (0xF0 if name == "F0R" else 0xFF) for r in rows]))
    out.append(table("SideTank", [bits(r) for r in reversed(TANK.split())]))
    out.append(table("Bell", [bits(r) for r in reversed(BELL.split())]))
    pf = []
    for f in FIELDS:
        s = "".join(".#"[k & 1] * w for k, w in enumerate(f[4]))
        pf.append((bits(back(s[:4]) + "...."), bits(s[4:12]), bits(back(s[12:]))))
    out += [table(f"P{k}", [p[k] for p in pf]) for k in range(3)]
    out += [table(n, [f[k] for f in FIELDS]) for k, n in ((0, "High"), (1, "Hedge"), (2, "ColA"), (3, "ColB"))]
    open(sys.argv[1] + "/title.inc", "w").write("".join(out))


main()
