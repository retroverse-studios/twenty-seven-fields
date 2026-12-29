# Twenty-Seven Fields

An idea for an open-world game for the **Atari 2600** that grows out of *Combat* (Atari, 1977), the two-player tank and plane game that came in the box with the console. The name is a working title.

*Dot & Dash* came first: its prototype became the arcade game, and an open world grew out of it. That raised the question of which popular old cartridges could seed an open world too. *Combat* came with almost every console, so it was an easy pick.

There are two things here, and they are separate. **Twenty-Seven Fields** is the open world, a new game that needs no ROM. **Tanks: a Combat hack** is where it started: a page that gives your own copy of *Combat* a computer opponent and more.

**Status, 2026-12-29:** the open-world game has a title, nine places, a rival, a bell, a map and one errand, and its test cartridge can be played from [its page](https://twenty-seven-fields.retroverse.studio/#sofar). The rest of it is ideas. The computer opponent for the arcade game plays, with a title and a menu, as a 4K or an 8K cartridge. It needs your own *Combat* ROM, and one web page adds our part to it. You can change the rules of its 27 games and draw your own mazes there too.

![The patched arcade game: the title and menu, then a duel against the computer](site/assets/arcade.gif)

**To try it:** open [the hack's page](https://twenty-seven-fields.retroverse.studio/combat-patcher.html), give it your ROM, choose what to add, and play it there or save it. The open world's page is [twenty-seven-fields.retroverse.studio](https://twenty-seven-fields.retroverse.studio/). Both are in [`site/`](site/) and work from disk.

| File | What |
| --- | --- |
| [`MANUAL.md`](MANUAL.md) | How to play the open-world game, and when to run and when to fight |
| [`docs/ideas.md`](docs/ideas.md) | The concept as it stands: the world, the rule, the story, the goals, and what is open |
| [`open-world/README.md`](open-world/README.md) | The open-world game, as far as it goes |
| [`first-drive/README.md`](first-drive/README.md) | The open world's first test cartridge: driving from place to place, the rival and the bell |
| [`opponent/README.md`](opponent/README.md) | The computer opponent: how to build it, how it works, what has been checked |
| [`site/`](site/) | The landing page; the patcher, which is built from [`opponent/page/`](opponent/page/); and pages made from this repo's documents |
| [`pages/`](pages/) | Which documents become pages, and their template. `node ../landing-kit/pages.mjs` remakes them from the [landing kit](https://github.com/retroverse-studios/landing-kit) |
| [`docs/patcher-ideas.md`](docs/patcher-ideas.md) | What other people have done to *Combat*, and what the patcher could offer next |
| [`docs/input-other-model.md`](docs/input-other-model.md) | A concept another generative AI model wrote, and what was kept and dropped from it |
| [`JOURNAL.md`](JOURNAL.md) | What was asked, suggested, turned down and decided, session by session |
| [`AI-USE.md`](AI-USE.md) | Which parts generative AI models made, and what Michael did |

There is no *Combat* ROM here, and no patched one. Atari still owns the game.

## Who made this, and how

I have followed the Atari 2600 scene for years and I am not an expert on this machine. The people who made *Combat*, took it apart and wrote down how it works are.

The documents, code, pictures and web pages here were written by generative AI models under my direction. I brought the idea and I choose what the game is. [`AI-USE.md`](AI-USE.md) has the details.

## Licence

Code under the MIT licence ([`LICENSE`](LICENSE)). Documents and pictures under CC BY-NC-SA 4.0 ([`LICENSE-DOCS`](LICENSE-DOCS)). *Combat* belongs to Atari, and neither licence covers it.
