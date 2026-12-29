# MIT • Kanokeine Tools
extends Node2D
var pilot
var front := false
const NAVY := Color("092f41")
const DEEP := Color("092736")
const PALE := Color("edfaf4")
const MUTED := Color("97c8ce")
const GOLD := Color("ffcb54")
const SEA := Color("128499")
const MINT := Color("71e9c0")
const DARK := Color("103948")

static func card(i:int,count:int) -> Rect2:
	var dx := 184.0
	var inset := (1152.0 - (count*dx - 9.0)) * 0.5
	return Rect2(inset + i*dx,630,175,68)

func circle(p: Vector2,rx:float,ry:float,c:Color) -> void:
	draw_set_transform(p,0.0,Vector2(1,ry/rx))
	draw_circle(Vector2.ZERO,rx,c,true,-1.0,true)
	draw_set_transform(Vector2.ZERO)

func hoop(p: Vector2,rx:float,ry:float,c:Color,w:=2.0) -> void:
	draw_set_transform(p,0.0,Vector2(1,ry/rx))
	draw_arc(Vector2.ZERO,rx,0,TAU,64,c,w,true)
	draw_set_transform(Vector2.ZERO)

func poly(pts:Array,col:Color) -> void:
	draw_colored_polygon(PackedVector2Array(pts),col)

func box(rect:Rect2,col:Color,r:=12.0,edge:=Color.TRANSPARENT) -> void:
	var b := StyleBoxFlat.new()
	b.bg_color=col
	b.set_corner_radius_all(int(r))
	if edge.a>0:
		b.set_border_width_all(2)
		b.border_color=edge
	draw_style_box(b,rect)

func label(s:String,x:float,y:float,size:int,col:Color,weight:=false,limit:=-1.0) -> void:
	var font:=ThemeDB.fallback_font
	draw_string(font,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,limit,size,col)
	if weight:
		draw_string(font,Vector2(x+0.7,y),s,HORIZONTAL_ALIGNMENT_LEFT,limit,size,col)

func centered(s:String,x:float,y:float,size:int,col:Color,weight:=false) -> void:
	var w:=ThemeDB.fallback_font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
	label(s,x-w/2,y,size,col,weight)

func plank(pos:Vector2,w:float,h:float) -> void:
	box(Rect2(pos+Vector2(0,5),Vector2(w,h)),Color("805337"),3)
	box(Rect2(pos,Vector2(w,h)),Color("e9aa61"),3)
	draw_line(pos+Vector2(3,1),pos+Vector2(3,h-1),Color("ffd587"),2.0,true)

func dock(start:Vector2,amount:int) -> void:
	var width:=float(amount*16)
	box(Rect2(start+Vector2(2,8),Vector2(width+4,40)),Color("0a394873"),12)
	for i in amount:
		var p:=start+Vector2(i*16,0)
		plank(p,15,31)
		if i%4==0 or i==amount-1:
			for y in [2,30]:
				var post:=p+Vector2(8,y)
				circle(post,5.5,7.5,Color("573f39"))
				circle(post-Vector2(0,5.0),5.5,3.4,Color("ffe1ab"))

func tree(p:Vector2,s:float) -> void:
	circle(p+Vector2(2,1),15*s,6*s,Color("56825d"))
	draw_line(p,p-Vector2(0,25*s),Color("925232"),6*s)
	for z in 3:
		var o:=p-Vector2(0,(10+11*z)*s)
		var w:float=(18.5-3.5*z)*s
		poly([o+Vector2(-w,0),o+Vector2(w,0),o-Vector2(0,27*s)],Color("147a61"))
		poly([o+Vector2(1,0),o+Vector2(w,0),o-Vector2(0,27*s)],Color("35b976"))

func island(p:Vector2,s:float,invert:=false) -> void:
	var direction:float=-1.0 if invert else 1.0
	var phase:float=sin(pilot.tide*1.86+p.x)
	circle(p,146*s,62*s,Color("249eaa"))
	circle(p+Vector2(-12,2),126*s,56*s,Color("38b4b3"))
	hoop(p,115*s+phase*3,47*s+phase*2,Color("75dace"),2.7)
	circle(p,107*s,42*s,Color("e9b473"))
	circle(p-Vector2(0,4),106*s,41*s,Color("ffe1a4"))
	circle(p-Vector2(0,11),92*s,32*s,Color("3c915c"))
	circle(p-Vector2(0,16),92*s,32*s,Color("8ac962"))
	for i in 5:
		var a:=p+Vector2(direction*(45+i*10)*s,(22-5*(i%2))*s)
		circle(a,9*s,6*s,Color("6c8488"))
		circle(a-Vector2(0,4*s),8.5*s,4.5*s,Color("acc5b8"))
	tree(p+Vector2(-54*direction,-20)*s,1.13*s)
	tree(p+Vector2(-29*direction,-25)*s,.84*s)

func lighthouse(p:Vector2) -> void:
	circle(p,33,10,Color("517762"))
	circle(p-Vector2(0,5),27,10,Color("2d5961"))
	for i in 4:
		var w:=21.0-2.0*i
		var q:=p-Vector2(0,8+16*i)
		poly([q+Vector2(-w,0),q+Vector2(w,0),q+Vector2(w-2,-17),q+Vector2(2-w,-17)],Color("f05844") if i%2 else PALE)
		circle(q,w,w*.28,Color("f05844") if i%2 else PALE)
		poly([q+Vector2(-w,0),q+Vector2(-w*.55,3),q+Vector2(-w*.5,-13),q+Vector2(2-w,-17)],Color("123c5640"))
	box(Rect2(p-Vector2(6,21),Vector2(12,16)),NAVY,5)
	for i in 2:
		box(Rect2(p+Vector2(-4,-36-30*i),Vector2(8,9)),NAVY,3)
	box(Rect2(p+Vector2(-19,-77),Vector2(38,8)),NAVY,3)
	circle(p-Vector2(0,77),19,5,NAVY)
	box(Rect2(p+Vector2(-10,-96),Vector2(20,18)),Color("ffda69"),4)
	for x in [-10,0,10]:
		draw_line(p+Vector2(x,-94),p+Vector2(x,-77),DEEP,2.0)
	circle(p-Vector2(0,95),15,5,Color("c5392d"))
	poly([p+Vector2(-15,-96),p+Vector2(15,-96),p+Vector2(0,-110)],Color("ff6045"))
	draw_circle(p-Vector2(0,111),3,NAVY)

func sea() -> void:
	draw_rect(Rect2(0,0,1152,720),SEA)
	for i in 10:
		var base:=85+i*61
		var pts:=[Vector2(-4,base+110),Vector2(-4,base)]
		for k in 17:
			pts.append(Vector2(k*73,base+16*sin(.7*k+i*.4+pilot.tide*.14)))
		pts.append(Vector2(1160,base+110))
		poly(pts,Color("198fa2") if i%2==0 else Color("188b9e"))
	for i in 124:
		var base:=Vector2(fposmod(i*113.9+127+pilot.tide*(3+i%4),1200)-28,91+fposmod(i*59.176,548))
		var alpha:float=.125+.08*sin(i+pilot.tide*1.65)
		var width:=6.0+i%5*3.2
		draw_line(base,base+Vector2(width,0),Color(.62,.94,.94,alpha),2,true)
		if i%4==0:
			draw_line(base+Vector2(4,5),base+Vector2(8+width,5),Color(.62,.94,.94,alpha),1.8,true)
	island(Vector2(-12,213),1.04)
	dock(Vector2(43,241),6)
	lighthouse(Vector2(34,220))
	island(Vector2(1168,555),.94,true)
	tree(Vector2(1126,545),1.29)
	island(Vector2(1146,114),.94,true)
	dock(Vector2(1056,145),8)
	island(Vector2(-19,581),.95)
	tree(Vector2(7,555),.9)
	dock(Vector2(38,552),6)
	if pilot.stage<pilot.COURSE.size():
		var goal:Vector2=pilot.COURSE[pilot.stage]
		var delta:Vector2=goal-pilot.helm.position
		var length:=delta.length()
		var heading:=delta.normalized()
		var n:=floori(length/16.0)
		for i in range(5,n-2):
			var q:Vector2=pilot.helm.position+heading*(i*16.0+fposmod(pilot.tide*12.0,16.0))
			draw_circle(q,2.15,Color("fff4c695"),true,-1.0,true)
	if pilot.steering and not pilot.ended:
		hoop(pilot.target,18,9,PALE,2.8)
		circle(pilot.target,4,2.5,PALE)
	for i in pilot.COURSE.size():
		var p:Vector2=pilot.COURSE[i]
		var done:bool=i<pilot.stage
		var active:bool=i==pilot.stage
		var f:float=sin(pilot.tide*2.3+i)
		var color:=MINT if done else (GOLD if active else Color("70bbc7"))
		if active:
			circle(p,61,30.5,Color("fed55f17"))
			hoop(p,62,31,Color("ffed96"),3.4)
			hoop(p,70+3*f,35+1.5*f,Color("ffed9680"),2)
		else:
			hoop(p,34,17,Color("8fe7df95"),2.0)
		for s in [-1,1]:
			var b:Vector2=p+Vector2(s*(53 if active else 30),3+2*f)
			circle(b,9,5,Color("0a5c67"))
			box(Rect2(b+Vector2(-5.5,-12),Vector2(11,13)),color,4)
			draw_line(b-Vector2(5,6),b+Vector2(5,-6),PALE,2.1,true)
			circle(b-Vector2(0,12),5.5,3.5,color)
		var tag:Vector2=p+Vector2(0,-(50 if active else 30)+f*2)
		draw_circle(tag,18 if active else 14,color,true,-1.0,true)
		centered(str(i+1) if not done else "OK",tag.x,tag.y+5,15 if not done else 11,DEEP,true)
	for puff in pilot.wake:
		var age:float=puff[2]
		var dir:=Vector2.from_angle(puff[1])
		var v:Vector2=puff[0]-Vector2(dir.x,dir.y*.5)*(32+age*21)
		var perp:=Vector2(-dir.y,dir.x*.5)
		for s in [-1,1]:
			var f:float=age/1.2
			var center:Vector2=v+perp*s*(14+32*age)
			circle(center,11*(1.0-f)+2,5.2*(1.0-f)+1,Color(.84,1,1,.6*(1.0-f)))
	var shadow:Vector2=pilot.helm.position+Vector2(0,5)
	hoop(shadow,67+1.45*sin(pilot.tide*3),31,Color("99f2ec80"),2)
	circle(shadow,64,26,Color("07506272"))

func clock_text(value:float) -> String:
	return "%02d:%02d.%d" % [floori(value/60), int(value)%60, int(value*10)%10]

func hud() -> void:
	draw_rect(Rect2(0,0,1152,87),NAVY)
	draw_rect(Rect2(0,87,1152,3),Color("75daca"))
	var logo:=Vector2(57,44)
	draw_circle(logo,23.5,GOLD,true,-1.0,true)
	poly([logo+Vector2(-17,1),logo+Vector2(17,1),logo+Vector2(9,11),logo+Vector2(-10,11)],DEEP)
	box(Rect2(48,34,15,11),DEEP,2)
	draw_line(logo+Vector2(-4,-16),logo+Vector2(-4,-9),DEEP,3)
	label("Breakwater Fleet",96,45,27,PALE,true)
	label("HARBOR RUN",96,66,13,MUTED,true)
	draw_line(Vector2(370,20),Vector2(370,68),Color("346071"),1.6)
	label("BUOYS",417,35,13,MUTED,true)
	for i in pilot.COURSE.size():
		var c:=MINT if i<pilot.stage else (GOLD if i==pilot.stage else Color("366377"))
		box(Rect2(417+i*32,48,25,10),c,5)
	label("TIME",648,35,13,MUTED,true)
	label(clock_text(pilot.elapsed),647,64,23,PALE,true)
	var buttons := [[765,113,"Inspect"],[888,68,"Reset"],[965,68,"Play" if pilot.ended else ("Go" if pilot.paused else "Pause")],[1047,78,"Help"]]
	if pilot.inspect_mode:
		buttons=[[765,360,"Return to harbor     /     V"]]
	for spec in buttons:
		box(Rect2(spec[0],22,spec[1],43),Color("1a4a5c"),11)
		centered(spec[2],spec[0]+spec[1]/2.0,50,15,PALE,true)
	draw_rect(Rect2(0,607,1152,113),DEEP)
	draw_rect(Rect2(0,607,1152,3),Color("75daca"))
	for i in pilot.roster.size():
		var ship:Dictionary=pilot.roster[i]
		var active:bool=i==pilot.selected
		var rect:=card(i,pilot.roster.size())
		var pos:=rect.position
		box(rect,PALE if active else DARK,13)
		box(Rect2(pos+Vector2(11,13),Vector2(34,42)),Color(ship["color"]),9)
		centered(str(i+1),pos.x+28,pos.y+41,18,DEEP,true)
		label(ship["title"],pos.x+55,pos.y+31,19,DEEP if active else PALE,true)
		label(ship["type"],pos.x+55,pos.y+51,11,Color("38616a") if active else MUTED,true)
	if pilot.roster.size()==1:
		label("Arrow keys or WASD",56,659,17,PALE,true)
		label("Tap the water to steer",56,682,14,MUTED)
		label("8 views   /   8 frames",851,659,17,PALE,true)
		label("Pilot launch demo",851,682,14,MUTED)
	if pilot.inspect_mode:
		inspect_hull()
		return
	if not pilot.underway and not pilot.help and not pilot.paused:
		box(Rect2(338,549,476,40),Color("093344ed"),20)
		centered("Tap the water or use WASD to reach buoy 1",576,575,17,PALE,true)
	elif pilot.flash>0.0 and not pilot.ended:
		box(Rect2(465,104,222,37),NAVY,18)
		centered("Buoy %d cleared" % pilot.stage,576,129,16,MINT,true)
	if pilot.paused or pilot.ended or pilot.help:
		draw_rect(Rect2(0,90,1152,517),Color("092b3c95"))
		if pilot.help:
			box(Rect2(293,180,566,326),PALE,21)
			label("Harbor controls",332,239,31,DEEP,true)
			label("Steer through all five rings in order.",332,279,18,NAVY)
			label("Click or tap the water to set a course.",332,311,18,NAVY)
			label("Use WASD or the arrow keys to take the helm.",332,343,18,NAVY)
			label("Space pauses. R restarts. Tab cycles hulls.",332,375,18,NAVY)
			box(Rect2(329,406,492,62),NAVY,14)
			centered("Tap anywhere or press H to return",576,445,18,GOLD,true)
		else:
			box(Rect2(355,239,442,202),NAVY,18)
			centered("Run complete" if pilot.ended else "Paused",576,301,34,PALE,true)
			centered(clock_text(pilot.elapsed)+"    /    Best "+clock_text(pilot.best) if pilot.ended else "Your position is saved for this run.",576,346,18,MINT,true)
			centered("Tap or press Space to sail again" if pilot.ended else "Tap or press Space to resume",576,402,16,GOLD,true)

func _draw() -> void:
	if front:
		hud()
	else:
		sea()
func inspect_hull() -> void:
	draw_rect(Rect2(0,90,1152,517),Color("0b3a4b"))
	var chosen:Dictionary=pilot.roster[pilot.selected]
	var art:SpriteFrames=pilot.boat.sprite_frames
	var cycle:int=pilot.inspected_frame
	var view:int=pilot.inspect_row
	var names:=["E","SE","S","SW","W","NW","N","NE"]
	label(chosen["title"]+"   /   "+chosen["type"].capitalize(),53,136,24,PALE,true)
	label("Tap a heading or press Left and Right",704,134,18,MUTED)
	for j in 8:
		var rect:=Rect2(53+j*134,157,112,91)
		var fill:=Color("247183") if j==view else Color("155364")
		var edge:=GOLD if j==view else Color.TRANSPARENT
		box(rect,fill,13,edge)
		var tile:=art.get_frame_texture("view_%02d"%j,cycle)
		draw_texture_rect(tile,Rect2(rect.position+Vector2(12,-3),Vector2(88,88)),false)
		centered(names[j],rect.position.x+56,269,13,GOLD if j==view else MUTED,true)
	box(Rect2(53,293,583,286),Color("176173"),13)
	for j in 15:
		var x:=67+39*j
		draw_line(Vector2(x,299),Vector2(x,572),Color("8edacf12"),1,true)
	for j in 7:
		var y:=311+38*j
		draw_line(Vector2(60,y),Vector2(629,y),Color("8edacf12"),1,true)
	var origin:=Vector2(344,461)
	draw_line(Vector2(62,origin.y),Vector2(627,origin.y),Color("9ce6cf70"),1.6)
	draw_line(Vector2(origin.x,299),Vector2(origin.x,572),Color("9ce6cf70"),1.6)
	var frame:=art.get_frame_texture("view_%02d"%view,cycle)
	draw_texture_rect(frame,Rect2(origin-Vector2(128,156),Vector2(256,256)),false)
	draw_circle(origin,5,GOLD)
	hoop(origin,10,10,DEEP,2)
	label("Pivot   128 × 156 px",71,559,15,PALE)
	label("view_%02d    /    %s"%[view,names[view]],683,349,33,GOLD,true)
	label("256 × 256 px     •     8 fps     •     Frame %d of 8"%(cycle+1),685,389,18,PALE)
	for k in 8:
		box(Rect2(685+52*k,424,45,9),GOLD if k==cycle else Color("236172"),4)
	for entry in [[680,73,"<"],[763,73,">"],[851,106,"Step"],[974,125,"Stop" if pilot.looping else "Loop"]]:
		box(Rect2(entry[0],475,entry[1],52),Color("226675"),10)
		centered(entry[2],entry[0]+entry[1]/2.0,508,19,PALE,true)
	label("Space toggles playback. Up steps one frame.",684,562,16,MUTED)
