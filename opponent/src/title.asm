; The title screen for the 8K cartridge: bank 0. The game, with the computer's
; player, is bank 1 (opponent.asm with MENU = 2).
;
; The name in colours, two machines of the chosen kind chasing each other, and
; the options in small letters. Up and down choose a line, left and right change
; it, and the button (or RESET) starts. SELECT steps through the games.

	processor 6502

	IFNCONST DEFLEVEL
DEFLEVEL = 2
	ENDIF

VSYNC	= $00
VBLANK	= $01
WSYNC	= $02
NUSIZ0	= $04
NUSIZ1	= $05
COLUP0	= $06
COLUP1	= $07
COLUPF	= $08
COLUBK	= $09
CTRLPF	= $0A
REFP0	= $0B
REFP1	= $0C
PF0	= $0D
PF1	= $0E
PF2	= $0F
RESP0	= $10
AUDC0	= $15
AUDF0	= $17
AUDV0	= $19
GRP0	= $1B
GRP1	= $1C
ENAM0	= $1D
ENAM1	= $1E
HMP0	= $20
VDELP0	= $25
VDELP1	= $26
HMOVE	= $2A
HMCLR	= $2B
CXCLR	= $2C
INPT4	= $3C
SWCHA	= $0280
SWCHB	= $0282
INTIM	= $0284
TIM64T	= $0296

; --- kept while a game is played (the game's bank leaves these alone) ---
LEVEL	= $F6		; 0 two people, 1 easy, 2 normal, 3 hard
GAME	= $F7		; the game, from 0

; --- the title's own ---
TICK	= $80
LINE	= $81		; which option is chosen: 0 kind, 1 game, 2 rival
KIND	= $82
PREV	= $83		; joystick, button and SELECT, last time
HELD	= $84
ARMED	= $85		; the button has been up since we got here
BEEP	= $86
ROAD	= $87		; how far along the chase is
BACKW	= $88		; 0 heading right, 8 heading left
SHELL	= $89		; where the shell is, or 0
FLASH	= $8A		; the leader has been hit
X0	= $8B		; leader, follower, shell, as drawn
X1	= $8C
X2	= $8D
TMP	= $8E
CNT	= $8F
BG	= $90		; pointers for the chase
S0	= $92
S1	= $94
ROWS	= $96		; the six lines: where their words are
COLS	= $A2		; and their colours
P	= $A8		; six pointers for the line being drawn

GAP	= 56		; between leader and follower
WIDE	= 144		; a machine is sixteen dots wide

	org $F000
	rorg $F000

Fresh
P_LEVEL	lda #DEFLEVEL
	sta LEVEL
	lda #0
	sta GAME
Title	sei
	cld
	ldx #$FF
	txs
	lda #0
	ldx #$F5		; everything but LEVEL and GAME
Clear	sta $00,x
	dex
	bne Clear
	sta VSYNC
	lda #2			; we came from the top of a frame of the game: see it out
	sta VBLANK
	ldx #200
	jsr Skip

Frame	lda #2
	ldx #3
	sta WSYNC
	sta VBLANK
	sta WSYNC
	sta VSYNC
Sync	sta WSYNC
	dex
	bne Sync
	stx VSYNC
	lda #43
	sta TIM64T

	inc TICK
	jsr Controls
	jsr Words
	jsr Chase

	ldx #0			; place the two machines and the shell
	lda X0
	jsr Place
	inx
	lda X1
	jsr Place
	inx
	lda X2
	jsr Place
	sta WSYNC
	sta HMOVE

Wait	ldx INTIM
	bne Wait
	sta WSYNC
	stx VBLANK

; --- the picture, 192 lines ---
	ldx #17
	jsr Skip

	ldy #39
N_Line	lda NameCol,y
	cpy CNT			; a glint runs down it now and then
	bne N_Dull
	lda #$0E
N_Dull	sta WSYNC
	sta COLUPF
	lda PF0L,y
	sta PF0
	lda PF1L,y
	sta PF1
	lda PF2L,y
	sta PF2
	nop
	lda PF0R,y
	sta PF0
	lda PF1R,y
	sta PF1
	nop
	lda PF2R,y
	sta PF2
	dey
	bpl N_Line
	sta WSYNC
	lda #0
	sta PF0
	sta PF1
	sta PF2
	ldx #5
	jsr Skip

	ldy #31
C_Line	lda (S0),y
	sta WSYNC
	sta GRP0
	lda (S1),y
	sta GRP1
	lda (BG),y
	sta COLUBK
	lda ShellRow,y
	ldx SHELL
	bne C_Shell
	lda #0
C_Shell	sta ENAM0
	dey
	bpl C_Line
	sta WSYNC
	lda #0
	sta GRP0
	sta GRP1
	sta COLUBK
	sta ENAM0
	sta REFP0
	sta REFP1
	sta HMCLR

	lda #3			; now the sprites become the letters
	sta NUSIZ0
	sta NUSIZ1
	sta VDELP0
	sta VDELP1
	ldx #0
	lda #59
	jsr Place
	inx
	lda #67
	jsr Place
	sta WSYNC
	sta HMOVE

	ldx #0
W_Row	stx TMP
	sta WSYNC
	lda COLS,x
	sta COLUP0
	sta COLUP1
	txa
	asl
	tax
	lda ROWS+1,x
	sta P+1
	sta P+3
	sta P+5
	sta P+7
	sta P+9
	sta P+11
	lda ROWS,x
	clc
	sta P
	adc #5
	sta P+2
	adc #5
	sta P+4
	adc #5
	sta P+6
	adc #5
	sta P+8
	adc #5
	sta P+10
	sta WSYNC
	sta WSYNC
	lda #4
	sta CNT
	jsr Letters
	ldx TMP
	inx
	cpx #6
	bne W_Row
	ldx #9
	jsr Skip

; --- below the picture ---
	lda #2
	sta WSYNC
	sta VBLANK
	lda #34
	sta TIM64T
	lda #0
	sta VDELP0
	sta VDELP1
	jsr Beep
	jsr Glint
	lda GO
	beq Over
	jmp Start		; now, as the game needs time to set itself up
Over	lda INTIM
	bne Over
	jmp Frame

Skip	sta WSYNC
	dex
	bne Skip
	rts

; --- one line of letters, ten TV lines ---
	align 256
Letters
L_Row
	REPEAT 2
	ldy CNT
	lda (P),y
	sta GRP0
	sta WSYNC
	lda (P+2),y
	sta GRP1
	lda (P+4),y
	sta GRP0
	lda (P+6),y
	sta TMP2
	lda (P+8),y
	tax
	lda (P+10),y
	tay
	lda TMP2
	sta GRP1
	stx GRP0
	sty GRP1
	sta GRP0
	REPEND
	dec CNT
	bpl L_Row
	lda #0
	sta WSYNC
	sta GRP0
	sta GRP1
	sta GRP0
	sta GRP1
	rts
TMP2	= $B4
GO	= $B5		; the button says start

; --- put sprite X at dot A ---
Place	sec
	sta WSYNC
P_Step	sbc #15
	bcs P_Step
	eor #7
	asl
	asl
	asl
	asl
	sta HMP0,x
	sta RESP0,x
	rts

; --- the joystick and the switches ---
Controls
	lda SWCHB		; RESET starts at once
	lsr
	bcs C_NoRes
C_Go	lda #1			; (at the end of this frame)
	sta GO
	rts
C_NoRes	lsr			; SELECT, in the carry
	lda SWCHA
	and #$F0
	bcc C_Sel
	ora #$01		; bit 0: SELECT is up
C_Sel	bit INPT4
	bpl C_Down
	ora #$02		; bit 1: the button is up
C_Down	ldx PREV
	stx TMP
	sta PREV
	tay
	and #$02
	beq C_Stick
	txa			; the button is up. Was it down, and pressed since
	and #$02		; we got here? Then start
	bne C_Up
	lda ARMED
	bne C_Go
C_Up	lda #1
	sta ARMED
C_Stick	txa			; the first time: only look
	beq C_Out
	cpy TMP
	beq C_Same
	lda #0
	sta HELD
	beq C_Act
C_Same	inc HELD
	lda HELD
	cmp #26
	bcc C_Out
	lda #19
	sta HELD
C_Act	tya
	lsr
	bcs C_NoSel
	lda #1			; SELECT: the next game
	bne C_Game
C_NoSel	tya
	asl
	bcc C_Right
	asl
	bcc C_Left
	asl
	bcc C_Lower
	asl
	bcc C_Higher
C_Out	rts

C_Lower	ldx LINE
	inx
	cpx #3
	bcs C_Out
	bcc C_Line2
C_Higher
	ldx LINE
	dex
	bmi C_Out
C_Line2	stx LINE
	lda #20
	jmp C_Beep
C_Right	lda #1
	bne C_Change
C_Left	lda #$FF
C_Change
	ldx LINE
	beq C_Kind
	dex
	beq C_Game
	ldy KIND		; the rival: not in the plane games
	cpy #4
	bcs C_Out
	adc LEVEL		; (carry clear)
P_RIVAL	and #3
	sta LEVEL
	lda #12
	bne C_Beep
C_Kind	sta TMP
	lda KIND
C_KNext	clc
	adc TMP
	bpl C_K1
	lda #5
C_K1	cmp #6
	bcc C_K2
	lda #0
C_K2	tax
	lda FirstOf,x
	bpl C_Set
	txa			; minus: no games of this kind, so on to the next
	bpl C_KNext		; always
C_Game	clc
	adc GAME
	bpl C_G1
	lda #26
C_G1	cmp #27
	bcc C_Set
	lda #0
C_Set	sta GAME
	lda #12
C_Beep	sta AUDF0
	lda #4
	sta AUDC0
	sta BEEP
	rts

Start	lda #0			; leave things as the game expects them
	ldx #$E5-$80
S_Ram	sta $80,x
	dex
	bpl S_Ram
	ldx #$2B
S_Tia	sta $00,x
	dex
	bne S_Tia
	sta CXCLR		; or the title's shell counts as a hit
	ldx GAME
	stx $80			; its number from 0,
	lda InTens,x
	sta $81			; and in tens and units, less one
	jmp ToGame

Beep	lda BEEP
	beq B_Off
	dec BEEP
B_Off	sta AUDV0
	rts

; the glint: CNT is the name's line it is on
Glint	lda TICK
	lsr
	and #$7F
	sta CNT
	lda #60
	sec
	sbc CNT
	sta CNT
	rts

; --- which words and colours ---
Words	ldx GAME
	lda GameKind,x
	sta KIND
	ldy KIND
	lda KindWord,y
	ldx #0
	jsr Word
	ldy GAME
	lda GameWord,y
	jsr Word
	ldy GAME
	lda KIND
	cmp #4
	bcs W_Side
	ldy LEVEL
	lda RivalWord,y
	bcc W_Put
W_Side	lda SideWord,y
W_Put	jsr Word
	ldy GAME
	lda FieldWord,y
	jsr Word
	ldy GAME
	lda ShotWord,y
	jsr Word
	lda #HINT
	jsr Word

	ldx #5
W_Col	lda LineCol,x
	cpx LINE
	bne W_Dim
	lda #$0E
W_Dim	sta COLS,x
	dex
	bpl W_Col
	lda TICK		; FIRE STARTS comes and goes
	and #$20
	bne W_On
	sta COLS+5
W_On	rts

Word	tay
	lda WordLo,y
	sta ROWS,x
	inx
	lda WordHi,y
	sta ROWS,x
	inx
	rts

LineCol	.byte $98,$98,$98,$26,$26,$46

; --- the chase ---
Chase	lda #5			; both twice as wide; shells two dots
	sta NUSIZ1
	lda #$15
	sta NUSIZ0
	ldx KIND
	lda PaintA,x
	sta COLUP0
	lda PaintB,x
	sta COLUP1
	lda BgLo,x
	sta BG
	lda BgHi,x
	sta BG+1

	cpx #4			; planes are quicker than tanks
	bcs H_Move
	lda TICK
	lsr
	bcc H_Still
H_Move	inc ROAD
H_Still	lda ROAD
	cmp #WIDE+GAP
	bcc H_On
	lda #0			; both gone: back the other way, changed places
	sta ROAD
	sta SHELL
	sta FLASH
	lda BACKW
	eor #8
	sta BACKW
H_On	lda BACKW
	sta REFP0
	sta REFP1

	lda TICK		; which of its two pictures
	lsr
	lsr
	and #1
	sta TMP
	txa
	asl
	ora TMP
	tay
	lda ShapeLo,y
	sta S0
	sta S1
	lda ShapeHi,y
	sta S0+1
	sta S1+1

	; the follower fires now and then, and the shell runs to the leader
	lda SHELL
	beq H_Load
	clc
	adc #3
	sta SHELL
	cmp ROAD
	bcc H_Fly
	lda #0
	sta SHELL
	lda #14
	sta FLASH
H_Fly	jmp H_Where
H_Load	lda ROAD
	cmp #GAP+16
	bcc H_Where
	cmp #WIDE-8
	bcs H_Where
	and #$1F
	bne H_Where
	lda ROAD
	sec
	sbc #GAP-16
	sta SHELL

	; where they all are on the screen
H_Where	lda ROAD
	jsr Across
	bcc H_L1
	jsr Hide
	lda #0
H_L1	ldx BACKW		; heading left, the blue one leads
	beq H_L2
	sta X1
	bne H_F
H_L2	sta X0
H_F	lda ROAD
	sec
	sbc #GAP
	bcc H_Gone
	jsr Across
	bcc H_F1
H_Gone	lda BACKW
	eor #8
	tay
	jsr HideY
	lda #0
H_F1	ldx BACKW
	beq H_F2
	sta X0
	bne H_S
H_F2	sta X1
H_S	lda SHELL
	ldx BACKW
	beq H_S1
	lda #159
	sec
	sbc SHELL
H_S1	sta X2

	lda FLASH		; hit: the leader flickers
	beq H_Out
	dec FLASH
	and #2
	beq H_Out
	lda BACKW
	lsr
	lsr
	lsr
	tax
	lda #$0E
	sta COLUP0,x
H_Out	rts

; A along the road to A across the screen. Carry set if it is off the end
Across	cmp #WIDE
	bcs A_Out
	ldx BACKW
	beq A_Out		; (carry clear)
	eor #$FF
	adc #WIDE		; WIDE-1 - it
	clc
A_Out	rts

Hide	ldy BACKW
HideY	lda #<Nothing		; Y 0: the red one. 8: the blue one
	cpy #0
	bne H_Blue
	sta S0
	lda #>Nothing
	sta S0+1
	rts
H_Blue	sta S1
	lda #>Nothing
	sta S1+1
	rts

PaintA	.byte $1C,$1C,$0C,$0C,$46,$46
PaintB	.byte $9C,$9C,$02,$02,$1E,$1E
BgLo	.byte <Dusk,<Dusk,<Dusk,<Dusk,<Sky,<Sky
BgHi	.byte >Dusk,>Dusk,>Dusk,>Dusk,>Sky,>Sky
ShapeLo	.byte <Tank0,<Tank1,<Tank0,<Tank1,<Tank0,<Tank1,<Tank0,<Tank1,<Plane0,<Plane1,<Jet0,<Jet1
ShapeHi	.byte >Tank0,>Tank1,>Tank0,>Tank1,>Tank0,>Tank1,>Tank0,>Tank1,>Plane0,>Plane1,>Jet0,>Jet1

	include "title.inc"

	echo "Title: ", [$FFE0 - *]d, "bytes free"

; --- the way between the two banks; the same addresses in both ---
	org $FFE0
	rorg $FFE0
	sta $FFF8		; from the game: here is where it lands
	jmp Title
ToGame	sta $FFF9
	jmp ToGame		; (the game's bank has its own address here)
Cold	sta $FFF8
	jmp Fresh
	org $FFFA
	rorg $FFFA
	.word Cold, Cold, Cold
