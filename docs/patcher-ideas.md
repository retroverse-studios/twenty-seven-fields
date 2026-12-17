# Ideas for the patcher

Michael's question, 2026-12-17: other people have changed *Combat* over the years. Could the patch page offer their changes as options too, with acknowledgement? Drawing your own fields and mixing your own games are done. The patcher has a box under its buttons that says what was looked at, what was used and what was left out.

## What exists

From AtariAge's hack pages, read on 2026-12-17.

| Hack | By | Year | What it changes |
| --- | --- | --- | --- |
| Combat Redux | Zach Matley | 2004 | 28 new playfields, chosen in a public contest. Each has a named designer |
| Combat Plus | Pixellated Ghost | 2003 | 35 games, with mixes of the rules such as shells that both steer and bounce |
| Red vs. Blue 2600 Wars | mojofltr | 2004 | Finer mazes and smaller tanks, with an early version of the Combat AI code |
| Holiday Combat | Zach Matley | 2003 | Three seasonal screens for the plane games |
| Combat Rock | Paul Slocum | 2002 | Plays "Rock the Casbah" |
| Ace | Manuel Rotschkar | 2003 | An older arcade game, built from *Combat*'s source, for driving controllers |
| Crazy Combat | Krytol | not checked | Listed, page not read |

There is also an *All Terrain Combat* thread on the forum, which could not be read. The list may not be complete.

## What stands in the way

- **Permission.** None of the pages read says others may reuse the work. Credit is not permission, so we ask first. Redux also has the playfield designers to ask.
- **They are offered as whole ROMs.** Those files contain Atari's program, so the page cannot carry them. It would need only the author's own part.
- **They may not combine.** Each changes the program in its own places, and ours has one byte left in the 4K cartridge. Two changes to the same spot cannot both go in. Most would need the 8K cartridge.
- **Combat Rock** uses a published song, which needs the songwriters' permission as well. Leave it out.

## The line we keep to

An idea is free to use: new mazes, mixed rules, more games. We say who did it first. Someone's own work is not free to use: their code, their drawings of the fields, their sound. That holds even if their file has Atari's program in it and they had no permission for that either.

So we work only from the public descriptions and do not open the hacks' files. Then there is no question of where ours came from, and this repo shows how each part was made.

## What could be done

1. **Draw your own fields. Done, 2026-12-17.** Two mazes and the clouds, drawn on the page's television. A drawing takes the place of the original's own bytes, so it fits the 4K cartridge as well as the 8K one. The computer's routes are worked out again in the page.
2. **Mix your own game. Done, 2026-12-17.** Choose the machines, the field, the shells, whether tanks can be seen, and how many planes a side. *Combat* keeps each game's rules in one byte, so this takes no room. It allows mixes the original never used, such as shells that steer and bounce. Combat Plus did this first, and is credited for the idea. The list stays at 27.
3. **Combat Redux's fields, if Zach Matley and the designers agree.** They would be drawings with a name beside each. Ask first.
4. **A list of the others**, with links to their own pages.

Leave out Combat Rock's song, and the hacks that are whole other games.

## What can be drawn

| | Games | How much |
| --- | --- | --- |
| Maze 1 | 4, 5, 7 | A quarter of the field, which the console mirrors. The edge, the strip beside it and the starting places are fixed |
| Maze 2 | 2, 3, 6, 9, 11, 12, 14 | The same |
| Open field | 1, 8, 10, 13 | Not offered. It shares its bytes with the clouds, and the computer drives straight at you there |
| Clouds | 15, 16, 17, 21, 22, 25 | One shape, eight squares by three, used eight times over |
| Clear sky | 18, 19, 20, 23, 24, 26, 27 | Nothing to draw |

A whole sky to draw on would need new code in the 8K cartridge.
