#!/usr/bin/env python3
"""Draws the three machines on the landing page as small one-colour pictures.

    python3 tools/pictures.py site/assets
"""
import sys
from PIL import Image

MACHINES = {
    "tank": ((0xfc, 0xe0, 0x60), ["................", "......####......", ".....##########.", ".....######.....", "..############..", ".##############.", "################", "##.##.##.##.##.#", ".##############."]),
    "helicopter": ((0xf0, 0x98, 0x60), [".##############.", ".......##.......", ".....######.....", "##..########....", "#############...", "##..##########..", ".....########...", "......#..#......", "....#########..."]),
    "plane": ((0x90, 0xcc, 0xf0), ["....########....", ".....#....#.....", "#....#....#....#", "##..##########.#", "################", ".#############.#", "....########...#", "......#..#......", ".....##..##....."]),
}
for name, (colour, rows) in MACHINES.items():
    im = Image.new("RGBA", (16, len(rows)))
    im.putdata([(*colour, 255) if c == "#" else (0, 0, 0, 0) for r in rows for c in r])
    im.resize((16 * 16, len(rows) * 12), Image.NEAREST).save(f"{sys.argv[1]}/{name}.png", optimize=True)
