ROM = rom/combat.a26

all: build/combat-opponent.bin

build/routes.inc: tools/routes.py $(ROM)
	mkdir -p build
	python3 tools/routes.py $(ROM) build/routes.inc

build/combat-opponent.bin: src/opponent.asm build/routes.inc tools/patch.py
	dasm src/opponent.asm -Ibuild -f3 -obuild/opponent.bin -lbuild/opponent.lst -sbuild/opponent.sym
	python3 tools/patch.py $(ROM) build/opponent.bin build/opponent.sym $@

run: all
	stella build/combat-opponent.bin

test: all
	for g in 1 2 3 4 5 6 7 8 9 10 11 12 13 14; do node tools/test.mjs $$g 130 wander; done
