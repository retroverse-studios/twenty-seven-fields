; Twenty-Seven Fields: the open world, as far as it goes. 32K (F4SC), with 128
; bytes of extra memory on the cartridge and no ARM chip.
;
; Nine places, three by three. Five are fields that are fought over: hit the
; rival three times and it pulls back, and the field is quiet until the bell.
; In a quiet place the tank changes up a gear. The bell rings every two
; minutes, and every field is fought over again. What has been mended stays
; mended.
;
; Stick: left and right turn, up drives, down backs. Button: fire, or the map
; where nobody is fighting; hold it there to go back to the title. RESET: the
; title too.
;
; The first 4K holds the picture and the rules, the second the words and the
; map, the third the places, the fourth the title. A place is 110 bytes. Going into one copies it to
; the extra memory, and the picture and the hedges are read from there, so the
; places can be kept anywhere and can change: a bridge is a few bytes.
;
; The picture is 88 steps of two TV lines. Places are drawn by country.py.

	processor 6502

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
RESP1	= $11
AUDC0	= $15
AUDC1	= $16
AUDF0	= $17
AUDF1	= $18
AUDV0	= $19
AUDV1	= $1A
GRP0	= $1B
GRP1	= $1C
ENAM0	= $1D
ENAM1	= $1E
HMP0	= $20
VDELP0	= $25
VDELP1	= $26
HMOVE	= $2A
HMCLR	= $2B
INPT4	= $3C
SWCHA	= $0280
SWCHB	= $0282
INTIM	= $0284
TIM64T	= $0296

START	= 6			; the depot
FORD	= 1
TOWN	= 5
HITS	= 3			; to make the rival pull back
TOLL	= 420			; frames to one step of the bell's bar; 17 steps
RELOAD	= 50
WARN	= 30			; frames of holding the button before it says what comes of it
LEAVE	= 150			; and before it does it
MERCY	= 150			; frames before it fires again after a hit

; the place you are in, in the extra memory: written at RW, read at RR
RW	= $F000
RR	= $F080
PF0L	= RR
PF1T	= RR+22
PF2T	= RR+44
PF0R	= RR+66
HUE	= RR+88
PLACE	= 110

	seg.u vars
	org $80
xl	ds 2			; place: the player, then the rival
xh	ds 2			; left edge, 0-152
yl	ds 2
yh	ds 2			; top edge, in steps from the top, 1-80
dir	ds 2			; 0 up, 4 right, 8 down, 12 left
spin	ds 2			; frames of spinning left after a hit
push	ds 2			; and the way the shell was going
sxl	ds 2			; shells
sxh	ds 2
syl	ds 2
syh	ds 2
sdir	ds 2
slife	ds 2			; frames it has left to fly; 0 none
load	ds 2			; frames until the next shot
turn	ds 2			; frames until it can turn again
room	ds 1
need	ds 1			; the place has to be copied
grip	ds 1			; 1 the mender will hang on through a hit
mend	ds 1			; the mender: 0 in the town, 1 with you, 2 the bridge is open
quiet	ds 1			; a bit for each field that has gone quiet
foe	ds 1			; $80 the rival is here; $40 someone or something else is
hits	ds 1			; on the rival, this visit
shield	ds 1			; 0-3
out	ds 1			; bit 7: no shields left, waiting for the bell
bell	ds 1			; steps to the bell, 16-0
bellf	ds 2			; frames of this step
ring	ds 1			; frames of ringing left
say	ds 1			; what the line says
sayt	ds 1			; frames until it goes back to the place's name
rng	ds 1
frame	ds 1
who	ds 1			; 0 the player, 1 the rival, for shared routines
joy	ds 1
qx	ds 1			; the spot Solid is asked about
qy	ds 1
near	ds 1			; the rival is close enough
aim	ds 1			; the way from the rival to you
want	ds 1			; the rival: the way it would like to point
side	ds 1			; which way round: 4 or 12
detour	ds 1			; frames it goes round something
idle	ds 1			; frames until it looks again
sees	ds 1			; bit 7: it can see you
look	ds 1			; steps along its line of sight; 0 start again
lxl	ds 1			; the spot it is looking at
lxh	ds 1
lyl	ds 1
lyh	ds 1
ldxl	ds 1			; and each step's way on
ldxh	ds 1
ldyl	ds 1
ldyh	ds 1
bump	ds 1			; the last move met a wall
boom	ds 1			; sounds
bang	ds 1
t0	ds 1
t1	ds 1
t2	ds 1
t3	ds 1
p0	ds 2			; the picture
p1	ds 2
c0	ds 1
c1	ds 1
m0	ds 1
m1	ds 1
hedge	ds 1			; the colour of this place's edges
map	ds 1			; bit 7: the map is up
was	ds 1			; the button last frame
hold	ds 1			; frames it has been held since it opened the map
seen	ds 9			; a place you have been to
txt	ds 12
	echo "RAM: ", [$FA - *]d, "bytes free, with 6 for the stack"

	seg code
; the way between the banks, the same bytes in every one
	MAC BRIDGE
	sta $FFF5
	jsr Map
	sta $FFF4
	rts
	sta $FFF5
	jsr Words
	sta $FFF4
	rts
	sta $FFF6
	jsr Load
	sta $FFF4
	rts
	sta $FFF4
	jmp Cold
	sta $FFF7
	jmp Title
	sta $FFF4
	jmp Start
	ENDM
CALLS	= $FFC0
FarMap	= CALLS
FarWords = CALLS+10
FarLoad	= CALLS+20
FarCold	= CALLS+30
FarTitle = CALLS+36
FarStart = CALLS+42
	MAC BANK		; the number, from 0. The first 256 bytes are the extra memory
	org $10000+[{1}*$1000]
	rorg $F000
	ds 256,$FF
	ENDM
	MAC BANKEND
	org $10FC0+[{1}*$1000]
	rorg CALLS
	BRIDGE
	org $10FFC+[{1}*$1000]
	rorg $FFFC
	.word FarCold, FarCold
	ENDM

	BANK 0
	.include "small.inc"

; ----------------------------------------------------------------- the picture
; Twenty-two rows of eight lines. A row is four turns of two lines: the player's
; dots are worked out on the first and the rival's on the second. The player's
; wait for the rival's (VDEL), so both change at the start of a line. The two
; shells take turns, so they move in steps of four lines. RIVAL takes the shell.

	MAC LEFT		; the left edge; the right one can differ
	lda PF0L,x
	sta PF0
	ENDM
	MAC HEDGE		; the edges keep the hedge's colour: it goes back on
	sty COLUPF		; after the last block, and lasts into the next line
	ENDM
	MAC RIVAL		; leaves the rival's dots in A
	sta WSYNC
	LEFT			; 7
	ldy #0
	dec {1}
	bne .off
	ldy #2
.off	sty {2}			; 20
	ldy HUE,x
	sty COLUPF		; 27: the blocks' own colour
	lda #7
	dcp c1
	ldy c1
	lda (p1),y
	bcs .on
	lda #0
.on	ldy PF0R,x
	sty PF0			; 53
	ldy hedge		; 56
	ENDM
	MAC TURN		; the second, third and fourth turns of a row
	sta WSYNC
	sta GRP1		; 3
	LEFT			; 10
	lda #7
	dcp c0
	ldy c0
	lda (p0),y		; 25
	ldy HUE,x
	sty COLUPF		; 32
	bcs .on
	lda #0
.on	sta GRP0		; 39
	lda PF0R,x
	sta PF0			; 46
	ldy #3
.w	dey
	bne .w			; 62
	ldy hedge
	nop
	HEDGE			; 70
	ENDM

Kernel	ldx #0
	ldy hedge
	sty COLUPF
	lda #0
K_Row	sta WSYNC
	sta GRP1		; 3
	LEFT			; 10
	lda PF1T,x
	sta PF1			; 17
	lda PF2T,x
	sta PF2			; 24
	lda HUE,x
	sta COLUPF		; 31
	lda #7
	dcp c0
	ldy c0
	lda (p0),y
	bcs K_1
	lda #0
K_1	sta GRP0		; 53
	lda PF0R,x
	sta PF0			; 60
	ldy hedge
	nop
	nop
	HEDGE			; 70
	RIVAL m0,ENAM0
	nop
	nop
	nop
	nop
	nop
	HEDGE			; 69
	TURN
	RIVAL m1,ENAM1
	nop
	nop
	nop
	nop
	nop
	HEDGE
	TURN
	RIVAL m0,ENAM0
	nop
	nop
	nop
	nop
	nop
	HEDGE
	TURN
	RIVAL m1,ENAM1
	inx			; 58
	bit t0
	cpx #22
	HEDGE			; 66
	beq K_End
	jmp K_Row		; 71, and up to 2 more
K_End	sta WSYNC
	lda #0
	sta PF0
	sta PF1
	sta PF2
	sta GRP1
	sta GRP0
	sta GRP1
	sta ENAM0
	sta ENAM1
	rts

; where an object goes: A from the left, X which (two tanks, two shells)
Place	sta WSYNC
	sec
P_1	sbc #15
	bcs P_1
	eor #7
	asl
	asl
	asl
	asl
	sta HMP0,x
	sta.wx RESP0,x
	rts

; ------------------------------------------------------------------- the frame
Cold	sei
	cld
	ldx #$FF
	txs
	inx
	txa
C_Clr	sta $00,x
	inx
	bne C_Clr
	lda #20
	sta TIM64T
	jmp FarTitle

; from the title, below the picture: all the memory cleared, and a game nobody
; has seen before, from how long the title was up
Start	ldy frame
	ldx #$3F
	lda #0
St_1	sta $80,x
	sta $C0,x
	dex
	bpl St_1
	tya
	bne St_2
	lda #$5A
St_2	sta rng
	jsr NewGame
	jmp O_Wait

Main	lda #2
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
	lda need		; a new place: copy it, and let the rest wait a frame
	beq M_Go
	jsr FarLoad
	jmp M_Aim
M_Go	jsr Rival
	jsr Shells
M_Aim	jsr Aim

	ldx #0
	lda xh
	jsr Place
	inx
	lda xh+1
	jsr Place
	inx
	lda sxh
	jsr Place
	inx
	lda sxh+1
	jsr Place
	sta WSYNC
	sta HMOVE

V_Wait	lda INTIM
	bne V_Wait
	sta WSYNC
	sta VBLANK

; shields on the left, and how long until the bell on the right
	lda #0
	sta COLUBK
	sta CTRLPF
	ldx #6
B_Row	sta WSYNC
	lda #0
	sta PF2			; 5
	ldy shield
	lda Shields,y
	sta PF1			; 15
	lda #$0E
	sta COLUPF		; 20
	ldy bell
	lda Bar1,y		; 27
	pha
	pla
	bit t0			; 37
	sta PF1			; 40
	lda #$1C
	sta COLUPF		; 45
	lda Bar2,y
	sta PF2			; 52
	dex
	bne B_Row
	sta WSYNC
	stx PF1
	stx PF2
	inx
	stx CTRLPF		; mirrored
	stx VDELP0
	sta WSYNC
	ldy room
	lda #0
	bit map
	bmi B_2
	lda Ground,y
	bit out
	bpl B_2
	and #$F2
B_2	sta COLUBK
	bit map
	bmi B_Map
	jsr Kernel
	jmp B_Done
B_Map	jsr FarMap
B_Done
	sta WSYNC
	jsr FarWords

	lda #2
	sta WSYNC
	sta VBLANK
	lda #20
	sta TIM64T
	jsr Player
	jsr Clock
	jsr Noise
	lda SWCHB
	lsr
	bcs O_Wait
	jmp FarTitle
O_Wait	lda INTIM
	bne O_Wait
	jmp Main


; --------------------------------------------------------------- the two tanks
; is there a hedge at qx, qy? Not zero: yes
Solid	lda qy
	lsr
	lsr
	tax
	lda qx
	lsr
	lsr
	tay
	lda Mask,y
	cpy #4
	bcc S_0
	cpy #12
	bcc S_1
	cpy #28
	bcc S_2
	cpy #36
	bcc S_1
	and PF0R,x
	rts
S_0	and PF0L,x
	rts
S_1	and PF1T,x
	rts
S_2	and PF2T,x
	rts

; moves tank `who` one step the way t3 points. Sideways and up and down are
; tried apart, so a tank slides along a hedge
Move	ldx who
	ldy t3
	lda DirX,y
	clc
	adc xl,x
	sta t0
	lda DirX,y
	ora #$7F
	bmi M_1
	lda #0
M_1	adc xh,x
	sta t1
	cmp xh,x
	beq M_XOk		; still over the same dot
	ldy #1			; which edge leads
	sec
	sbc xh,x
	bmi M_2
	ldy #6
M_2	tya
	clc
	adc t1
	sta qx
	lda yh,x
	adc #2
	sta qy
	jsr Solid
	bne M_XNo
	ldx who
	lda yh,x
	clc
	adc #6
	sta qy
	jsr Solid
	bne M_XNo
	ldx who
	beq M_XOk
	lda t1			; the rival stays in its field
	cmp #4
	bcc M_XNo
	cmp #149
	bcs M_XNo
M_XOk	ldx who
	lda t0
	sta xl,x
	lda t1
	sta xh,x
	jmp M_Y
M_XNo	inc bump
M_Y	ldx who
	ldy t3
	lda DirY,y
	clc
	adc yl,x
	sta t0
	lda DirY,y
	ora #$7F
	bmi M_3
	lda #0
M_3	adc yh,x
	sta t1
	cmp yh,x
	beq M_YOk
	ldy #1
	sec
	sbc yh,x
	bmi M_4
	ldy #6
M_4	tya
	clc
	adc t1
	sta qy
	lda xh,x
	clc
	adc #2
	sta qx
	jsr Solid
	bne M_YNo
	ldx who
	lda xh,x
	clc
	adc #6
	sta qx
	jsr Solid
	bne M_YNo
	ldx who
	beq M_YOk
	lda t1
	cmp #4
	bcc M_YNo
	cmp #77
	bcs M_YNo
M_YOk	ldx who
	lda t0
	sta yl,x
	lda t1
	sta yh,x
	rts
M_YNo	inc bump
	rts

; a tank that has been hit turns round and round and is pushed back
Spin	ldx who
	dec spin,x
	lda spin,x
	lsr
	bcs Sp_1
	lda dir,x
	adc #1
	and #15
	sta dir,x
Sp_1	lda push,x
	sta t3
	jsr Move
	ldx who
	lda push,x
	sta t3
	jmp Move

Shoot	ldx who
	lda #44
	sta slife,x
	lda #RELOAD
	sta load,x
	lda dir,x
	sta sdir,x
	lda xh,x
	clc
	adc #3
	sta sxh,x
	lda yh,x
	adc #3
	sta syh,x
	lda #15
	sta bang
	rts

; --------------------------------------------------------------- the player
Player	ldx #0
	stx who
	bit out
	bpl P_In
	rts
P_In	lda load
	beq P_2
	dec load
P_2	lda spin
	beq P_Free
	jsr Spin
	lda spin
	bne P_Far
	lda shield		; the last one gone: wait for the bell
	beq P_Out
P_Far	jmp P_Edge
P_Out
	lda #$80
	sta out
	lda #W_WAIT_FOR_IT
	jmp Tell
P_Free	lda foe			; with nobody to fight, the button is for the map
	bmi P_Drive
	lda INPT4
	tax
	eor #$80
	and was			; down now and up before
	stx was
	bpl P_Map
	lda say			; (not while the last shot is still warm)
	eor #W_FIELD_QUIET
	beq P_Map
	lda map
	eor #$80
	sta map
	lda #0
	sta hold
P_Map	bit map
	bpl P_Drive
	jsr Held
	lda #$FF
	sta joy
	rts
P_Drive	lda SWCHA
	sta joy
	ldx turn
	beq P_3
	dec turn
	bpl P_Go
P_3	ldx dir
	asl
	bcs P_4
	inx
	bcc P_5
P_4	asl
	bcs P_Go
	dex
P_5	txa
	and #15
	sta dir
	lda #5
	sta turn
P_Go	lda joy
	and #$10
	bne P_Back
	lda dir
	sta t3
	jsr Move
	lda foe			; nobody to fight: a gear up
	bmi P_Fire
	lda dir
	sta t3
	jsr Move
	jmp P_Fire
P_Back	lda joy
	and #$20
	bne P_Fire
	lda frame
	lsr
	bcs P_Fire
	lda dir
	eor #8
	sta t3
	jsr Move
P_Fire	lda foe
	bpl P_Edge
	lda load
	ora slife
	bne P_Edge
	bit INPT4
	bmi P_Edge
	jsr Shoot

; off the edge of the picture and into the next place
P_Edge	ldx room
	lda xh
	cmp #153
	bcc P_Up
	cmp #200
	bcs P_West
	inx
	lda #0
	beq P_Side
P_West	dex
	lda #152
P_Side	sta xh
	stx room
	jmp Enter
P_Up	lda yh
	beq P_North
	cmp #81
	bcc P_Done
	cmp #200
	bcs P_North
	inx
	inx
	inx
	lda #1
	bne P_Deep
P_North	dex
	dex
	dex
	lda #80
P_Deep	sta yh
	stx room
	jmp Enter
P_Done	rts

; the map is up. Keep hold of the button that opened it to go back to the title.
; It says so first, and letting go calls it off
Held	bit INPT4
	bpl H_1
	lda hold
	cmp #WARN
	bcc H_0
	lda #1
	sta sayt
H_0	lda #0
	sta hold
	rts
H_1	inc hold
	lda hold
	cmp #LEAVE
	bcs H_Go
	cmp #WARN
	bcc H_Done
	lda #W_TO_THE_TITLE
	jmp Tell
H_Go	jmp FarTitle
H_Done	rts

Tell	sta say
	lda #150
	sta sayt
	rts

; ------------------------------------------------------------------ the rival
Rival	lda foe
	bmi R_On
R_No	rts
R_On	bit out
	bmi R_No
	ldx #1
	stx who
	lda load+1
	beq R_1
	dec load+1
R_1	lda spin+1
	beq R_Free
	jsr Spin
	lda spin+1
	bne R_No
	lda hits
	cmp #HITS
	bcc R_No
	ldy room		; it has had enough, and the field is quiet
	lda Bits,y
	ora quiet
	sta quiet
	lda #0
	sta foe
	lda #W_FIELD_QUIET
	jmp Tell

R_Free	lda look
	bne R_Look
	lda idle		; it only looks up now and then
	beq R_See
	dec idle
	jmp R_Turn
R_See	jsr Sight
	jmp R_Turn
R_Look	jsr Probe
	lda look
	beq R_Turn
	jsr Probe

R_Turn	lda detour
	beq R_2
	dec detour
	bne R_3
R_2	lda aim
	sta want
R_3	lda want
	sec
	sbc dir+1
	and #15
	sta t2			; how far round it has to go
	beq R_Fire
	ldx turn+1
	beq R_4
	dec turn+1
	bpl R_Fire
R_4	cmp #8
	lda dir+1
	bcc R_5
	sbc #1
	jmp R_Round
R_5	adc #1
R_Round	and #15
	sta dir+1
	lda #7
	sta turn+1

R_Fire	lda dir+1
	cmp aim
	bne R_Go
	lda load+1
	ora slife+1
	bne R_Go
	bit sees
	bpl R_Go
	lda spin
	bne R_Go
	jsr Shoot
	jsr Random
	and #31
	adc #60
	sta load+1
R_Go	lda t2
	clc
	adc #1
	and #15
	cmp #3
	bcs R_Done		; not pointing the right way yet
	bit sees
	bpl R_6
	lda near
	bne R_Done
R_6	lda #0
	sta bump
	lda dir+1
	sta t3
	jsr Move
	lda bump
	beq R_Done
	lda detour
	bne R_7
	jsr Random		; met a hedge: go round, one way or the other
	and #8
	ora #4
	sta side
R_7	lda side		; and if that meets one too, further the same way
	clc
	adc dir+1
	and #15
	sta want
	lda #60
	sta detour
R_Done	rts

; starts a look at the player: which way, and a line to follow
Sight	lda #0
	sta near
	sta ldxh
	sta ldyh
	lda xh			; across
	sec
	sbc xh+1
	sta ldxl
	bcs G_1
	dec ldxh
	eor #$FF
	adc #1
G_1	sta t0			; and how far
	lda yh
	sec
	sbc yh+1
	sta ldyl
	bcs G_2
	dec ldyh
	eor #$FF
	adc #1
G_2	sta t1			; steps down; a quarter more to make them dots
	lsr
	lsr
	clc
	adc t1
	sta t1
	cmp #26
	bcs G_3
	lda t0
	cmp #26
	bcs G_3
	inc near
G_3	ldy #0			; which sixteenth: compare the long side and the short
	lda t0
	cmp t1
	bcs G_4
	ldx t1			; more up and down than across
	stx t0
	sta t1
	iny
G_4	lda t1			; t0 long, t1 short
	ldx #0
	asl
	bcs G_6			; over half
	adc t1
	bcs G_6
	lsr			; short and a half against long
	cmp t0
	bcs G_6
	lda t1
	asl
	asl
	bcs G_5
	adc t1
	bcs G_5
	cmp t0
	bcc G_7			; nearly straight
G_5	inx
	bne G_7
G_6	ldx #2
G_7	txa			; 0-2 sixteenths off the long side
	cpy #0
	bne G_8
	eor #$FF		; across: count back from a quarter turn
	sec
	adc #4
G_8	bit ldyh		; now 0-4 from up, towards the right
	bmi G_9
	eor #$FF		; it is below
	sec
	adc #8
G_9	bit ldxh
	bpl G_10
	eor #$FF		; it is to the left
	sec
	adc #16
	and #15
G_10	sta aim
	ldx #4			; a sixteenth of the way at a time
G_11	asl ldxl
	rol ldxh
	asl ldyl
	rol ldyh
	dex
	bne G_11
	stx lxl
	stx lyl
	lda xh+1
	clc
	adc #4
	sta lxh
	lda yh+1
	adc #4
	sta lyh
	lda #16
	sta look
	rts

Probe	lda lxl
	clc
	adc ldxl
	sta lxl
	lda lxh
	adc ldxh
	sta lxh
	sta qx
	lda lyl
	clc
	adc ldyl
	sta lyl
	lda lyh
	adc ldyh
	sta lyh
	sta qy
	jsr Solid
	bne L_No
	dec look
	bne L_Done
	lda #$80
	bne L_Set
L_No	lda #0
	sta look
L_Set	sta sees
	ldx room
	lda Wary,x
	sta idle
L_Done	rts

Random	lda rng
	asl
	bcc Rn_1
	eor #$1D
Rn_1	eor frame
	bne Rn_2
	lda #$5A
Rn_2	sta rng
	rts

; ----------------------------------------------------------------- the shells
Shells	ldx #1
Sh_Each	lda slife,x
	beq Sh_Skip
	dec slife,x
	ldy sdir,x
	lda DirX,y
	jsr Eight
	clc
	adc sxl,x
	sta sxl,x
	lda t1
	adc sxh,x
	sta sxh,x
	sta qx
	cmp #160
	bcs Sh_End
	lda DirY,y
	jsr Eight
	clc
	adc syl,x
	sta syl,x
	lda t1
	adc syh,x
	sta syh,x
	sta qy
	cmp #88
	bcs Sh_End
	stx who
	jsr Solid
	beq Sh_Fly
	ldx who
Sh_End	lda #0
	sta slife,x
Sh_Skip	jmp Sh_Next
Sh_Fly	ldx who
	txa
	eor #1
	tay			; the other tank
	lda sxh,x
	sec
	sbc.wy xh,y
	cmp #8
	bcs Sh_Next
	lda syh,x
	sec
	sbc.wy yh,y
	cmp #8
	bcs Sh_Next
	lda.wy spin,y
	bne Sh_Next
	cpy #0
	bne Sh_Foe
	bit out
	bmi Sh_Next
	lda #MERCY		; it gives you a moment
	sta load+1
	lda mend
	cmp #1
	bne Sh_Alone
	lda #W_HOLD_ON		; the mender hangs on once, and no more
	dec grip
	bpl Sh_Told
	lda #0
	sta mend
	lda #W_HE_GOT_OUT
Sh_Told	jsr Tell
Sh_Alone
	dec shield
	bpl Sh_Hit
Sh_Foe	bit foe
	bpl Sh_Next
	inc hits
Sh_Hit	lda #48
	sta.wy spin,y
	sta boom
	lda sdir,x
	sta.wy push,y
	jmp Sh_End
Sh_Next	dex
	bmi Sh_Out
	jmp Sh_Each
Sh_Out	rts

Eight	sta t0			; eight times a step, as t1 and A
	ora #$7F
	bmi E_1
	lda #0
E_1	sta t1
	lda t0
	asl
	rol t1
	asl
	rol t1
	asl
	rol t1
	rts

; ------------------------------------------------------- places and the bell
NewGame	lda #0
	sta mend
	ldx #8
NG_1	sta seen,x
	dex
	bpl NG_1
	sta quiet
	sta ring
	sta boom
	sta bang
	lda #16
	sta bell
	lda #<TOLL
	sta bellf
	lda #>TOLL
	sta bellf+1
Wake	lda #START		; at the depot, with all three shields
	sta room
	lda #76
	sta xh
	lda #56
	sta yh
	lda #3
	sta shield
	lda #0
	sta dir
	sta spin
	sta out
	sta load
Enter	ldy room
	lda #1
	sta need
	lda Edge,y
	sta hedge
	lda #1
	sta.wy seen,y
	lda #0
	sta map
	sta was
	sta sayt
	sta slife
	sta slife+1
	sta spin+1
	sta hits
	sta foe
	sta look
	sta sees
	sta detour
	lda Kind,y
	bne En_Field
	cpy #TOWN
	bne En_Folk
	lda mend		; the mender is not at home
	bne En_Done
En_Folk
	lda FolkX,y
	beq En_Done
	sta xh+1
	lda FolkY,y
	sta yh+1
	lda #$40
	sta foe
En_Done	rts
En_Field lda Bits,y
	and quiet
	bne En_Done
	lda Spot,y		; the rival comes in on the far side
	sta yh+1
	lda yh
	cmp #70
	bcc En_Side
	ldx Guard,y
	beq En_Side
	lda #8
	bne En_1
En_Side	ldx #136
	lda #12
	ldy xh
	cpy #80
	bcc En_1
	ldx #16
	lda #4
En_1	stx xh+1
	sta dir+1
	sta aim
	ldy room
	lda Wary,y		; and takes a moment to see you
	sta idle
	lda #60
	sta load+1
	lda #$80
	sta foe
	rts

Clock	lda sayt
	beq C_1
	dec sayt
	lda sayt		; a message is over: forget it
	bne C_1
	sta say
C_1	bit foe			; somebody to talk to, or something to look at
	bvc C_Ride
	lda hold		; (not over the warning)
	bne C_Ride
	lda #13
	jsr NearBy
	bcs C_Ride
	ldy room
	ldx FolkSay,y
	lda mend
	cmp #2
	bne C_11
	cpy #FORD		; he has other things to say once it is mended
	bne C_11
	ldx #W_NOBODY_DIES
C_11	stx say
	lda frame		; two things each, by turns
	bpl C_12
	inc say
C_12	lda #2
	sta sayt
	cpy #TOWN
	bne C_Ride
	lda #6			; up close, the mender climbs in
	jsr NearBy
	bcs C_Ride
	lda #0
	sta foe
	lda #1
	sta mend
	sta grip
	lda #W_WITH_MENDER
	jsr Tell
C_Ride	lda mend
	cmp #1
	bne C_2
	lda sayt
	ora frame
	bne C_13
	lda #W_WITH_MENDER	; a word now and then, to say he is still there
	jsr Tell
C_13	lda room
	cmp #FORD
	bne C_2
	lda yh			; at the far end of the ford, where the bridge goes
	cmp #64
	bcc C_2
	lda xh
	sbc #56
	cmp #41
	bcs C_2
	lda #2
	sta mend
	sta need
	lda #40
	sta boom
	lda #W_BRIDGE_OPEN
	jsr Tell
C_2	ldx #1
	bit out
	bpl C_3
	ldx #20			; the wait goes by quickly
C_3	lda bellf
	bne C_4
	dec bellf+1
	bpl C_4
	lda #>TOLL
	sta bellf+1
	lda #<TOLL
	sta bellf
	dec bell
	bpl C_4
	lda #16
	sta bell
	lda #191
	sta ring
	lda #0
	sta quiet
	sta hits
	lda #3
	sta shield
	bit out
	bpl C_Up
	jsr Wake
	jmp C_Said
C_Up	bit foe
	bmi C_Said
	jsr Enter		; the rival is back, if this is a field
C_Said	lda #W_THE_BELL
	jmp Tell
C_4	dec bellf
	dex
	bne C_3
	rts

; is the player within A of whoever is here? Carry clear: yes
NearBy	sta t0
	asl
	adc #1
	sta t1
	lda xh
	sec
	sbc xh+1
	clc
	adc t0
	cmp t1
	bcs NB_1
	lda yh
	sec
	sbc yh+1
	clc
	adc t0
	cmp t1
NB_1	rts

Noise	ldx #2			; the engine, or a shot over it
	ldy #20
	lda bang
	beq N_1
	dec bang
	ldx #8
	ldy #6
	bne N_3
N_1	bit out
	bmi N_2
	lda joy
	and #$30
	cmp #$30
	beq N_2
	lda foe
	bmi N_Low
	ldy #13
N_Low	lda #3
	bne N_3
N_2	lda #1
	ldy #28
N_3	stx AUDC0
	sty AUDF0
	sta AUDV0
	lda boom
	beq N_Bell
	dec boom
	lsr
	lsr
	ldx #8
	ldy #18
	bne N_5
N_Bell	lda ring
	beq N_5
	dec ring
	and #63
	lsr
	lsr
	ldy room		; louder, the nearer the middle
	cmp Near,y
	bcc N_4
	lda Near,y
N_4	ldx #12
	ldy #11
N_5	stx AUDC1
	sty AUDF1
	sta AUDV1
	rts

; ------------------------------------------------- ready for the picture
Aim	ldy dir
	jsr Turned
	sta REFP0
	stx p0
	ldy dir+1
	jsr Turned
	sta REFP1
	stx p1
	lda #>Tanks
	sta p0+1
	sta p1+1
	lda #$42
	ldx mend
	dex
	bne A_0
	lda #$48		; with somebody aboard
A_0	sta COLUP0
	ldx #200
	stx c1
	stx m0
	stx m1
	ldy #$80
	lda yh
	clc
	adc #7
	sta c0
	lda foe
	beq A_2
	bmi A_1
	ldx room		; a person or a wreck
	lda FolkLook,x
	sta p1
	lda #0
	sta REFP1
	ldy #$02
	bne A_Set
A_1	ldx room
	lda Kind,x
	cmp #2
	bne A_Set
	lda slife+1		; in the mist, seen only when it fires or is hit
	ora spin+1
	bne A_Set
	ldy Ground,x
A_Set	lda yh+1
	clc
	adc #7
	sta c1
A_2	sty COLUP1
	lda slife
	beq A_3
	lda syh
	lsr
	adc #0
	tax
	inx
	stx m0
A_3	lda slife+1
	beq A_4
	lda syh+1
	lsr
	adc #0
	tax
	inx
	stx m1
A_4	rts

Turned	tya			; from 0-15 to a picture and whether it is mirrored
	ldx #0
	cmp #9
	bcc T_1
	eor #$0F
	adc #0			; (carry set) sixteen less it
	ldx #8
T_1	asl
	asl
	asl
	adc #<Tanks
	stx t0
	tax
	lda t0
	rts

	echo "Main: ", [CALLS - *]d, "bytes free"
	BANKEND 0

	BANK 1
	.include "words.inc"

; ------------------------------------------------------------------ the words
; twelve letters: the two players, three copies each, changed as they are drawn
	MAC LETTERS
	lda (txt),y
	sta GRP0
	sta WSYNC
	lda (txt+2),y
	sta GRP1		; 8
	lda (txt+4),y
	sta GRP0		; 16
	lda (txt+6),y
	sta t1			; 24
	lda (txt+8),y
	tax
	lda (txt+10),y
	tay			; 38
	lda t1
	sta GRP1		; 44
	stx GRP0
	sty GRP1
	sta GRP0		; 53
	ldy t0			; 56
	ENDM

Words	ldx room
	lda sayt
	beq A_5
	ldx say
A_5	lda SayHi,x
	ldy #10
A_6	sta.wy txt+1,y
	dey
	dey
	bpl A_6
	lda SayLo,x
	ldy #0
A_7	sta.wy txt,y
	clc
	adc #5
	iny
	iny
	cpy #12
	bne A_7
	sta WSYNC
	lda #$0E
	sta COLUP0
	sta COLUP1
	lda #0
	sta COLUBK
	sta REFP0
	sta REFP1
	lda #3
	sta NUSIZ0
	sta NUSIZ1
	sta VDELP0
	sta VDELP1
	sta HMCLR
	lda #$F0
	sta HMP0
	sta WSYNC
	ldx #7
W_1	dex
	bne W_1
	sta RESP0		; 39
	sta RESP1		; 42
	sta WSYNC
	sta HMOVE
	ldy #4
	sty t0
W_Row	LETTERS
	LETTERS
	dey
	sty t0
	bpl W_Row
	lda #0
	sta GRP0
	sta GRP1
	sta GRP0
	sta VDELP1
	sta NUSIZ0
	sta NUSIZ1
	rts

; ---------------------------------------------------------------------- the map
; Nine places, three to a row: dark where you have not been, red where the
; field is fought over, green where it is quiet. A white block is you.
Map	lda #0
	sta COLUBK
	sta GRP0
	sta GRP1
	sta GRP0
	sta VDELP0
	sta HMCLR
	sta t3			; the place being drawn
	lda #$0E
	sta COLUP0
	ldx #$FF		; which row and column you are in
	lda room
Mp_1	inx
	sec
	sbc #3
	bcs Mp_1
	adc #3
	stx c0
	tay
	ldx MapDelay,y
	lda MapFine,y
	sta HMP0
	sta WSYNC
Mp_2	dex
	bne Mp_2
	sta RESP0
	sta WSYNC
	sta HMOVE
	ldx #0			; the row
Mp_Row	stx c1
	ldx #0
Mp_Cell	ldy t3
	lda seen,y
	beq Mp_Dark
	lda MKind,y
	beq Mp_Calm
	lda MBits,y
	and quiet
	bne Mp_Calm
	lda #$44
	bne Mp_Set
Mp_Calm	lda #$C6
	bne Mp_Set
Mp_Dark	lda #$04
Mp_Set	sta qx,x		; qx, qy and near: free while the map is up
	inc t3
	inx
	cpx #3
	bne Mp_Cell
	ldy #4			; a gap
Mp_Gap	sta WSYNC
	dey
	bne Mp_Gap
	lda #0			; you are in this row, and it is blinking on
	ldx c1
	cpx c0
	bne Mp_3
	lda frame
	and #$10
	beq Mp_3
	lda #<Dot - <NoDot
Mp_3	clc
	adc #<NoDot
	sta p1
	lda #>NoDot
	sta p1+1
	lda #0
	sta t0
	ldy #48
	sta WSYNC
	lda qx
	sta COLUPF
	lda #$FF
	sta PF1
	lda #$F0
	sta PF2
	ldx #3
	bne Mp_4
Mp_Line	sta WSYNC
	lda qx
	sta COLUPF		; 6: the left place
	lda t0
	sta GRP0		; 12
	ldx #5
Mp_4	dex
	bne Mp_4		; 38
	lda qy
	sta COLUPF		; 44: the middle one
	nop
	nop
	nop
	nop
	lda near
	sta COLUPF		; 58: the right one
	lda (p1),y
	sta t0			; 66
	dey
	bne Mp_Line		; 71
	sta WSYNC
	sty PF1
	sty PF2
	sty GRP0
	ldx c1
	inx
	cpx #3
	beq Mp_Foot
	jmp Mp_Row
Mp_Foot
	ldy #MAPEND
Mp_End	sta WSYNC
	dey
	bne Mp_End
	rts
MAPEND	= 12
MKind	.byte 1,0,1,0,1,0,0,1,1
MBits	.byte 1,0,2,0,4,0,0,8,16
MapDelay .byte 6,9,12
MapFine	.byte $50,$20,$F0
	align 256
NoDot	ds 49,0
Dot	ds 20,0
	ds 9,$FF
	ds 20,0

	echo "Words and map: ", [CALLS - *]d, "bytes free"
	BANKEND 1

; -------------------------------------------------------------------- the places
	BANK 2
	.include "places.inc"
Load	ldx room
	lda PlaceLo,x
	sta t0
	lda PlaceHi,x
	sta t1
	ldy #PLACE-1
Ld_1	lda (t0),y
	sta RW,y
	dey
	bpl Ld_1
	lda #0
	sta need
	lda mend		; the bridge, from the ford to the field below it
	cmp #2
	bne Ld_Out
	cpx #1
	bne Ld_2
	lda PF2T+21
	and #$0F
	sta RW+44+21
Ld_2	cpx #4
	bne Ld_Out
	lda PF2T
	and #$0F
	sta RW+44
Ld_Out	rts
	echo "Places: ", [CALLS - *]d, "bytes free"
	BANKEND 2

; ------------------------------------------------------------------- the title
	BANK 3
	.include "titlescreen.inc"
	echo "Title: ", [CALLS - *]d, "bytes free"
	BANKEND 3
	BANK 4
	BANKEND 4
	BANK 5
	BANKEND 5
	BANK 6
	BANKEND 6
	BANK 7
	BANKEND 7

