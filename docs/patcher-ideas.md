# Ideas for the patcher

Michael's question, 2026-12-17: other people have changed *Combat* over the years. Could the patch page offer their changes as options too, with acknowledgement? Nothing here is started.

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
- **New fields need new routes.** The computer opponent finds its way with tables worked out for *Combat*'s own mazes. They would have to be worked out again for any other field.
- **Combat Rock** uses a published song, which needs the songwriters' permission as well. Leave it out.

## What could be done

1. **Draw your own fields.** The page has a grid, you draw, and it works out the opponent's routes. Nobody's permission is needed. It would probably need the 8K cartridge. The route tool is written in Python and would be rewritten for the page.
2. **Mix your own game.** Choose the maze, the shells and whether the tanks are invisible. *Combat* keeps each game's rules in one byte. Combat Plus did this first, and is credited for the idea.
3. **Combat Redux's fields, if Zach Matley and the designers agree.** Number 1 does the technical work, so this becomes a set of drawings with a name beside each.
4. **A list of the others**, with links to their own pages, whatever else is done.

The order above is the order to do them in. Ask Zach Matley before building 3. He also made a computer opponent years before ours, so he is the right person to hear from in any case.
