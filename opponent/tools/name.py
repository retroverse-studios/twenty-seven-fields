"""Draw the cartridge's name as playfield blocks.

  python3 name.py WORD OUT.inc

The word is up to six letters, five blocks high. The program shows the two
halves of the screen separately, so it need not be the same on both sides.
"""
import sys
LETTERS = '''
.###. ####. .#### ####. ##### ##### .#### #...# ### ...## #...# #.... #...# #...# .###. ####. .###. ####. .#### ##### #...# #...# #...# #...# #...# #####
#...# #...# #.... #...# #.... #.... #.... #...# .#. ....# #..#. #.... ##.## ##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# .#.#. .#.#. ...#.
##### ####. #.... #...# ####. ####. #..## ##### .#. ....# ###.. #.... #.#.# #.#.# #...# ####. #...# ####. .###. ..#.. #...# #...# #.#.# ..#.. ..#.. ..#..
#...# #...# #.... #...# #.... #.... #...# #...# .#. #...# #..#. #.... #...# #..## #...# #.... #..#. #..#. ....# ..#.. #...# .#.#. ##.## .#.#. ..#.. .#...
#...# ####. .#### ####. ##### #.... .###. #...# ### .###. #...# ##### #...# #...# .###. #.... .##.# #...# ####. ..#.. .###. ..#.. #...# #...# ..#.. #####
'''.strip().split('\n')
FONT = {chr(65+i): [row.split()[i] for row in LETTERS] for i in range(26)}
def main():
    word = sys.argv[1].upper()
    rows = ['.'.join(FONT[c][r] for c in word) for r in range(5)]
    wide = len(rows[0])
    if wide > 40: sys.exit(f'{word} is {wide} blocks wide and 40 fit.')
    left = (40-wide)//2
    rows = [('.'*left + r).ljust(40, '.') for r in rows]
    out = [f'; Made by tools/name.py: {word}. Bottom row first. Do not edit.', 'NameG']
    for half in (0, 20):
        for name in ('PF0', 'PF1', 'PF2'):
            v = []
            for r in rows[::-1]:
                h = r[half:half+20]
                if name == 'PF0': b = sum((h[i] == '#') << (4+i) for i in range(4))
                elif name == 'PF1': b = sum((h[4+i] == '#') << (7-i) for i in range(8))
                else: b = sum((h[12+i] == '#') << i for i in range(8))
                v.append(f'${b:02X}')
            out.append('\t.byte ' + ','.join(v))
    open(sys.argv[2], 'w').write('\n'.join(out)+'\n')

    # the kinds of game, in small letters: five blocks high, three wide
    SMALL = dict(zip('TANKPOGLEJHS', zip(*[row.split() for row in """
### .#. ##. #.# ### ### ### #.. ### ..# #.# ###
.#. #.# #.# #.# #.# #.# #.. #.. #.. ..# #.# #..
.#. ### #.# ##. ### #.# #.# #.. ##. ..# ### ###
.#. #.# #.# #.# #.. #.# #.# #.. #.. #.# #.# ..#
.#. #.# #.# #.# #.. ### ### ### ### ### #.# ###
""".strip().split('\n')])))
    KINDS = ['TANK', 'PLANE', 'JET', 'PONG', 'GHOST']          # in the order menu.inc expects
    cols = [[], [], []]
    for k in KINDS:
        for r in range(4, -1, -1):
            bits = '.'.join(SMALL[c][r] for c in k)
            pad = (19-len(bits))//2
            bits = ('.'*pad + bits).ljust(20, '.')             # blocks 12 to 31 of the screen's 40
            cols[0].append(sum((bits[i] == '#') << i for i in range(8)))
            cols[1].append(sum((bits[8+i] == '#') << (4+i) for i in range(4)))
            cols[2].append(sum((bits[12+i] == '#') << (7-i) for i in range(8)))
    with open(sys.argv[2], 'a') as f:
        for n, c in zip('ABC', cols): f.write(f'Kind{n}\n\t.byte ' + ','.join(f'${v:02X}' for v in c) + '\n')

if __name__ == '__main__': main()
