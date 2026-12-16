# A computer opponent for the tank games

Adds a computer player to the fourteen tank games of *Combat* (Atari, 1977). You supply your own ROM. This folder holds only our part: nothing of Atari's is in it, and the finished cartridge file is never put in git.

It will move to its own repo, under its own name, before anything is published.

**Status, 2026-12-17:** a first build. It plays all fourteen tank games. The plane games are unchanged and need two people.

## Build and play

Put your own 2K ROM at `rom/combat.a26`. You need `dasm`, Python 3 and Stella.

```
make        build build/combat-opponent.bin
make run    play it in Stella
make test   play all fourteen games in an emulator with no window
```

| In Stella | Key |
| --- | --- |
| Choose a game | F1 (Fn+F1 on a Mac laptop) |
| Start | F2 (Fn+F2 on a Mac laptop) |
| Drive and fire | Arrow keys and Space |

The computer has the blue tank on the right. If anyone touches the second joystick it hands over to them until the next game.

## How it works

- **It only moves the second joystick.** Turning, driving, shooting and being hit all work as they do for a person.
- **Four places in the original are changed**, 18 bytes in all: where it reads the joysticks, where it reads a button, where it moves something sideways, and once in its main loop. The cartridge grows from 2K to 4K.
- **Where am I?** The original does not know where a tank is from side to side, so the opponent adds up every sideways move.
- **Can I see you?** It walks along the line between the two tanks and looks for walls.
- **How do I get there?** `tools/routes.py` works out turning points for each maze from your ROM, and a table says which to go to next.
- **Invisible tanks.** It uses only what is on the screen: it heads for where it last saw you.
- **Bouncing shells.** When a shot must bounce to count, it aims at your reflection in a wall.
- **It thinks in slices**, a few steps a frame, and does nothing on a frame where the original is busy.

## What has been checked

In the 6502.ts emulator, by `tools/test.mjs`, with a scripted player in place of a person:

- About two minutes of each of the fourteen games. Every frame was 263 lines, the same as the original.
- It scored in every one, against a player that wanders about at random.
- The tracked position matched the picture in all 77 places it was compared.
- The second joystick takes over, and RESET gives it back.

Cartographer's check against a second emulator (Gopher2600) says the two disagree. They also disagree on the untouched ROM, from the same step, because the original uses memory it never clears at power-on. So that check proves nothing either way here.

## Known faults

- One level only. In the open field it rarely misses a tank that stands still.
- It sometimes fires at a wall corner several times before moving on.
- In the bouncing-shell games it plays less well than in the others.
- 69 bytes are left in the 4K cartridge, so a menu or a second level needs 8K.

## Thanks

The disassembly of *Combat* by Harry Dodgson, Nick Bensema and Roger Williams is where the four places and the memory map come from. Nick Bild (2022) and Zach Matley (2003) made computer opponents first. No code of theirs is used.
