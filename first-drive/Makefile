# The first drive. Needs dasm and Python 3; `make check` needs the 2600 checker.
all: build/first-drive.bin

build/places.inc: tools/country.py
	mkdir -p build
	python3 tools/country.py build

build/first-drive.bin: src/drive.asm src/small1.inc src/small2.inc build/places.inc
	dasm src/drive.asm -Ibuild -Isrc -f3 -o$@ -lbuild/drive.lst -sbuild/drive.sym

run: all
	stella build/first-drive.bin

check: all
	node tools/check.mjs

.PHONY: all run check
