# The open world, so far

A game of our own, inspired by *Combat* (Atari, 1977) and carrying on from it. It has none of *Combat*'s code or pictures in it, and needs no ROM.

The first drive ([`../first-drive/`](../first-drive/README.md)) grown into the cartridge the game will be built on, with the first errand in it. Not a finished game: nine places out of many, one errand and no ending.

![The mender in the town, the mender aboard, the bridge open at the ford, and Cross Field with its new way in](../docs/img/open-world.png)

## Play

[`MANUAL.md`](../MANUAL.md) is the player's manual. These are notes for whoever is working on the game.

```
make run     play it in Stella
make check   drive it with no window
```

| Control | In Stella |
| --- | --- |
| Turn left and right, drive, back up | Arrow keys |
| Fire, when the rival is there. Open and close the map, when it is not | Space |
| Start, at the title | Space |
| Back to the title | Hold Space as the map opens, about two and a half seconds |
| Back to the title (RESET) | F2 (Fn+F2 on a Mac laptop) |

The fields, the bell, the shields and the map work as in the first drive.

## The errand

There is no bridge at the ford. The person there says to fetch the mender, who is in the town and wants a lift. Drive up close and he climbs in. Your tank turns a lighter red while he is aboard.

He hangs on through one hit. At the second he gets out and goes home. Every way from the town to the ford crosses at least one field that is fought over, so you can run for it, or win the field first and cross while it is quiet. That is the test: **is winning a field worth it when you have something to do with the quiet?**

Take him to the bottom of the ford, across the river. The bridge opens a way into Cross Field, and it stays open when the bell rings.

## The cartridge

32K, the F4SC kind that *Dot & Dash* uses, with 128 bytes of extra memory and no ARM chip. Stella reads it as F4SC.

- **First 4K:** the picture and the rules. About 850 bytes free.
- **Second 4K:** the words and the map. About 2,400 free.
- **Third 4K:** the places, 110 bytes each. Twenty-four more would fit, which is more than the twenty-seven fields need.
- **Fourth 4K:** the title, drawn by `tools/title.py`. About 2,800 free. It has the memory to itself while it is up, and one byte is used to time the button in the game.
- **The other four** are empty.

Going into a place copies it to the extra memory, and the picture and the hedges are read from there. So a place can change while you play: the bridge is two bytes.

## What has been checked

By `tools/check.mjs`, in an emulator with no window: everything the first drive checks, and the errand from start to finish. The mender climbs in, hangs on through one hit, gets out at the second, is back in the town, stays aboard from place to place, and opens the bridge. The bridge works both ways and outlasts the bell. RESET, then fire, puts it all back. So is the title: fire starts a game, holding the button warns and then goes back, letting go calls it off, and winning a field with the button held down does neither. Every frame is 262 lines.

`node tools/runs.mjs` measures running against fighting. A scripted driver takes the mender across each field 24 times. This is how often he arrived, on 2026-12-29:

| Road | Running | Winning first |
| --- | --- | --- |
| Town to the ford by North Field | 11 | 18 |
| Farm to the ford by Mill Field | 22 | 24 |
| Town to the farm by Cross Field | 0 | 19 |

## Not in it yet

The helicopter, the plane, more places, what the wreck leads to, and saving.
