; the places' small tables
Bits	.byte 1,0,2,0,4,0,0,8,16
Near	.byte 6,11,6,11,15,11,6,11,6
FolkX	.byte 0,100,0,76,0,76,0,0,0
FolkY	.byte 0,24,0,44,0,48,0,0,0
FolkLook .byte 0,<Person,0,<Wreck,0,<Person,0,0,0
FolkSay	.byte 0,W_NO_BRIDGE,0,W_BURNT_OUT,0,W_LIFT_PLEASE,0,0,0
Guard	.byte 136,0,16,0,0,0,0,0,0	; coming up from below, the rival is by the way out to the ford
Wary	.byte 70,0,50,0,45,0,0,60,60	; frames before each field's rival looks for you again
