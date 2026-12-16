# Twenty-Seven Fields: the concept so far

Written 2026-12-17. **Everything here is a proposal unless it is listed under "What Michael has said".** Nothing has been built or tested.

**Spoilers.** This file gives away the story.

## What Michael has said

- Pay homage to a popular old cartridge and open it into a world, as *Dot & Dash* has an arcade game and an open-world game. *Combat* is the one.
- Extend the base game. Do not reinvent the wheel. A version of *Combat* with a computer opponent could be the arcade game.
- The map of twenty-seven fields is "a very cool idea".
- The map must not become a picture of the console's buttons. The world is the reason to play, and not an easier way to reach the variations.
- Free roaming is one thing a player can do, among others. There should be quests, a main story and an objective.

## The test for every place

Take the fight out. Is there still a reason to go there? If not, it is a menu entry and it goes.

## The rule of the world

*Combat* has an odd rule that nobody remarks on. A tank that is hit is not destroyed. It spins, and the fight goes on. When the time runs out everything stops, and the next game starts as if nothing had happened.

Take that as the truth about a country:

> **Nothing is ever destroyed in this war. When the bell rings, everyone gets up and it starts again.**

It has gone on so long that people farm round it. They know which fields are fought over and at what hour, and they cross between bells.

## Why you fight

Winning a field does not win the war. It makes that field quiet until the next bell. While it is quiet you can cross it, search it, or bring someone over.

So a fight buys time, and the time is spent in the world. Fields go back to being fought over. What you do for people stays done: a mended bridge, a moved family, a lit lamp. The war resets and the country does not.

## The mystery

On the first screens there is a wrecked tank, burnt out, with grass growing through it. In a war where nothing is destroyed, that cannot be.

The trail leads to a twenty-eighth field. The map has no place for it, and from the air you can see a road that runs off the map's edge towards it. There the bell cannot be heard, and a shell does what a shell does.

The truth: the bell is what brings everyone back. Nobody evil is behind it. The two quartermasters, one on each side, have wound it together for longer than anyone knows, because it keeps their drivers alive. It also means the war can never end.

## The choice

- **Stop the bell.** The war can end. From then on, anyone who is hit is gone.
- **Keep it wound.** Nobody dies, and nobody goes home.

The last scene is one more round of *Combat* against the rival, with the bell stopped. You can win it. Or nobody fires until the time runs out, and that ends the war. The rival holds fire only if you have earned it. With a second person on the other joystick, the two of you have to trust each other.

## The rival

The other tank. The same driver each time, who is hit and gets up as you do. The rival moves about the map and takes back fields by one simple rule, like the bat in *Adventure*. Later they turn up in places where nobody is fighting, and can be met without a shot.

A second player can pick up the other joystick at any time and drive the rival.

## The country

- **Twenty-seven fields** where the fighting is, and perhaps thirty quiet places between: a town, farms, a ford, two depots, an airfield, a bell tower. *Dot & Dash* holds sixty rooms in 32K, so the number is possible.
- **Three heights of one country.** The ground, by tank. The low cloud, by biplane. The high sky, by jet. From above you see what walls hide below. Fields are spread where the country needs them, and not nine to a row.
- **The map** is a strip at the top or on a held button. It starts dark and shows what you have seen, who holds each field, and the rival when someone has told you.

### The variations as places

*Combat*'s rules turn up because of where you are. Nobody says "variation 10".

| In *Combat* | In the country |
| --- | --- |
| Invisible tanks | The marsh, where mist hides everything until it fires |
| Bouncing shells | The quarry, whose stone throws shells back |
| Guided missiles | The line of radio masts |
| Mazes | Streets and hedgerows |
| Clouds | Weather that moves over the fields |
| Two or three planes against one | The squadrons, near the depots |

A few fields per kind, each with one thing found nowhere else. If twenty-seven cannot all meet that, there are fewer fields and the name changes.

## Keys and locks

| Lock, seen early | Key |
| --- | --- |
| A switch behind a wall | Bouncing shells, which are contraband and come from smugglers |
| The far bank of the river | The ford at low water, or a ferry once its owner trusts you |
| The walled depot | The biplane, or papers from the quartermaster |
| The marsh at night | Someone who knows the way, or your own memory |
| The road off the map | The jet to see it, the tank to drive it |

At least two of these can be opened in either order.

## Things to do

- **The main story**, about seven steps, waiting until you want it: the wreck, its driver's name, the other side's record of the same day, the bell tower, the two quartermasters, the road, the twenty-eighth field.
- **Work for people:** tow, carry, escort across a quiet field before the bell, find, mend.
- **The war**, for its own sake: how many fields can be quiet at once?
- **Exploring**, with the map filling in.
- **Not firing.** Finishing without a shot at another driver should be possible, and counted.

## Beside Long Haul and Last Spur

All three use the studio's open-world pattern: one rule for the world, and a story that breaks it.

| | The rule | What breaks it | Fights |
| --- | --- | --- | --- |
| *Long Haul* | News is as old as the trip | A sector that answers from ahead | Cards |
| *Last Spur* | A cut wire is silent | A cut wire that talks | A duel, sometimes |
| *Twenty-Seven Fields* | Nothing is destroyed | A wreck | Driving and fighting are one thing, all the time |

Two things to avoid repeating: a mysterious signal, and a lost person found hiding at the end. Both earlier games have both. Here the clue is an object, and the people behind the secret are in plain sight from the start.

Two powers, with standing kept for each, could carry over. Ranks probably should not: they pull towards "win more fields".

## Using Combat itself

| Part | Proposal |
| --- | --- |
| **Arcade game** | The real *Combat* with a computer opponent added. The player supplies their own copy and a small tool adds our part. We never share Atari's program |
| **Open-world game** | Our own program, pictures and name, with the handling matched to *Combat* by measuring it |
| **What is shared** | The opponent. It decides stick directions and fire, so the same brain can drive a tank in either game |

Why the open world cannot run inside the original: its two players use both of the console's main movable pictures, its arenas have no way out, and it has no idea of a place. The world would be menus between fights.

What was found by reading the disassembly (read, not yet tried):

- The joysticks are read for steering in two places. Those are the points where an opponent could be put in.
- One byte sets each variation.
- The program is 2K.

Earlier opponents:

- **Nick Bild's *Combat AI*, 2022.** Adds a nearest-match lookup from a table of examples. 4K, tank game 1 only, engine sounds removed. He publishes his additions and where they go, and not the whole program, because the game is still owned. No licence is stated, so it is something to learn from and credit, and not to copy.
- ***Tank AI* by Zach Matley, 2003.** A one-player tank game. Not examined yet.

A patch avoids sharing Atari's program. It is common among hobbyists and is not a guarantee. "Combat" is Atari's name and should not be part of ours. This is not legal advice.

## Open questions

1. Does the rule hold up: do fights feel worth it if fields go back?
2. Is a computer tank fun to fight in a maze? This is the first thing to test.
3. Tone. A cartoon war with a sad centre, or sadder throughout?
4. Cartridge size: 32K like *Dot & Dash*, or the larger kind used for *Long Haul*, which runs on fewer flash cartridges.
5. The name.
