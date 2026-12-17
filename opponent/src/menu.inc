; The small menu, on the original's own select screen.
;
; The game's number is the left score and the computer's level the right one.
; Left and right change the game, up and down the level, and letting go of the
; button starts. Level 0 is for two people.

; --- at power on, in place of setting up the first game ---
LOCK	= DEFLEVEL+1

Boot
P_LEVEL	lda #DEFLEVEL
	sta LEVEL
	sta GameTimer		; (a second to settle: see LOCK)
	jmp ClrGam

Menu	lda SHOWSCR		; a game has just been chosen: show the level too
	bne Shown		; (after a game, leave the score there)
P_SHOW	lda #$0F
	sta SHOWSCR
	lda LEVEL
	sta SCORE+1
Shown	lda INPT4
	asl
	lda SWCHA
	and #$F0
	adc #0			; bit 0 clear: button down
	ldx PREV
	sta PREV
	ldy GameTimer		; nothing for three seconds after a game, or the
P_LOCK	cpy #LOCK		; last shots would start another
	bcc MenuOut
	cpx PREV
	beq Same
	ldy #0
	sty HOLD
	lsr
	bcc MenuOut		; button down: wait until it is let go
	txa
	lsr
	bcs Push
	jsr NEWGAME
	jsr Ready
	jmp SCROT
Same	inc HOLD		; held: again after half a second, then faster
	lda HOLD
	cmp #30
	bcc MenuOut
	lda #22
	sta HOLD
Push	lda PREV
	asl
	bcc GoNext
	asl
	bcc GoBack
	asl
	bcc Easier
	asl
	bcs MenuOut
	ldx LEVEL
	inx
P_TOP	cpx #4
	bcs MenuOut
	bcc NewLev
Easier	ldx LEVEL
	dex
	bmi MenuOut
NewLev	stx LEVEL
	lda #1
	bne Number
GoBack	lda #2
	dec BINvar
	bpl Number
	lda #26			; from the first game to the last
	sta BINvar
	lda #$26
	bne Numbered
Number	sta PTR			; ClrGam adds one to the number shown
	lda BCDvar
	sed
	sec
	sbc PTR
	cld
Numbered sta BCDvar
	jmp Chosen
GoNext	ldx BINvar
	inx
	cpx #27
	bcc Within
	ldx #0			; from the last game to the first
	stx BCDvar
Within	stx BINvar
Chosen	jsr ClrGam
MenuOut	jmp SCROT

; --- the name, between the scores and the top of the field ---
; Called at the start of the field's first line, in place of setting CTRLPF.
BAND	= 64			; TV lines it takes, a multiple of 8

NameHook
	bit GameOn
	bpl Show
NoName	lda #$05
	sta CTRLPF
K_Wait	rts
Show	lda #0
	sta COLUBK
	sta CTRLPF
	ldx #9
N_1	sta WSYNC
	dex
	bne N_1
	lda #31
	sta LINE
	ldy #4
N_Row	ldx #5
N_Line	sta WSYNC
	lda LINE
	lsr
P_HUE	ora #NAMEHUE
	sta COLUPF
	lda NameG,y
	sta PF0
	lda NameG+5,y
	sta PF1
	lda NameG+10,y
	sta PF2
	lda NameG+15,y
	sta PF0
	lda NameG+20,y
	sta PF1
	lda NameG+25,y
	sta PF2
	dec LINE
	dex
	bpl N_Line
	dey
	bpl N_Row
	lda #0			; black on black for a few lines
	sta COLUPF
	ldx #6
N_3	sta WSYNC
	dex
	bne N_3
	ldx #4			; under it, the kind of game
	bit GAMVAR
	bpl K_Tank
	ldx #9
	bvc K_Got		; a biplane
	ldx #14
	bne K_Got		; a jet
K_Tank	bvc K_NoP
	ldx #19			; the shells bounce
K_NoP	lda GAMVAR
	lsr
	bcc K_Got
	ldx #24			; they cannot be seen
K_Got	lda #5
	sta LINE
K_Row	ldy #2
K_Line	sta WSYNC
	lda #0
	sta PF0
	sta PF1
	lda KindA,x
	sta PF2
P_KIND	lda #KINDHUE
	sta COLUPF
	jsr K_Wait		; (twelve cycles)
	lda KindB,x
	sta PF0
	lda KindC,x
	sta PF1
	lda #0
	sta PF2
	dey
	bpl K_Line
	dex
	dec LINE
	bne K_Row
	ldx #BAND-40-21
N_2	sta WSYNC
	sta PF0
	sta PF1
	dex
	bne N_2
	lda ColorPF
	sta COLUPF
	lda ColorBK
	sta COLUBK
	lda #$20+BAND
	sta ScanLine
	jmp NoName

	include "name.inc"
