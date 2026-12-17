# A computer opponent for the tank games

Adds a computer player to the fourteen tank games of *Combat* (Atari, 1977). You supply your own ROM. This folder holds only our part: nothing of Atari's is in it, and the finished cartridge file is never put in git.

It will move to its own repo, under its own name, before anything is published.

**Status, 2026-12-17:** it plays all fourteen tank games at three levels. The plane games are unchanged and need two people. There are two cartridges to choose from:

| | 4K | 8K |
| --- | --- | --- |
| | ![The 4K cartridge's name and menu](../docs/img/title-4k.png) | ![The 8K cartridge's title screen](../docs/img/title-8k.png) |
| Size | One bank, no bank switching. One byte is left | Two banks (F8). The title has a bank of its own |
| Title | The name and the kind of game, over the field you are about to play | The name, two machines chasing each other, and the options in words |
| Game | Left and right: number on the left | First line: kind. Second line: number |
| Level | Up and down: number on the right. 0 two people, 1 easy, 2 normal, 3 hard | Third line |
| Start | Press and let go of the button, or RESET | The same |
| After a game | The score stays. The menu works again after three seconds | The button or SELECT goes back to the title |

## The easy way: the page

Open [`../site/combat-patcher.html`](../site/combat-patcher.html). Give it your ROM, choose the opponent, its level, the title, the word and colours on it and whether the games are named, mix the rules of any of the 27 games and draw your own mazes and clouds if you like, then play it there or save it. It is one file, works with the network off, and holds none of *Combat*. `make page` builds it from [`page/`](page/).

## Build and play

Put your own 2K ROM at `rom/combat.a26`. You need `dasm`, Python 3 and Stella.

```
make          build both
make run      play the 8K one in Stella
make run4     play the 4K one
make plain    a 4K one with no name and no menu
make page     build the patching page
make test     work the menus, test the page, and play all fourteen games in an emulator with no window
```

Add `LEVEL=1`, `2` or `3` for the level at power on, and `NAME=WORD` for another name on the title. After changing either, use `make -B`.

| In Stella | Key |
| --- | --- |
| Menu, drive and fire | Arrow keys and Space |
| Start (RESET) | F2 (Fn+F2 on a Mac laptop) |
| Next game (SELECT) | F1 (Fn+F1 on a Mac laptop) |

The computer has the blue tank on the right. If anyone touches the second joystick it hands over to them until the next game.

The kinds of game are our own short names. The manual calls GHOST "Invisible Tank".

## How it works

- **It only moves the second joystick.** Turning, driving, shooting and being hit all work as they do for a person.
- **Four places in the original are changed**: where it reads the joysticks, where it reads a button, where it moves something sideways, and once in its main loop. The 4K menu changes two more: the start, and the first line of the field.
- **Where am I?** The original does not know where a tank is from side to side, so the opponent adds up every sideways move.
- **Can I see you?** It walks along the line between the two tanks and looks for walls.
- **How do I get there?** `tools/routes.py` works out turning points for each maze from your ROM, and a table says which to go to next.
- **Invisible tanks.** It uses only what is on the screen: it heads for where it last saw you.
- **Bouncing shells.** When a shot must bounce to count, it aims at your reflection in a wall.
- **Levels.** Easy looks for you, and is ready to fire, every four seconds, and rests half the time. Normal looks every second. Hard never stops looking. So the way to beat the lower levels is to keep moving.
- **After a miss** it goes somewhere else before it tries again.
- **It thinks in slices**, a few steps a frame, and does nothing on a frame where the original is busy.

## What has been checked

In the 6502.ts emulator, by `tools/test.mjs`, with a scripted player in place of a person:

- About two minutes of each of the fourteen games. Every frame was 263 lines, the same as the original.
- It scored in every one, against a player that wanders about at random.
- The levels differ. Hits by the computer and by the player, added up over games 1 to 5:

  | Player | Easy | Normal | Hard |
  | --- | --- | --- | --- |
  | Stands still | 18-0 | 33-0 | 39-0 |
  | Wanders, fires a little | 19-7 | 27-5 | 44-3 |
  | Wanders, fires a lot | 10-21 | 33-11 | 43-5 |

- Both menus, with `tools/test-menus.mjs`: every choice, every game started from the 8K title, and the way back.
- Forty games on each cartridge, begun at different moments of the title, all start at 0-0.
- The page, with `tools/test-page.mjs`: nine mixes of level, word and title match `make` byte for byte. Opened from disk in Chrome, it took the ROM, saved the right file and played it.
- Drawn fields, with `tools/test-fields.mjs`: six fields in two games each. The picture matched the drawing in every square, every frame kept its length, and the computer scored wherever the page says it can find its way. The original fields, read and written back, change nothing.
- Plain and shaded words on both titles.
- Mixed games, with `tools/test-games.mjs`: every mix the page offers, 36 for tanks and 64 for planes, played with a scripted player. No mix gave a frame length the original does not have, and somebody scored in every one. The computer beat the script with every kind of shell except the two that must bounce first, where it lost 10 to 28. This test takes about a quarter of an hour
- Stella reads the two files as 4K and as F8.
- The tracked position matched the picture in all 77 places it was compared.
- The second joystick takes over, and RESET gives it back.

Cartographer's check against a second emulator (Gopher2600) says the two disagree. They also disagree on the untouched ROM, from the same step, because the original uses memory it never clears at power-on. So that check proves nothing either way here.

## Known faults

- On some drawn fields with many dead ends the computer gets stuck. The page works out how often and says so. Of 240 random scribbles, 24 were like that.
- In the bouncing-shell games it plays less well than in the others, at any level.
- In the 4K cartridge, pressing SELECT past game 27 makes the picture jump once. The joystick does not.
- Going between the title and a game in the 8K cartridge makes one or two frames a few lines too long.

## The word on the title

*Combat* is Atari's name, so the title says TANKS unless you ask for another word. Whether the patch gets a repo and a name of its own is still to be decided.

## Thanks

The disassembly of *Combat* by Harry Dodgson, Nick Bensema and Roger Williams is where the four places and the memory map come from. Nick Bild (2022) and Zach Matley (2003) made computer opponents first. No code of theirs is used.
