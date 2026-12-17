# Put your own 2K ROM at rom/combat.a26, then:
#
#   make          both cartridges: 4K with the small menu, 8K with the title screen
#   make plain    4K with no name and no menu, as the original
#   make page     the web page that patches and plays a visitor's own ROM
#   make run      play the 8K one in Stella      make run4    play the 4K one
#
# Options:  LEVEL=1 easy, 2 normal, 3 hard: the level at power on
#           NAME=WORD, up to six letters, for the name on the title

ROM = rom/combat.a26
NAME = TANKS
LEVEL = 2
HUES = -DNAMEHUE=16 -DKINDHUE=14
DASM = dasm src/opponent.asm -Isrc -Ibuild -f3 -DDEFLEVEL=$(LEVEL) $(HUES)
SRC = Makefile src/opponent.asm src/menu.inc build/routes.inc build/name.inc tools/patch.py

all: build/combat-4k.bin build/combat-8k.bin
plain: build/combat-plain.bin

build/routes.inc: tools/routes.py $(ROM)
	mkdir -p build
	python3 tools/routes.py $(ROM) $@

build/name.inc: tools/name.py Makefile
	mkdir -p build
	python3 tools/name.py $(NAME) $@

build/title.inc: tools/title.py tools/name.py Makefile
	mkdir -p build
	python3 tools/title.py $(NAME) $@

build/combat-plain.bin: $(SRC)
	$(DASM) -DMENU=0 -obuild/plain.bin -lbuild/plain.lst -sbuild/plain.sym
	python3 tools/patch.py $(ROM) build/plain.bin build/plain.sym $@

build/combat-4k.bin: $(SRC)
	$(DASM) -DMENU=1 -obuild/small.bin -lbuild/small.lst -sbuild/small.sym
	python3 tools/patch.py $(ROM) build/small.bin build/small.sym $@

build/combat-8k.bin: $(SRC) src/title.asm build/title.inc
	$(DASM) -DMENU=2 -obuild/full.bin -lbuild/full.lst -sbuild/full.sym
	dasm src/title.asm -Isrc -Ibuild -f3 -DDEFLEVEL=$(LEVEL) -obuild/title.bin -lbuild/title.lst -sbuild/title.sym
	python3 tools/patch.py $(ROM) build/full.bin build/full.sym $@ build/title.bin

page/node_modules:
	cd page && npm ci

page: all plain page/node_modules
	cd page && node build.mjs

.PHONY: all plain page run run4 test

run: build/combat-8k.bin
	stella build/combat-8k.bin

run4: build/combat-4k.bin
	stella build/combat-4k.bin

test: all page
	node tools/test-menus.mjs
	node tools/test-page.mjs
	node tools/test-fields.mjs
	node tools/test-games.mjs
	for g in 1 2 3 4 5 6 7 8 9 10 11 12 13 14; do node tools/test.mjs $$g 130 wander; done
