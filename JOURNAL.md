# Journal

What was asked, what came back, what was turned down and why, in the order it happened. Newest at the bottom. Michael's words are shortened and tidied; where they are in quotation marks, only spelling and slips are changed. "The model" is the generative AI model in the session. This is the raw material for a `MAKING-OF.md` later.

The full record of each session is kept on Michael's machine in `journal-raw/`, which is not in git.

Each entry has: **asked**, **came back**, **turned down or changed**, **decided**, **mistakes**, **open**.

## 2026-12-17, session 1: from a list of old games to a world

### 1. Which old cartridges were popular, and why?

**Asked.** For the best-known Atari 2600 cartridges by copies sold, allowing for the ones that were popular because they came with the console, and by how they play.

**Came back.** A sales table led by *Pac-Man* and *Space Invaders*. *Combat* was not in it. It came in the box from 1977 to 1982 and no count was found.

### 2. Could one of them become an open world?

**Asked.** "I'm looking for an old cart game that was popular, and trying to extend it into an open world, a bit like *Dot & Dash*." Michael suggested *Combat*, with a map at the top as in a screenshot of a newer game, and portals to other fights. He raised using the real ROM, with players supplying their own copy, and asked whether being a two-player game ruled it out. He also asked whether his book defines an open world properly.

**Came back.** Yes to *Combat*. The model argued for a game of our own over wrapping the ROM, because the original has no way out of an arena. It proposed a map of 9 fields by 3, the variations as local rules, a roaming rival, and the name *Twenty-Seven Fields*. The book's definition holds, with gaps; they are noted in the book's `PLAN.md`.

**Mistakes.** The model said an earlier computer opponent had been fitted into 2K. It took 4K. Found and corrected in the next exchange, when the project's own page was read.

### 3. The world is the reason

**Asked.** To look at *Last Spur* and *Long Haul*, the first open-world ideas. To extend the base game and not reinvent it, perhaps with the version that has a computer opponent as the arcade game. And the main point: "I don't want the map to turn into a visual of the console buttons. The world is the reason, not an easier way to play the variations." Michael brought a concept from another model and asked for it to be criticised, and for a better idea if there was one.

**Turned down or changed.**

- The model's own 9 by 3 map with a variation in each square. It was the menu Michael described.
- Most of the other model's concept: sectors in number order, ranks as locks, four tasks in every sector. See [`docs/input-other-model.md`](docs/input-other-model.md).
- Wrapping the whole world round the original ROM. The original is now proposed for the arcade game only.

**Came back.** A story taken from *Combat*'s own odd rule, that a tank that is hit is never destroyed. A fight buys quiet and the quiet is spent in the world. A wreck that should not exist, a twenty-eighth field, and a bell. See [`docs/ideas.md`](docs/ideas.md).

**Decided by Michael.** *Combat* is the base. The twenty-seven fields stay as an idea. The world comes first. A journal is kept from the first day.

**Open.** Everything in "Open questions" in `docs/ideas.md`.

### 4. Timers, grind and the missing field

**Asked.** Whether every field is still timed, and how you get from one to the next. Michael said it sounded as if every map had to be played, which "could feel like a grind". He checked that the playfields would be our own and that twenty-seven is a homage. For the arcade game he wants a tool people download to patch their own ROM; he considered a web app and turned it down, because it might feel as if it runs on our server. He wants a real story with goals, and suggested the missing field is hidden in the centre and stops the war.

**Turned down or changed.**

- A clock on each field. Now one bell for the whole country.
- The model's twenty-eighth field off the edge of the map, where the bell could not be heard. Michael's centre is better: the bell itself stands there, and it can be followed by ear.

**Came back.** About seven fields needed out of twenty-seven, with more clues than the player has to find. Driving off the screen edge in place of portals. Three questions, one after another, in place of ranks. A patching tool that is one page saved to disk.

**Decided by Michael.** Our own playfields. Twenty-seven as homage. No need to play every field. The search for a missing field is the story. A downloaded tool for the arcade patch.

**Open.** Whether the opponent or the world is built first.

### 5. Getting about, being hit, and the first build

**Asked.** Whether each room has four exits and no way to jump, since seven fields far apart would be slow to reach, and close together would make it "Seven Fields". Michael suggested a special exit to the map and a cursor to jump, energy that sets how far, shields for finishing a field quickly, and some fear of death. He thought aloud about a helicopter, and about a spacecraft in the missing field as a hint at another game. He said to start on the opponent, supplied his ROM, asked how hard a title screen and a menu of variations would be, and pointed to *Cartographer* as a tool that might help.

**Came back.** Proposals for all of these in `docs/ideas.md`, and a first build of the opponent in `opponent/`, which plays all fourteen tank games.

**How the build went.** The faults, in the order they were found by running it:

1. The tank's tracked position ran off. One hardware address was wrong, and it was resetting the tank when it should have moved it.
2. A tank knocked through the edge comes back on the other side. The tracking did not allow for it.
3. The first route tables sent the tank back and forth between two places: 3,484 of 10,800 test drives arrived. The design was changed to turning points and a check for a clear line.
4. With four turning points to a quarter the tank wedged in tight gaps. Six, with wide gaps preferred, got 3,956 of 4,000 test drives home.
5. It fired from further away than a shell can fly.
6. Some frames ran long and the picture would have rolled. It now checks the time left and thinks less when the original is busy.
7. It forgot its route every 4 seconds when it was meant to be every 17.
8. It stood still close to a wall corner and fired into it for ever. Now it keeps rolling.

**Open.** How the duel feels to a person. Levels, a title and a menu, which I thought needed 8K (they did not: see 6).

### 6. Titles, menus and levels

**Asked.** A title with a gradient and an options menu: either a basic one in the 69 bytes left and a better one in a larger cartridge, or "if you can magically" a title and options in 4K. The sprite letters used in his other games for the options. Easy, normal and hard. Then, seeing it fit, whether the games could have names as well as numbers, or whether that was too much.

**Came back.** Both. A 4K cartridge with the name in a gradient, the kind of game under it, the number, the level, and the field below; and an 8K one with a full title, a chase, and the options in words.

**How it fitted.** The routes round the mazes were stored for every part of the arena. Storing them from turning point to turning point took 392 bytes off, and made them better: 4,000 of 4,000 test drives arrive, where 3,956 did. The names needed about 40 bytes more than were left, and those came from going over the code for waste. One byte is free.

**What went wrong.**

1. The 4K cartridge started a game by itself at power on. The original clears the byte I was using to tell.
2. The first three levels were alike in the open field: 12, 12 and 16 hits. Firing less often did not help, since each shot still hit. Being slow to notice that you have moved did.
3. It still fired into a wall corner for ever in one game, at a tank that stood still. It was counting a steered shell as a fresh start each time. Now it moves after a miss.
4. Leaving an 8K game scrambled the choices. Each start had left two bytes on the stack.

**His reaction to the 4K one.** "keeping it in 4K is awesome". It gave him the idea of a tool that adds a title screen to any old cartridge, noted in `../ideas/title-screens-for-old-cartridges.md`.

**Open.** How the levels feel to a person. Which word the public version shows as its name. A page that does the patching without any tools.

### 7. The patcher and the landing page

**Asked.** For the page that patches the ROM, where people choose the opponent, the title and the names, save the result, and play it in Stella or on a Harmony cartridge. Michael hoped the patched game could also be played online, "assume we can hide the rom", and if that is not allowed, an animated picture would do, since the open-world game with a tank, a chopper and a plane "will feel more like a homage and not a direct copy". Then a landing page: the vision, *Combat* as the arcade game, pictures of the patched version, and a coming-soon card for the open world.

**Came back.** One web page that patches and plays the visitor's own file, with nothing sent anywhere. A landing page in the manner of *Dot & Dash*, dressed as a walking map.

**Turned down or changed.** Playing a hidden ROM online. A browser has to download a game to run it, so it cannot be hidden, and a patched copy is still a copy. The animated picture took its place.

**What went wrong.**

1. Recording the animated picture showed the player 1-0 up as soon as an 8K game began. The title's little chase fires a shell across a tank, and the console remembers that they touched. The game read it as a hit. The tests had missed it because they never looked at the score in the first second. One instruction, and a new test that fails on the old build.
2. The page's own safety rules stopped the emulator from starting, since it writes some of its code as it runs.
3. The check for Atari's bytes in our parts failed on the usual lines for starting a TV frame, which many 2600 programs share. Ours were rewritten, so that the check can stay strict.

**Open.** Whether the patcher keeps its own name and repo, as first planned, or lives on this site. How the levels feel to a person.

**Decided by Michael.** The title says TANKS, "to reduce potential issues". People can type another word. The open world is next.

### 8. The first drive

**Asked.** TANKS on the title, then on to the open world.

**Came back.** A test cartridge before a spec, the way *Dot & Dash* began. Nine places, five of them fought over, the bell, three shields, the wreck, and two people with a line or two to say.

**Choices made by the model, to be judged by playing.**

- Twice the speed where nobody is fighting, so that a quiet field is worth something at once.
- A tank slides along a hedge and does not stick to it.
- Losing all three shields makes the bell come quickly, so nobody waits two minutes.
- Each place can have its own ways out on the left and on the right, though the machine mirrors the rest.

**What went wrong.**

1. It was meant to be 4K and came out 428 bytes over. It is 8K, and the second half is nearly empty.
2. The rival could turn one way only, so it stood still in most fields.
3. Then it was too good: 109 hits to 1 against a player who wanders. Now it looks for you only now and then, and waits a moment after it hits you.

**After the first play.** Michael: "looking good so far". He had not seen every place yet. He found blocks in the wall at the top left and right in a different shade, drove the tank into one, and wondered if that was the way to the map.

- It was a fault. The machine holds one colour for walls on a line, so the hedge beside a red barn turned red too. The colour now changes twice on every line and the hedge keeps its own. The barns moved in a little to leave time for it.
- A tank could go two dots into a wall. Now one.
- The map he was looking for did not exist. It does now, on the button, in quiet places only.

He also had the idea of treating *Berzerk* the same way. It is in `../ideas/berzerk-open-world.md`, for another session.

**Open.** The four questions in `first-drive/README.md`.

### 9. Something to do with the quiet

**Asked.** To continue. Michael had updated the book in another session from the four gaps noted on the first day.

**Came back.** The first errand. A mender in the town needs a lift to the ford, across a field that is fought over. He gets out if you are hit. The bridge he mends opens a way that was not there, and the bell does not close it. The question of whether a fight is worth having could not be answered before, because there was nothing to do with the quiet it bought.

**Changed.** The cartridge is now 32K with extra memory, like *Dot & Dash*. The first drive had 51 bytes left where it mattered. There is now room for every field, and places can change while you play.

**What went wrong.**

1. The bridge never opened. The check for it was skipped whenever somebody else was in the place, and the ferryman always is.
2. Holding RESET made the picture a few lines too long.

**Open.** Is winning a field worth it, now that there is a reason to? The helicopter is next if so.

### 10. Running for it, other people's hacks, and going public

**Asked.** Michael's answer on the errand was to run for it. Then: do not go too hard, running needs to be a valid strategy in some places. He also asked whether the patcher could offer other people's *Combat* hacks, with acknowledgement. Then, worried about losing the history, he asked for the project to go on GitHub with the landing page and the patcher live.

**Came back.** A measurement, `open-world/tools/runs.mjs`: a scripted driver crosses each field with the mender, running or winning first. In the version he had played, running through North Field by the left gap worked every time, in about two seconds. The first attempt at a fix went too far and running never worked anywhere, which is what his second message warned about. The second attempt gives each field's rival its own alertness and lets the mender hang on through one hit. Running with him then worked 7 times in 10 through Mill Field, 1 in 10 through North Field and never through Cross Field. In North Field the script mostly ran out of time, so that figure says little yet. The tuning is not finished.

*Corrected on 2026-12-25: the North Field figure was wrong. The script was stuck on a hedge. Running there worked every time. See 16.*

**The hacks.** [`docs/patcher-ideas.md`](docs/patcher-ideas.md) lists them. The pages read give no permission to reuse the work, so nothing goes in without asking its author. The suggestion is to let people draw their own fields first.

**Published.** The repo and [the site](https://twenty-seven-fields.retroverse.studio/), on 2026-12-17. No ROM is in the history.

### 11. Draw your own fields

**Asked.** The same licences as *Dot & Dash*. Yes to drawing your own fields, taking ideas from Cartwright. Could we make the other hackers' ideas ourselves and credit them, or is that too messy, when nobody will believe an AI did it without looking at their ROMs? Is drawing only for tanks, or for the planes too? Then, while that was being built: plain colours for the title as well as the shaded ones, "let the user decide".

**Came back.** Fields you draw on the page's television. An earlier note said this would need the 8K cartridge. It does not: a drawing replaces the original's own bytes. Tanks get two whole mazes. Planes get one small cloud shape, because that is all the original keeps. Twelve plain colours, on both titles.

**On the hacks.** Use the ideas and say whose they were. Leave their code and drawings alone, and do not open their files. See [`docs/patcher-ideas.md`](docs/patcher-ideas.md).

**What went wrong.**

1. The computer got lost on fields with gaps three squares wide, the width the page tells people to leave. It only considered turning points with room to spare. It now looks again at the tight ones.
2. Two of the faults found by the tests were in the tests: one measured the field a row too low, and one drew in the wrong place after the page had scrolled.

### 12. Mix your own games, and saying who was first

**Asked.** Yes to mixing your own games. Also a box that shows the ideas we considered and left out, and why, so people can see some research was done. Then a correction: the credits were at the foot of the page, "too far away" from the buttons. They should be where the patching happens.

**Came back.** Any of the 27 games can have its rules changed, or the whole list shuffled. The original keeps each game in one byte, with room for mixes it never used. The box is now straight under Play and Save, in three parts: in the patcher, left out, not yet.

**What went wrong.** Choosing a game from the list changed game 1 instead. The page redrew the list before it read the choice. Trying it in a browser found it.

### 13. A place on the shelf

**Asked.** A card on the studio's 2600 page and a line on the main site. Should there be a row for open worlds, or one for patched cartridges, or do the patchers belong with the tools? Then a coming-soon card for the open world. Later: does the open world say that it is inspired by *Combat* and carries on from it?

**Came back.** No row for open worlds yet, as only two could be played, but a button that finds them. A row called "Bring your own cartridge" for the patches, since somebody who wants to play *Combat* against the computer is there to play. The open world's card has a frame from the test cartridge. On the last question, the game's page named *Combat* but the card only said "the tank duel", so the card, the page and the open world's README now say it outright.

**Grown from this.** The note about titles for any old cartridge became [Title Cart](https://title-cart.retroverse.studio/), a project of its own.

### 14. Two names for two things

**Asked.** The hack and the open world shared one name, and that was confusing. Michael's suggestion was to call the hack what its title screen says. He also told the story of where all this came from, in his words: "I wrote Dot and Dash, and the prototype became the arcade version, and I then thought, umm... are there any popular old 4K carts that could seed an open world game, so I chose *Combat* (came with almost every console) and *Berzerk* (cause it was actually an arcade game)."

**Came back.** The hack is now **Tanks: a Combat hack** everywhere it is listed, and the links go straight to its page. **Twenty-Seven Fields** means the open world and nothing else. The landing page used to show the two as halves of one thing. It now starts with the open world, shows frames from the test cartridge, and tells the story above under "Where it started", with the hack beside it. The long description of the hack came off the landing page, since its own page already says it.

## 2026-12-18, session 2

### 15. Staying on the site

**Asked.** Do any of the site's links open markdown on GitHub? Michael would rather a reader stayed in the game's world: manuals, stories and other material shown as pages of the site, with a PDF to download where it makes sense. He had seen the same thing in *Last Spur*. Should this be audited project by project, and does it call for a standard way of building landing pages, in a repo of its own or in the Atari lab kit?

**Came back.** Two links did it here, to `AI-USE.md` and this journal, and 34 of the studio's projects had at least one. The model suggested one small tool shared by all of them, in a repo of its own, since many of the sites are not for Atari games: the [landing kit](https://github.com/retroverse-studios/landing-kit). It turns a project's markdown into pages in the site's own look, adds a PDF for things worth keeping, and checks that no page sends a reader to the project's markdown on GitHub. Twenty-Seven Fields went first because it is small, and *Last Spur* goes next because it is the hardest.

**Decided.** Yes to the kit, and to this project first. The AI statement, this journal, the design notes, the notes on the hack and the first drive are now pages of the site. None of them has a PDF: there is no manual or story yet. The landing page's styles moved into `site/style.css`, which the new pages share.

## Commits, for the making-of

| Commit | Sessions | What |
| --- | --- | --- |
| `c8c4463` | 1 to 3 | The concept, the journal and the AI statement |
| `0048be2` | 4 | One bell, the field in the centre, no need to play them all |
| `aa383e1` | 5 | First build of the opponent |
| `5925272` | 6 | Titles, menus, names and levels |
| `9369017` | 7 | The patcher, the landing page, and the free point fixed |
| `784d15b` | 8 | TANKS on the title |
| `d3db049` | 8 | The first drive |
| `6756b0d` | 8 | Hedges that keep their colour, and the map |
| `1a9af9e` | 9 | The 32K cartridge, the mender and the bridge |
| `eb64973` | 10 | The repo and the site go public |
| `c931f1b` | 10 | Field tuning, part way: each rival has its own alertness, and the mender hangs on through one hit |
| `8adb026` | 11 | Drawn fields, plain title colours and the licences |
| `acc5614` | 12 | Mixed games, and the box about other people's patches |
| `08e471a` | 13 | The open world says what it is inspired by |
| `0e0f3a5` | 14 | Two names for two things, and a landing page about the open world |
| `5da9cf6` | 15 | The documents become pages of the site |
| `d318cee` | | The game's song on its page |
| `1cd0645` | | The test cartridge goes public |
| `ab964e9` | | The trailer on the home page |
| `8819628` | 16 | North Field becomes a gamble |
| `c3572a4` | 17 | The manual |
| the next one | 18 | A title, and a way back to it |

## 2026-12-24: the test cartridge goes public

Michael said the open world's test cartridge is in a good enough state to share, and asked for it on the shelf in Switchbox. The page now links to it there and has the file to download. The file is `site/twenty-seven-fields.bin`, a copy of what `open-world/` builds.

**A trailer.** Michael asked for one while the game is still in development, to be updated later if needed. It is filmed from the test cartridge, and the last card says the game is still being built. He watched it, said it looked good, and asked for it on the home page.

## 2026-12-25, session 3

### 16. North Field becomes a gamble

**Asked.** Where is the game up to, and what should come next? Michael picked this game out of several for an audit. He then said yes to making North Field riskier, correcting the notes and pushing.

**Came back.** The errand never needed a fight. The shortest road from the town to the ford goes through North Field, and running it with the mender worked 12 times in 12, without a hit.

**What went wrong.**

1. The figure in 10, that running worked 1 time in 10 there, came from a fault in the measuring script. It drove into the hedge just below the gap and stayed there. It now lines up with the gap first.
2. The model blamed the rival for being slow to notice. Making it more than four times quicker changed nothing. It was waiting on the right of the field, and the way to the ford is on the left.
3. A check that said the rival stood still in North Field was wrong too. The check moved the tank while the game was half way into the next place.

**Changed.** Coming up from the town, the rival now waits by the way out to the ford, and looks for you every 50 frames and not every 110. Two bytes of the cartridge. Measured again, 24 tries each:

| Road | Running | Winning first |
| --- | --- | --- |
| Town to the ford by North Field | 11 | 15 |
| Farm to the ford by Mill Field | 22 | 24 |
| Town to the farm by Cross Field | 0 | 18 |

So one field is safe to run, one is a gamble and one has to be won. These are a script's figures, and a person will do better or worse.

**Suggested next,** and not decided: a title, and a way to start again from the joystick; the helicopter, with an errand only it can do; the wreck's first clue; a second person driving the rival. Working memory is the limit, with about 34 bytes free, so some tidying comes before the helicopter.

## 2026-12-29, session 3, continued

### 17. The manual

**Asked.** Michael said the new balance feels good. He asked for the manual to mention the different strategies, and that running is sometimes not possible. He was not sure whether to name the field.

**Came back.** There was no manual, so the model wrote a short one, [`MANUAL.md`](MANUAL.md), with a page and a PDF on the site. It gives four ways to cross a field: run, win it first, hit the rival once and go, or go round. It says some fields are easy to run, some are a gamble, and some hardly ever let you through.

**The model's choice, open to change.** It does not name the fields. Finding out which is which is part of the game, and the figures may move as the game grows. The measurements stay in the open world's notes.

### 18. A title, and a way back to it

**Asked.** Michael said yes to a simple title and a way to start again from the joystick.

**Came back.** A sunset over a patchwork country, with a yellow bell between a red tank and a blue one. The bell rings three times. There are exactly twenty-seven fields in the picture, and the tool that draws it stops if there are not.

**The way back.** The button is busy: it fires in a fight and opens the map anywhere else. So holding it as the map opens goes back to the title. After half a second the line under the map says TO THE TITLE, and letting go calls it off. It cannot happen in a fight, or when a field is won with the button still down. RESET goes to the title as well. It used to start a new game at once.

**What it cost.** One byte of working memory. The title has a 4K bank to itself, and borrows the game's memory, since a new game clears it.

**What went wrong.** The first bell was so wide that it looked like a sunrise, and the second like a tree. Four new checks failed at first: the checks were looking for the title in memory that the game leaves as it was. They look at the picture now. The checks also run four at a time, which more than halved the wait.

**Measured again,** since every game now starts from a different moment: North Field 11 running and 18 winning first, Mill Field 22 and 24, Cross Field 0 and 19, out of 24. Nothing has moved that matters.
