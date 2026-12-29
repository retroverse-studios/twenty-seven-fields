# How AI is used to make Twenty-Seven Fields

Some people in the Atari 2600 scene would rather not play or support games made with AI. This page is here so they can decide with the facts in front of them. It will be updated as the work goes on.

## What generative AI models did

- **Design documents.** Wrote every document in this folder, and proposed many of the ideas in them. One model wrote the concept in [`docs/input-other-model.md`](docs/input-other-model.md); another criticised it and wrote [`docs/ideas.md`](docs/ideas.md).
- **Research.** Read the published disassembly of *Combat* and looked for earlier versions with a computer opponent.
- **Code.** Wrote all of the computer opponent in [`opponent/`](opponent/): the 6507 assembly, the title screens and menus, the Python that works out routes, draws the titles and joins the parts, and the test scripts. Wrote all of the open world's first test cartridge in [`first-drive/`](first-drive/), with its nine places, and the game that is growing from it in [`open-world/`](open-world/).
- **Drawn fields.** Wrote the patcher's field editor, the part that works out the computer's routes round a drawn field, and the three fields offered as a start: Pillars, Rooms and Corners. The idea of drawing on a grid follows [Cartwright](https://github.com/retroverse-studios/cartwright), another project here. None of its code is used.
- **Mixed games.** Wrote the part of the patcher that changes the rules of any of the 27 games, and the box there about other people's patches.
- **Tests.** Ran each build in an emulator with no window, with a scripted player, and traced and fixed the faults that showed up.
- **Art.** Drew the title screen's letters, the small tank, biplane and jet, and the colours, as code. Also by code, the open world's title screen, and the country and the three machines on the landing page. An image model painted the pictures in the trailer, and nothing else here.
- **Web pages.** Wrote the words, design and code of the landing page and the patcher in [`site/`](site/), and the template that turns this repo's documents (this one, the journal, the design notes) into pages of the site, using the studio's [landing kit](https://github.com/retroverse-studios/landing-kit).

- **Trailer.** Wrote the script, planned how the test cartridge is played in it, painted its three pictures with an image model, and made the music and the voice, with [Trailerwright](https://trailerwright.retroverse.studio/). The game footage is the cartridge running in an emulator.
- **Sound.** Wrote the click in the patch's menu and the sound effects in the open world, as code.

- **Manual.** Wrote [`MANUAL.md`](MANUAL.md). Michael asked for it to cover the different ways to cross a field, and to say that running is not always possible.

## What I did

I asked which old cartridges were popular and why, and then whether one of them could be extended into an open world, as *Dot & Dash* was. I chose *Combat*. I asked for the base game to be extended, with a computer opponent, and for a story and a world that are the reason to play and not a picture of the console's buttons. [`JOURNAL.md`](JOURNAL.md) records it as it happened.

I also asked for the title and menu, the three levels, names for the games, a page that lets people patch their own copy with the parts they want, and a landing page. I later asked for the hack and the open world to be named and shown apart.

## The song

*When the Bell Rings*, the song on the game's page, is not in the cartridge. Generative AI models wrote its words, from the landing page, and made its music and singing. Michael Borck picked it by ear from three takes. [How the song was made](https://third-voice.retroverse.studio/making-of.html) is told in the Third Voice project, which keeps a song for each game.

## What AI did not make

*Combat* itself, by Joe Decuir and Larry Wagner at Atari. The commented disassembly by Harry Dodgson, Nick Bensema and Roger Williams. The earlier versions with a computer opponent: *Tank AI* by Zach Matley (2003) and Nick Bild's *Combat AI* (2022). No code, art or text from any of them is in this repo. The opponent's program names places in *Combat*'s memory that the disassembly describes.

New fields for *Combat* were done first in hacks listed at AtariAge, above all *Combat Redux* (Zach Matley, 2004, with fields by the people who entered its contest). Mixing the rules was done first in *Combat Plus* (Pixellated Ghost, 2003). The models read AtariAge's descriptions of those hacks. They did not open the hacks' files, and no field from them is here. [`docs/patcher-ideas.md`](docs/patcher-ideas.md) lists them.

The emulator inside the patcher is 6502.ts, with the packages it uses. Their licences are at the foot of that page.

The tools: the [dasm](https://dasm-assembler.github.io/) assembler, the [Stella](https://stella-emu.github.io/) emulator, [6502.ts](https://github.com/6502ts/6502.ts) by Christian Speckner, and [Gopher2600](https://github.com/JetSetIlly/Gopher2600). The site's document pages are read from markdown by [pandoc](https://pandoc.org/).

## How the work is checked

I check the work by playing it. I do not review the code line by line; the automated checks do that job. What I find when I play goes in [`JOURNAL.md`](JOURNAL.md).

The automated checks play all fourteen tank games with a scripted player, work both menus, and count the TV lines of every frame. They also check that the patcher makes the same cartridges as the command-line build, byte for byte, and that no eight bytes in a row of *Combat* are in the parts it holds. They play the computer on drawn fields and compare the picture with the drawing, square by square. [`opponent/README.md`](opponent/README.md) lists them, and the one that could not settle anything.

For the open world, they drive every way between the nine places, play the errand from start to finish, ring the bell and count the TV lines. Another script crosses each field many times, running or fighting first, to see which pays. [`open-world/README.md`](open-world/README.md) has the results.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/twenty-seven-fields/issues) or send a pull request.

## The project history

The folder has been under git since the first day. Commits a model helped with carry a co-author line. Treat the whole project as made with AI help.

More of this kind of work is at [2600.retroverse.studio](https://2600.retroverse.studio/) and [worlds.retroverse.studio](https://worlds.retroverse.studio/), and the way of working is the subject of the book [*Design the Game, Direct the AI*](https://michael-borck.github.io/design-the-game-direct-ai/).
