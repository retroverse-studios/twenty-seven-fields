# The open world. Needs dasm and Python 3; `make check` needs the 2600 checker.
all: build/twenty-seven-fields.bin

build/places.inc: tools/country.py
	mkdir -p build
	python3 tools/country.py build

build/title.inc: tools/title.py tools/country.py
	mkdir -p build
	python3 tools/title.py build

build/twenty-seven-fields.bin: src/world.asm src/titlescreen.inc src/small1.inc src/small2.inc build/places.inc build/title.inc
	dasm src/world.asm -Ibuild -Isrc -f3 -o$@ -lbuild/world.lst -sbuild/world.sym

run: all
	stella build/twenty-seven-fields.bin

check: all
	node tools/check.mjs

.PHONY: all run check
