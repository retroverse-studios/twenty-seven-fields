# The first drive

A small test cartridge, made before there is a spec, to answer questions that only playing can answer. Nine places, three by three, with our own fields. It uses nothing from *Combat*.

![The depot, the wreck, a duel in South Field, and the town](../docs/img/first-drive.png)

## Play

```
make run     play it in Stella
make check   drive it with no window
```

| Control | In Stella |
| --- | --- |
| Turn left and right, drive, back up | Arrow keys |
| Fire | Space |
| Start again (RESET) | F2 (Fn+F2 on a Mac laptop) |

There is no title. You start at the depot. Drive out through a gap in the hedge and you are in the next place.

- **Five fields** are fought over. Hit the rival three times and it pulls back. The field is then quiet until the bell.
- **In quiet places** the tank goes twice as fast.
- **The bell** rings every two minutes. The yellow bar at the top shows how long is left. Then every field is fought over again, and your shields are back. It is louder nearer the middle.
- **Three shields**, the white blocks. Lose them all and you wait for the bell, which comes quickly, and wake at the depot.
- **The marsh** has mist. You see the rival there only when it fires or is hit.
- **Stop beside** the wreck, or a person, and read the line under the picture.

```
MILL FIELD ---- THE FORD ----- NORTH FIELD
    |                               |
THE FARM ------ CROSS FIELD --- THE TOWN
    |               |               |
THE DEPOT ----- SOUTH FIELD     THE MARSH
```

## What to look for

1. Does driving from place to place feel good? Are the two speeds right?
2. Is a fight worth having, when the field comes back at the bell?
3. Is two minutes between bells too long, or too short?
4. Is the rival too hard, or too easy?

Each is one number near the top of `src/drive.asm`, or in `tools/country.py`, and is a first guess.

## What has been checked

By `tools/check.mjs`, in an emulator with no window:

- Every way between two places, driven in both directions.
- Three hits send the rival away, the bell brings it back, and losing the last shield ends at the depot.
- Every frame is 262 lines.
- Seven and a half minutes against two scripted players. One wanders and fires at random: the rival hit it 68 times and was hit 13. The other turns to face the rival, half a second late, and fires: 55 and 119.

## What it does not have

A title, a map, the helicopter or the plane, jumping between depots, a story beyond two lines at the wreck, or a second player. The rival's way round hedges is simpler than the one in `../opponent`: it feels its way along, and sometimes takes a while.

It is an 8K cartridge with no extra memory. The half with the words is mostly empty.

## How the places are made

`tools/country.py` lists the blocks of each place. The machine mirrors the left half to make the right, but the last four blocks on each side are drawn apart, so a place can have a way out on one side only. Each row of a place has one colour for its blocks. The tool drives a pretend tank everywhere, and stops if it cannot reach all nine.
