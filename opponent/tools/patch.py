"""Join the player's own 2K ROM and our part into a 4K cartridge, or an 8K one
with the title screen in a bank of its own.

  python3 patch.py THEIR.bin opponent.bin opponent.sym OUT.bin [title.bin]

It changes four places (six with the small menu) in the original, and stops if any of them is not what
it expects.
"""
import re, sys
rom = bytearray(open(sys.argv[1], 'rb').read()); ours = open(sys.argv[2], 'rb').read()
if len(rom) == 4096 and rom[:2048] == rom[2048:]: rom = rom[:2048]
if len(rom) != 2048: sys.exit('That ROM is not 2K.')
sym = {m[1]: int(m[2], 16) for m in re.finditer(r'^(\w+)\s+([0-9a-f]{4})', open(sys.argv[3]).read(), re.M)}
jsr = lambda n: bytes([0x20, sym[n] & 255, sym[n] >> 8])
def change(at, old, new):
    old = old.split(); now = rom[at-0xF000:at-0xF000+len(old)]
    if any(o != '??' and int(o, 16) != n for o, n in zip(old, now)): sys.exit(f'This ROM is not the one expected: at ${at:04X} it has {now.hex(" ")}.')
    assert len(new) == len(old); rom[at-0xF000:at-0xF000+len(old)] = new
change(0xF029, '20 f2 f1', jsr('Frame'))
change(0xF27C, '95 20 29 0f', jsr('MoveHook') + b'\xEA')
change(0xF313, 'ad ?? ??', jsr('PadHook'))
change(0xF3B7, '24 88 10 04 b5 ?? 10 37', jsr('TrigHook') + bytes([0x10, 0x3A, 0xEA, 0xEA, 0xEA]))
if 'NameHook' in sym:                                   # the small menu: its start, and its name
    change(0xF011, '20 a3 f1', jsr('Boot'))
    change(0xF0D3, 'a9 05 85 0a', jsr('NameHook') + b'\xEA')
assert len(ours) == 2048
first = open(sys.argv[5], 'rb').read() if len(sys.argv) > 5 else b''
assert len(first) in (0, 4096)
open(sys.argv[4], 'wb').write(first+bytes(rom)+ours)
print('Made', sys.argv[4])
