; A computer opponent for the tank games of a two-player cartridge from 1977.
;
; This is only our own part. It holds none of the original program. The tool
; puts it in the upper half of a 4K cartridge, with the player's own ROM in the
; lower half, and points four places in that ROM at the routines here.
;
; The opponent only moves the second joystick and presses its button. Turning,
; driving, shooting and being hit all work as they do for a person. Touch the
; real second joystick and it hands over until the next game.

; MENU says which cartridge this is for:
;   0  4K, as the original: SELECT and RESET only
;   1  4K, with a name and a menu on the original's own select screen
;   2  8K, with a title screen in a bank of its own (title.asm)
; DEFLEVEL is the computer's level at power on: 1 easy, 2 normal, 3 hard.

	processor 6502

	IFNCONST MENU
MENU	= 1
	ENDIF
	IFNCONST DEFLEVEL
DEFLEVEL = 2
	ENDIF

; --- the console ---
WSYNC	= $02
COLUPF	= $08
COLUBK	= $09
CTRLPF	= $0A
PF0	= $0D
PF1	= $0E
PF2	= $0F
HMP0	= $20
CXP1FB	= $33		; bit 7: the second tank touched a wall
INPT4	= $3C
INPT5	= $3D
SWCHA	= $0280
SWCHB	= $0282
INTIM	= $0284		; what is left of the time before the picture, in 64s

; --- places in the original's memory, from the published disassembly ---
BINvar	= $80		; the game, from 0
BCDvar	= $81		; the same from 1, in tens and units
BILLIARD = $84		; bit 6: a shot must bounce before it counts
GUIDED	= $83		; bit 7: shells steer with the tank
CLOCK	= $86		; counts frames
SHOWSCR	= $87		; $0F: show the right score too
GameOn	= $88		; bit 7: a game is being played
DIRECTN	= $95		; headings: 0 right, 4 up, 8 left, 12 down
MisLife	= $99		; shell in flight if not 0
GameTimer = $DD
SCORE	= $A1
GAMVAR	= $A3		; which game
TankY0	= $A4
TankY1	= $A5
MissileY1 = $A7
Color0	= $D6
ColorPF	= $DA
ColorBK	= $DB
LORES	= $B5		; where the walls are drawn from
ScanLine = $B4
START	= $F000
MLOOP	= $F014
NEWGAME	= $F15D		; what it does when RESET is pressed
ClrGam	= $F1A3		; set up the game BINvar says, and show its number
SCROT	= $F1F2

; --- scratch bytes of its own, free at the moment we run ---
PTR	= $D1
MISS	= $D2
ADX	= $D3
ADY	= $D4
WAY	= $D5		; bit 7: it is to the left. bit 6: it is above

; --- memory it does not use ---
SH	= $CD		; sideways move this frame: tank 0, 1, shell 0, 1
HX	= $E6		; the player's tank, across
CX	= $E7		; our tank, across
SX	= $E8		; our shell, across
KX	= $E9		; where we last saw the player
KY	= $EA
STICK	= $EB		; our joystick, as the console would read it
FIRE	= $EC		; $00 pressed, $80 not
FLAGS	= $ED		; see below
TX	= $EE		; the point we are heading for
TY	= $EF
NODE	= $F0		; the turning point we are heading for, or minus for none
LX	= $F1		; looking for walls between us and the player: the cell
LY	= $F2
LERR	= $F3
LCNT	= $F4
LMAJ	= $F5		; the longer side, in cells
LMIN	= $8F		; the shorter side
LEVEL	= $F6		; 0 a second person, 1 easy, 2 normal, 3 hard
PREV	= $F7		; the menu: the joystick and button last time
HOLD	= FIRE		; how long the joystick has been held
LINE	= PTR

HANDED	= $80		; a person has the second joystick
CLEAR	= $40		; heading straight for the player, with nothing between
LOOKING	= $20		; still checking
LEFTW	= $01		; the check goes left
UPW	= $02		; the check goes up
BUMPED	= $10		; we hit a wall
DETOUR	= $08		; so go round by the turning points, even if we can see them
DOWNISH	= $04		; it is longer up and down than across

	org $F800

; --- in place of reading both joysticks ---
PadHook
	lda SWCHA
	bit FLAGS
	bmi PadReal
	and #$F0
	ora STICK
PadReal	rts

; --- in place of reading a button. Minus clear means pressed ---
TrigHook
	bit GameOn
	bpl TrigNo
	cpx #1
	bne TrigReal
	lda FLAGS
	bmi TrigReal
	lda FIRE
	rts
TrigReal lda INPT4,x
	rts
TrigNo	lda #$80
	rts

; --- in place of setting a sideways move: the same, and keep a copy ---
MoveHook
	sta HMP0,x
	sta SH,x
	and #$0F
	rts

; --- once a frame, before the score is worked out ---
Frame
	IF MENU == 2
	lda SWCHB		; SELECT goes back to the title
	and #$02
	bne NoSelect
	jmp ToTitle
NoSelect
	ENDIF
	lda SWCHB
	lsr
	bcs NoReset
	jsr Ready
NoReset
	bit GameOn
	bmi Playing
	IF MENU == 0
	jmp SCROT
	ENDIF
	IF MENU == 1
	jmp Menu
	ENDIF
	IF MENU == 2
	lda GameTimer		; over: the button goes back to the title, but not at
	cmp #3			; once, or the last shot of the game would do it
	bcc Out
	bit INPT4
	bmi Out
	jmp ToTitle
	ENDIF
Playing
	bit CXP1FB
	bpl NoBump
	bit FLAGS		; only if we were driving straight at them
	bvc NoBump
	lda FLAGS
	ora #BUMPED
	sta FLAGS
NoBump	ldx #1			; follow the tanks sideways: new = old - move
Track	lda SH,x
	jsr Signed
	lda HX,x
	jsr Moved
	sta HX,x
	lda #0
	sta SH,x
	dex
	bpl Track
	lda MisLife+1
	bne InAir
	lda CX
	sta SX
	bne Wiped
InAir	lda SH+3
	jsr Signed
	lda SX
	jsr Moved
	sta SX
Wiped	lda #0
	sta SH+3

	lda FLAGS
	bmi Out
	lda SWCHA		; has a person picked up the second joystick?
	and #$0F
	cmp #$0F
	bne Hand
	bit INPT5
	bmi Think
Hand	lda #HANDED
	sta FLAGS
Out	jmp SCROT

; A thought takes sixteen frames, about a quarter of a second. The joystick
; changes every fourth frame; the rest go on looking for walls.
Think	lda INTIM		; the original is busy this frame: do not think
	cmp #11
	bcc Out
	lda CLOCK
	and #$0F
	beq Look
	cmp #$0F
	bne NotLast
	jmp Decide
NotLast	and #$03
	cmp #$02
	beq ToAct

; --- go along that line a few cells at a time, until a wall or the player ---
March	lda FLAGS
	and #LOOKING
	beq MarchX
	ldx #3
	stx PTR
Step	lda INTIM
	cmp #9
	bcc MarchX
	dec LCNT
	bmi MarchX		; got there: leave LOOKING set, LCNT minus
	ldx #1
	lda FLAGS
	and #DOWNISH
	bne Major
	dex
Major	jsr Along
	jsr Solid		; look here too, or a line slips past a corner
	bne Wall
	lda LERR
	sec
	sbc LMIN
	bcs NoMinor
	adc LMAJ
	sta LERR
	ldx #0
	lda FLAGS
	and #DOWNISH
	bne Minor
	inx
Minor	jsr Along
	jsr Solid
	bne Wall
	beq Stepped
NoMinor	sta LERR
Stepped	dec PTR
	bne Step
	beq MarchX
Wall	lda FLAGS
	and #$FF-LOOKING
	sta FLAGS
MarchX	jmp SCROT
ToAct	jmp Act

; --- where is the player? Start checking the line to them ---
Look	ldx LEVEL		; the lower levels are slow to see you have moved
	lda CLOCK
	and Waits-1,x
	bne NotSeen
	lda GAMVAR
	and #$81
	cmp #1
	bne Seen
	lda Color0		; an invisible tank: use only what can be seen
	cmp ColorBK
	beq NotSeen
Seen	lda HX
	sta KX
	lda TankY0
	jsr HalfY
	sta KY
NotSeen
	lda FLAGS		; a long check may take two thoughts
	and #LOOKING
	beq Begin
	lda LCNT
	bpl LookX
Begin	lda #LOOKING
	sta WAY
	lda CX
	lsr
	lsr
	sta LX
	lda KX
	lsr
	lsr
	sec
	sbc LX
	bcs LookR
	eor #$FF
	adc #1
	inc WAY			; LEFTW
LookR	sta LMAJ
	jsr OwnY
	lsr
	lsr
	sta LY
	lda KY
	lsr
	lsr
	sec
	sbc LY
	bcs LookD
	eor #$FF
	adc #1
	inc WAY			; UPW
	inc WAY
LookD	cmp LMAJ
	bcc Across
	ldx LMAJ
	stx LMIN
	sta LMAJ
	lda WAY
	ora #DOWNISH
	sta WAY
	bne Started
Across	sta LMIN
Started	lda LMAJ
	sta LCNT
	lsr
	sta LERR
	lda FLAGS
	and #CLEAR+BUMPED+DETOUR
	ora WAY
	sta FLAGS
LookX	jmp SCROT

Solid	lda LY			; the lower half mirrors the upper
	cmp #12
	bcc UpperY
	eor #$FF
	adc #23
UpperY	clc
	adc #4
	tay
	lda LX			; and the right half the left
	cmp #20
	bcc LeftX
	eor #$FF
	adc #39
LeftX	tax
	cpx #4
	bcc InPF0
	cpx #12
	bcc InPF1
	lda (LORES+4),y
	bcs Test
InPF1	lda (LORES+2),y
	bcc Test
InPF0	lda (LORES),y
Test	and ColMask,x
	rts

Along	lda FLAGS		; move LX or LY one cell the right way
	and SignBit,x
	bne Back
	inc LX,x
	rts
Back	dec LX,x
	rts
SignBit	.byte LEFTW, UPW

Signed	lsr
	lsr
	lsr
	lsr
	eor #8
	sta PTR
	rts

Moved	sec
	sbc PTR
	clc
	adc #8
	cmp #160		; off one side and back on the other, as the picture does
	bcc MovedX
	cmp #208
	bcs OffLeft
	sbc #159		; (carry is clear, so this takes 160)
	rts
OffLeft	sbc #96
MovedX	rts

OwnY	lda TankY1
HalfY	sec
	sbc #39
	lsr
	rts

; --- a new game: where the original puts the tanks, and nothing known yet ---
Ready	lda #15
	sta HX
	sta KX
	sta TX
	sta STICK		; (15 is also a joystick left alone)
	lda #147
	sta CX
	lda #48
	sta KY
	sta TY
	IF MENU == 0
P_LEVEL	lda #DEFLEVEL
	sta LEVEL
	ENDIF
	lda #$80
	sta FIRE
	sta NODE
	ldx LEVEL		; level 0 hands the tank to a second person
	beq Person
	and GAMVAR		; so do the plane games
Person	sta FLAGS
	rts

; which turning point to make for, from A across and Y down
Nearest	ldx #0
	stx WAY
	cmp #80
	bcc N1
	eor #$FF
	sbc #96			; 159 - it
	ldx #8
	stx WAY
N1	lsr
	lsr
	lsr
	sta PTR
	tya
	cmp #48
	bcc N2
	eor #$FF
	sbc #160		; 95 - it
	tax
	lda WAY
	ora #16
	sta WAY
	txa
N2	lsr
	lsr
	lsr
	tay
	lda Tens,y
	clc
	adc PTR
	tay
	jsr Maze
	beq N3
	tya
	clc
	adc #60
	tay
N3	lda Enter,y
	eor WAY
	rts

; --- nothing between us: go for the player. Otherwise, round the walls ---
Decide	lda GAMVAR
	bmi Straight		; planes: no walls
	and #$0C
	cmp #$04
	beq Straight		; nor in the open field
	lda FLAGS
	and #LOOKING
	beq Round
	lda LCNT
	bmi Straight
	lda FLAGS		; not finished: carry on as we were
	and #CLEAR
	bne ToThem
	ldx NODE
	bpl OnRoute
	bmi Afresh
Straight
	lda FLAGS
	and #BUMPED+DETOUR
	beq Free
	and #BUMPED
	beq Round
	lda FLAGS		; caught on a corner
	and #$FF-CLEAR-BUMPED
	ora #DETOUR
	sta FLAGS
	bne Afresh		; always
Free	lda FLAGS
	ora #CLEAR
	sta FLAGS
	bne ToThem		; keep the route, in case they go out of sight again
Blind	lda #$80
	sta NODE
ToThem	lda KX
	sta TX
	lda KY
	sta TY
	bpl NotYet		; always

Round	lda FLAGS
	tay
	and #$FF-CLEAR
	sta FLAGS
	lda GameTimer		; every half a minute, forget the route and start again
	and #$1F
	beq Afresh
	ldx NODE
	bmi Afresh
	tya
	and #CLEAR
	beq OnRoute
	txa			; just lost sight of them: back to the route
	jmp SetNode
OnRoute	lda TX			; at the turning point yet?
	sec
	sbc CX
	clc
	adc #3
	cmp #7
	bcs NotYet
	jsr OwnY
	sec
	sbc TY
	clc
	adc #3
	cmp #7
	bcc Arrived
NotYet	jmp SCROT

Afresh	jsr OwnY		; the first turning point, from where we are
	tay
	lda CX
	jsr Nearest
	bpl SetNode		; always

Arrived	lda FLAGS
	and #$FF-DETOUR-BUMPED
	sta FLAGS
	lda KX			; the next one, on the way to the one by the player
	ldy KY
	jsr Nearest
	sta PTR
	lda NODE
	and #$18
	sta WAY
	eor PTR
	tax
	and #7
	sta PTR
	txa
	lsr
	lsr
	lsr
	tay
	clc
	lda NODE
	and #7
	tax
	jsr Maze
	beq A4
	txa
	adc #POINTS
	tax
	iny
	iny
	iny
	iny
A4	lda Columns,y
	adc PTR
	sta PTR
	lda Rows,x
	adc PTR
	tay
	lda Hop,y
	eor WAY
	cmp NODE
	bne SetNode
	jmp Blind		; none nearer: feel the way from here

SetNode	sta NODE
	and #7
	tay
	jsr Maze
	beq S1
	tya
	clc
	adc #POINTS
	tay
S1	lda NODE
	cmp #16			; flipped up and down? Sets the carry
	lda PointY,y
	bcc S2
	eor #$FF
	adc #95
S2	sta TY
	lda NODE
	and #8
	cmp #8
	lda PointX,y
	bcc S3
	eor #$FF
	adc #159
S3	sta TX
	jmp SCROT

Maze	lda GAMVAR		; zero: the harder one
	and #$0C
	rts

; --- work the joystick ---
Act	ldx LEVEL
	lda CLOCK		; they also sit still some of the time
	and Waits-1,x
	bpl Awake
	lda #$0F
	ldy #$80
	jmp SetPad
Awake	lda #0
	sta WAY
	bit GUIDED
	bpl FromTank
	lda MisLife+1
	beq FromTank
	lda SX			; a steered shell is in the air: aim from the shell
	sta ADX
	lda KX
	sta TX
	lda KY
	sta TY
	lda MissileY1
	sec
	sbc #33
	lsr
	sta ADY
	bpl Aim			; always
FromTank
	lda CX
	sta ADX
	jsr OwnY
	sta ADY

Aim	lda TX
	sec
	sbc ADX
	bcs GoRight
	eor #$FF
	adc #1
	ldx #$80
	stx WAY
GoRight	sta ADX
	lda FLAGS
	and #CLEAR
	beq Plain
	bit BILLIARD
	bvs Bank
Plain	lda TY
	sec
	sbc ADY
	bcs GoDown
	eor #$FF
	adc #1
GoUp	sta ADY
	lda WAY
	ora #$40
	sta WAY
	bne Slope
Bank	lda TY			; a shot must bounce: aim at the player's reflection
	clc
	adc ADY
	cmp #96
	bcs BankLow
	sbc #7			; off the top wall
	jmp GoUp
BankLow	eor #$FF		; off the bottom wall
	clc
	adc #185
GoDown	sta ADY

	; which of five slopes, from level (0) to upright (4), and how far off it?
Slope	lda ADX
	lsr
	sta MISS		; half across
	lsr			; a quarter across
	cmp ADY
	bcs Level
	eor #$FF
	sec
	adc ADX			; three quarters across
	cmp ADY
	bcs Shallow
	lda ADX
	clc
	adc MISS		; one and a half across
	cmp ADY
	bcs Diagonal
	lda ADY
	lsr
	sta MISS		; half down
	lsr
	cmp ADX
	bcc Steep
	lda ADX
	ldx #4
	bne Sloped
Level	lda ADY
	ldx #0
	beq Sloped
Shallow	lda ADY
	ldx #1
	bne Differ
Diagonal lda ADX
	sta MISS
	lda ADY
	ldx #2
	bne Differ
Steep	lda ADX
	ldx #3
Differ	sec
	sbc MISS
	bcs Sloped
	eor #$FF
	adc #1
Sloped	sta MISS

	; turn the slope into one of sixteen headings
	txa
	bit WAY
	bmi Left
	bvs Headed		; right and up
	eor #$FF		; right and down: 0 - it
	clc
	adc #1
	jmp Headed
Left	bvc LeftDown
	eor #$FF		; left and up: 8 - it
	clc
	adc #9
	bpl Headed		; always
LeftDown clc
	adc #8
Headed	sec
	sbc DIRECTN+1
	and #$0F
	tax			; how far to turn, 0 to 15

	ldy #$80		; button up
	lda Turn,x
	bit GUIDED
	bpl Ahead
	ldx MisLife+1
	beq Ahead
	iny			; ($81: button up, but a shell is out)
	ora #$01		; steering a shell: stand still
	bne SetPad
Ahead	cmp #$0E		; pointing the right way?
	bne SetPad
	tax
	lda FLAGS
	and #CLEAR
	beq NoShot
	lda MISS
	cmp #5
	bcs NoShot
	lda ADY
	lsr
	clc
	adc ADX
	cmp #88			; a shell only flies so far
	bcs NoShot2
	ldy LEVEL		; and are not always ready to fire
	lda CLOCK
	and Waits-1,y
	bne NoShot2
	tay			; it would hit: fire, and keep rolling
	lda MisLife+1
	bne NoShot
	lda FIRE
	cmp #$80
	beq NoShot
	lda FLAGS		; the last one missed: try from somewhere else
	ora #BUMPED
	sta FLAGS
	bne NoShot
NoShot2	ldy #$80
NoShot	txa
SetPad	sta STICK
	sty FIRE
	jmp SCROT

; the joystick for each amount of turn. A 0 bit is a push: 1 up, 4 left, 8 right
Turn	.byte $0E,$0A,$0B,$0B,$0B,$0B,$0B,$0B
	.byte $0B,$07,$07,$07,$07,$07,$07,$06

Waits	.byte $F0,$30,$00	; looks for you, and fires, every four seconds, one, always
Columns	.byte 0,6,12,18, 0,4,8,12
Rows	.byte 0,24,48,72,96,120,144,160,176,192
Tens	.byte 0,10,20,30,40,50
ColMask	.byte $10,$20,$40,$80
	.byte $80,$40,$20,$10,$08,$04,$02,$01
	.byte $01,$02,$04,$08,$10,$20,$40,$80

	include "routes.inc"

	IF MENU == 1
	include "menu.inc"
	ENDIF

	IF MENU == 2
; --- the way between the two banks; the same in both (see title.asm) ---
FromTitle			; the title leaves everything up to $E5 clear,
	ldx #$FF
	txs
	lda #$10		; BINvar the game, and BCDvar its number less one
	sta SWCHB+1
	jsr ClrGam
	jsr NEWGAME
	jsr Ready
	jmp MLOOP
	echo "Opponent: ", [$FFE0 - *]d, "bytes free"
	org $FFE0
ToTitle	sta $FFF8
	jmp ToTitle		; (the title's bank has its own address here)
	sta $FFF9
	jmp FromTitle
Cold	sta $FFF8
	jmp Cold
	org $FFFA
	.word Cold, Cold, Cold
	ELSE
	echo "Opponent: ", [$FFFC - *]d, "bytes free"
	org $FFFC
	.word START, START
	ENDIF
