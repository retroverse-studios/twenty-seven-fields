; The title: the name, the bell between two tanks, and twenty-seven fields. It
; has a bank to itself and its own frame, and may use any of the memory, since
; a new game clears it. The bell rings three times and stops. Fire starts.
;
; It is entered below the picture with the timer running, and leaves the same way.

HEDGECOL = $B2
Title	ldx #$FF
	txs
	inx
	stx was			; let go of the button first
	stx frame
	stx AUDV0
	stx AUDV1
	lda #191
	sta ring
	jmp T_Over

T_Main	lda #2
	sta WSYNC
	sta VBLANK
	sta VSYNC
	sta WSYNC
	sta WSYNC
	lda #47
	sta WSYNC
	sta TIM64T
	lda #0
	sta VSYNC
	inc frame
	sta GRP0
	sta GRP1
	sta GRP0
	sta ENAM0
	sta ENAM1
	sta PF0
	sta PF1
	sta PF2
	sta CTRLPF
	jsr T_Six
	lda #<T_TWENTY
	ldx #7
	jsr T_Point
T_Wait	lda INTIM
	bne T_Wait
	lda #$80
	sta WSYNC
	sta COLUBK
	sta VBLANK		; bit 1 is clear: the picture is on
	ldy #8
	jsr T_Skip
	lda #$0E
	sta COLUP0
	sta COLUP1
	ldy #6
	jsr T_Text
	lda #<T_SEVEN
	ldx #7
	jsr T_Point
	sta WSYNC
	ldy #6
	jsr T_Text
	ldy #7
	jsr T_Skip

; FIELDS, in blocks: the two halves of the line are different
	ldx #0
	ldy #6
T_Blk	sta WSYNC
	lda BigCol,x
	sta COLUPF
	lda SkyCol,x
	sta COLUBK		; 14
	lda #0
	sta PF0			; 19
	lda F1L,x
	sta PF1			; 26
	lda F2L,x
	sta PF2			; 33
	lda F0R,x
	sta PF0			; 40
	lda F1R,x
	sta PF1			; 47
	lda F2R,x
	sta PF2			; 54
	dey
	bne T_Blk
	ldy #6
	inx
	cpx #7
	bne T_Blk
	sta WSYNC
	lda #0
	sta PF0
	sta PF1
	sta PF2
	lda #$36
	sta COLUBK

; the bell, and a tank each side of it. The tanks are one player, twice: between
; the two it changes colour and turns round
	lda #4
	sta NUSIZ0
	lda #5
	sta NUSIZ1
	lda #0
	sta VDELP0
	sta VDELP1
	sta WSYNC
	lda #$1C
	sta COLUP1		; 5
	lda #1
	sta CTRLPF		; 10
	ldx #11
	ldy #4
T_P1	dey
	bne T_P1		; 33
	sta RESP0		; 36
	nop
	nop
	nop
	sta RESP1		; 45
T_Bell	ldy #2
T_B1	sta WSYNC
	lda BellSky,x
	sta COLUBK
	lda SideTank,x
	sta GRP0
	lda Bell,x
	sta GRP1		; 21
	lda #$42
	sta COLUP0
	lda #0
	sta REFP0		; 31
	nop
	nop
	nop
	nop
	nop
	lda #$82
	sta COLUP0		; 46: past the first, and before the second
	lda #8
	sta REFP0		; 51
	dey
	bne T_B1
	dex
	bpl T_Bell

; the country: a hedge, then a row of fields, five times. While the hedge is
; drawn everything is its colour, so the next row can be set up unseen
	inx
T_Land	ldy #HEDGECOL
	lda #0
	sta WSYNC
	sty COLUBK
	sty COLUPF
	sta GRP0
	sta GRP1
	lda P0,x
	sta PF0
	lda P1,x
	sta PF1
	lda P2,x
	sta PF2
	ldy Hedge,x
	dey
	beq T_Rows
T_H1	sta WSYNC
	dey
	bne T_H1
T_Rows	ldy High,x
T_L1	sta WSYNC
	lda ColA,x
	sta COLUBK
	tya			; ploughed: every other line a shade darker
	and #1
	asl
	eor ColB,x
	sta COLUPF
	dey
	bne T_L1
	inx
	cpx #5
	bne T_Land

	lda #0
	sta WSYNC
	sta COLUBK
	sta PF0
	sta PF1
	sta PF2
	sta REFP0
	jsr T_Six
	lda #<T_FIRE
	ldx #5
	jsr T_Point
	lda #$1C
	sta COLUP0
	sta COLUP1
	ldy #4
	jsr T_Text
	ldy #TPAD
	jsr T_Skip

	lda #2
	sta WSYNC
	sta VBLANK
	lda #20
	sta TIM64T
	lda #0			; the bell, three times
	sta AUDV0
	lda ring
	beq T_Quiet
	dec ring
	and #63
	lsr
	lsr
	lsr
T_Quiet	sta AUDV1
	lda #12
	sta AUDC1
	lda #11
	sta AUDF1
	lda INPT4		; down now and up before
	tax
	eor #$80
	and was
	stx was
	bpl T_Over
	jmp FarStart
T_Over	lda INTIM
	bne T_Over
	jmp T_Main
TPAD	= 5

T_Skip	sta WSYNC
	dey
	bne T_Skip
	rts

; both players for forty-eight dots in the middle
T_Six	lda #3
	sta NUSIZ0
	sta NUSIZ1
	sta VDELP0
	sta VDELP1
	sta HMCLR
	lda #$F0
	sta HMP0
	sta WSYNC
	ldx #7
T_S1	dex
	bne T_S1
	sta RESP0		; 39
	sta RESP1		; 42
	sta WSYNC
	sta HMOVE
	rts

; the six pieces of a line of words: A the first, X how high
T_Point	stx t1
	ldy #0
T_Pt	sta.wy txt,y
	clc
	adc t1
	pha
	lda #>T_TWENTY
	sta.wy txt+1,y
	pla
	iny
	iny
	cpy #12
	bne T_Pt
	rts

	align 256
T_Text	sty t0
T_Row	LETTERS
	LETTERS
	dey
	sty t0
	bpl T_Row
	lda #0
	sta GRP0
	sta GRP1
	sta GRP0
	rts

BigCol	.byte $1E,$1E,$1C,$1C,$1A,$1A,$18
SkyCol	.byte $80,$60,$62,$52,$54,$44,$46
BellSky	.byte $3C,$3C,$3A,$3A,$3A,$38,$38,$38,$38,$36,$36,$36	; the bottom first
	.include "title.inc"
