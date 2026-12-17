#!/usr/bin/env python3
"""Makes site/assets/arcade.gif and duel.png from the 8K cartridge, played by a
script. Run from the top of the repo, after `make` in opponent/.
"""
import json
import subprocess
import tempfile
from PIL import Image

with tempfile.TemporaryDirectory() as d:
    subprocess.run(["node", "tools/record.mjs", d], cwd="opponent", check=True)
    m = json.load(open(d + "/raw.json"))
    raw = open(d + "/raw.bin", "rb").read()
size = m["W"] * m["H"] * 4
frames = [Image.frombytes("RGBA", (m["W"], m["H"]), raw[i * size:(i + 1) * size]).convert("RGB") for i in range(m["n"])]
a, b = [m["start"] + c // 4 for c in m["cut"]]
frames = frames[:m["start"] - 4] + frames[a:b]           # the title, then the exchange of hits
colours = Image.new("RGB", (m["W"] * 8, m["H"]))
for i in range(8):
    colours.paste(frames[i * (len(frames) - 1) // 7], (i * m["W"], 0))
colours = colours.quantize(128)
big = [f.quantize(palette=colours, dither=0).resize((640, 424), Image.NEAREST) for f in frames]
big[0].save("site/assets/arcade.gif", save_all=True, append_images=big[1:], duration=70, loop=0, optimize=True)
frames[-60].resize((640, 424), Image.NEAREST).save("site/assets/duel.png", optimize=True)
