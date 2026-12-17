"""Make the pictures and words for the 8K cartridge's title screen.

  python3 title.py NAME OUT.inc

Words are 48 dots wide: twelve letters, each three dots wide and five high,
shown by the two sprites three times each.
"""
import sys
from name import FONT

out = ['; Made by tools/title.py. Do not edit.']
def table(label, values):
    out.append(label)
    for i in range(0, len(values), 16): out.append('\t.byte ' + ','.join(f'${v:02X}' for v in values[i:i+16]))
def page(n):                           # start a new page if n bytes would not fit in this one
    out.append(f'\tIF (* & $FF) + {n} > $100\n\talign 256\n\tENDIF')

# --- the name: one byte for each TV line, bottom line first ---
word = sys.argv[1].upper()
rows = ['.'.join(FONT[c][r] for c in word) for r in range(5)]
left = (40-len(rows[0]))//2
rows = [('.'*left + r).ljust(40, '.') for r in rows]
for half in (0, 20):
    for name in ('PF0', 'PF1', 'PF2'):
        v = []
        for r in rows[::-1]:
            h = r[half:half+20]
            if name == 'PF0': b = sum((h[i] == '#') << (4+i) for i in range(4))
            elif name == 'PF1': b = sum((h[4+i] == '#') << (7-i) for i in range(8))
            else: b = sum((h[12+i] == '#') << i for i in range(8))
            v += [b]*8
        page(40); table(f'{name}{"LR"[half//20]}', v)
page(40); table('NameCol', [c for c in (0x42, 0x44, 0x46, 0x36, 0x38, 0x28, 0x2A, 0x1A, 0x1C, 0x1E) for _ in range(4)])

# --- the strip the chase runs along, bottom line first ---
page(64)
ground = [0x20, 0x20, 0x22, 0x22, 0x22, 0x24, 0x24, 0x24, 0x26, 0x26]
dusk = [0x3A, 0x3A, 0x38, 0x38, 0x46, 0x46, 0x44, 0x44, 0x54, 0x54, 0x52, 0x52, 0x62, 0x62, 0x60, 0x60, 0x70, 0x70, 0x70, 0x00, 0x00, 0x00]
table('Dusk', ground+dusk)
sky = [0x9C, 0x9C, 0x9A, 0x9A, 0x9A, 0x98, 0x98, 0x98, 0x96, 0x96, 0x96, 0x94, 0x94, 0x94, 0x92, 0x92, 0x92, 0x90, 0x90, 0x90, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x00, 0x00, 0x00]
table('Sky', sky)

# --- our own little machines, from the side, heading right; two pictures of each ---
ART = {
 'Tank': (8, ["..XX.... ..XX....", "..XXXXXX ..XXXXXX", ".XXXX... .XXXX...", "XXXXXXX. XXXXXXX.", "XXXXXXXX XXXXXXXX", "X.X.X.XX XX.X.X.X", ".XXXXXX. .XXXXXX."]),
 'Plane': (9, ["XXXXXX.. XXXXXX..", "..X.X..X ..X.X...", "X.X.X..X X.X.X..X", "XXXXXXXX XXXXXXXX", ".XXXXX.X .XXXXX.X", "..XXXX.X ..XXXX..", "...X.X.. ...X.X.."]),
 'Jet': (9, ["X....... X.......", "XX...... XX......", "XXXXXX.. XXXXXX..", ".XXXXXXX XXXXXXXX", "..XXXX.. ..XXXX..", ".XXX.... .XXX....", ".X...... .X......"])}
for name, (low, art) in ART.items():
    for f in (0, 1):
        v = [0]*32
        for i, row in enumerate(art[::-1]):
            b = int(row.split()[f].replace('X', '1').replace('.', '0'), 2)
            v[low+2*i] = v[low+2*i+1] = b
        page(32); table(f'{name}{f}', v)
page(32); table('Nothing', [0]*32)
page(32); table('ShellRow', [2 if y in (18, 19) else 0 for y in range(32)])

# --- words ---
SMALL = {c: g for c, g in zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ', [
 '.#. #.# ### #.# #.#', '##. #.# ##. #.# ##.', '### #.. #.. #.. ###', '##. #.# #.# #.# ##.', '### #.. ##. #.. ###', '### #.. ##. #.. #..',
 '### #.. #.# #.# ###', '#.# #.# ### #.# #.#', '### .#. .#. .#. ###', '..# ..# ..# #.# ###', '#.# #.# ##. #.# #.#', '#.. #.. #.. #.. ###',
 '#.# ### ### #.# #.#', '##. #.# #.# #.# #.#', '### #.# #.# #.# ###', '### #.# ### #.. #..', '### #.# #.# ### ..#', '### #.# ##. #.# #.#',
 '### #.. ### ..# ###', '### .#. .#. .#. .#.', '#.# #.# #.# #.# ###', '#.# #.# #.# #.# .#.', '#.# #.# ### ### #.#', '#.# #.# .#. #.# #.#', '#.# #.# .#. .#. .#.', '### ..# .#. #.. ###'])}
SMALL |= {c: g for c, g in zip('0123456789 ', ['### #.# #.# #.# ###', '.#. ##. .#. .#. ###', '### ..# ### #.. ###', '### ..# ### ..# ###', '#.# #.# ### ..# ..#',
 '### #.. ### ..# ###', '### #.. ### #.# ###', '### ..# ..# ..# ..#', '### #.# ### #.# ###', '### #.# ### ..# ###', '... ... ... ... ...'])}
words = {}
def say(text):
    if text not in words: words[text] = len(words)
    return words[text]

KINDS = ['TANK', 'TANK PONG', 'GHOST TANK', 'GHOST PONG', 'BIPLANES', 'JETS']
OPEN, EASY, HARD, CLOUD, CLEAR = 'OPEN FIELD', 'EASY MAZE', 'HARD MAZE', 'CLOUDS', 'CLEAR SKY'
STEER, PLAIN, BOUNCE, BANK, GUNS = 'STEER SHOTS', 'PLAIN SHOTS', 'BOUNCE SHOTS', 'BANK SHOTS', 'MACHINE GUNS'
ONE, TWOS, THREE, BOMBER = 'TWO PLAYERS', '2 VS 2', '1 VS 3', 'BOMBER VS 3'
GAMES = [                              # kind, field, shells, sides (planes only)
 (0, OPEN, STEER), (0, EASY, STEER), (0, EASY, PLAIN), (0, HARD, STEER), (0, HARD, PLAIN),
 (1, EASY, BOUNCE), (1, HARD, BOUNCE), (1, OPEN, BANK), (1, EASY, BANK),
 (2, OPEN, STEER), (2, EASY, STEER), (3, EASY, BOUNCE), (3, OPEN, BANK), (3, EASY, BANK),
 (4, CLOUD, STEER, ONE), (4, CLOUD, PLAIN, ONE), (4, CLOUD, GUNS, ONE), (4, CLEAR, GUNS, ONE), (4, CLEAR, STEER, TWOS), (4, CLEAR, PLAIN, BOMBER),
 (5, CLOUD, STEER, ONE), (5, CLOUD, PLAIN, ONE), (5, CLEAR, STEER, ONE), (5, CLEAR, PLAIN, ONE), (5, CLOUD, STEER, TWOS), (5, CLEAR, STEER, THREE), (5, CLEAR, PLAIN, TWOS)]
assert len(GAMES) == 27
RIVALS = [ONE, 'EASY RIVAL', 'NORMAL RIVAL', 'HARD RIVAL']
table('KindWord', [say(k) for k in KINDS]); table('RivalWord', [say(r) for r in RIVALS])
table('GameKind', [g[0] for g in GAMES])
table('FieldWord', [say(g[1]) for g in GAMES]); table('ShotWord', [say(g[2]) for g in GAMES])
table('SideWord', [say(g[3]) if len(g) > 3 else 0 for g in GAMES])
table('GameWord', [say(f'GAME {n}') for n in range(1, 28)])
table('FirstOf', [min(i for i, g in enumerate(GAMES) if g[0] == k) for k in range(6)])
table('InTens', [int(str(n), 16) for n in range(27)])
for extra in ('STEER BOUNCE', 'STEER BANK', 'STEER GUNS'): say(extra)      # only a mixed game has these (see page/games.js)
out.append(f'HINT\t= {say("FIRE STARTS")}')
labels = [f'W{i}' for i in range(len(words))]
for half, sign in (('WordLo', '<'), ('WordHi', '>')):
    out.append(half)
    for i in range(0, len(labels), 12): out.append('\t.byte ' + ','.join(f'#{sign}{l}' for l in labels[i:i+12]))
for text, i in words.items():
    assert len(text) <= 12, text
    pic = ['.'.join(SMALL[c].split()[r] for c in text) for r in range(5)]
    pad = (48-len(pic[0]))//2
    pic = [('.'*pad + p).ljust(48, '.') for p in pic][::-1]
    page(30); out.append(f'W{i}\t; {text}')
    for col in range(6): out.append('\t.byte ' + ','.join(f'${int(p[col*8:col*8+8].replace("#", "1").replace(".", "0"), 2):02X}' for p in pic))
open(sys.argv[2], 'w').write('\n'.join(out)+'\n')
