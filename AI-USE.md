# How AI is used to make Twenty-Seven Fields

Some people in the Atari 2600 scene would rather not play or support games made with AI. This page is here so they can decide with the facts in front of them. It will be updated as the work goes on.

## What generative AI models did

- **Design documents.** Wrote every document in this folder, and proposed many of the ideas in them. One model wrote the concept in [`docs/input-other-model.md`](docs/input-other-model.md); another criticised it and wrote [`docs/ideas.md`](docs/ideas.md).
- **Research.** Read the published disassembly of *Combat* and looked for earlier versions with a computer opponent.

- **Code.** Wrote all of the computer opponent in [`opponent/`](opponent/): the 6507 assembly, the title screens and menus, the Python that works out routes, draws the titles and joins the parts, and the test scripts.
- **Tests.** Ran each build in an emulator with no window, with a scripted player, and traced and fixed the faults that showed up.

- **Art.** Drew the title screen's letters, the small tank, biplane and jet, and the colours, as code.

There is no manual or web page yet. The only sound is a click in the menu.

## What I did

I asked which old cartridges were popular and why, and then whether one of them could be extended into an open world, as *Dot & Dash* was. I chose *Combat*. I asked for the base game to be extended, with a computer opponent, and for a story and a world that are the reason to play and not a picture of the console's buttons. [`JOURNAL.md`](JOURNAL.md) records it as it happened.

## What AI did not make

*Combat* itself, by Joe Decuir and Larry Wagner at Atari. The commented disassembly by Harry Dodgson, Nick Bensema and Roger Williams. The earlier versions with a computer opponent: *Tank AI* by Zach Matley (2003) and Nick Bild's *Combat AI* (2022). No code, art or text from any of them is in this repo. The opponent's program names places in *Combat*'s memory that the disassembly describes.

The tools: the [dasm](https://dasm-assembler.github.io/) assembler, the [Stella](https://stella-emu.github.io/) emulator, [6502.ts](https://github.com/6502ts/6502.ts) by Christian Speckner, and [Gopher2600](https://github.com/JetSetIlly/Gopher2600).

## How the work is checked

I check the work by playing it. I do not review the code line by line; the automated checks do that job. The first build of the opponent is new today, and what I find when I play it will go in [`JOURNAL.md`](JOURNAL.md).

The automated checks play all fourteen tank games with a scripted player, work both menus, and count the TV lines of every frame. [`opponent/README.md`](opponent/README.md) lists them, and the one that could not settle anything.

Mistakes may remain.

## The project history

The folder has been under git since the first day. Commits a model helped with carry a co-author line. Treat the whole project as made with AI help.

More of this kind of work is at [2600.retroverse.studio](https://2600.retroverse.studio/) and [worlds.retroverse.studio](https://worlds.retroverse.studio/), and the way of working is the subject of the book [*Design the Game, Direct the AI*](https://michael-borck.github.io/design-the-game-direct-ai/).
