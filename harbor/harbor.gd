# MIT • Kanokeine Tools
extends Node2D

const Helm = preload("res://harbor/helm.gd")
const Art = preload("res://harbor/chart.gd")
const SAILING := Rect2(98, 165, 956, 385)
const SPAWN := Vector2(235, 320)
const COURSE := [Vector2(530, 437), Vector2(863, 300), Vector2(637, 213), Vector2(315, 481), Vector2(917, 504)]
const REACH := 62.0
var roster: Array
var helm = Helm.new()
var boat: AnimatedSprite2D
var selected := 0
var stage := 0
var underway := false
var paused := false
var ended := false
var elapsed := 0.0
var best := 0.0
var tide := 0.0
var wake: Array = []
var target := Vector2.ZERO
var steering := false
var foam_time := 0.0
var overhead
var water
var flash := 0.0
var frozen := false
var help := false
var window_paused := false
var inspect_mode := false
var inspect_row := 1
var inspected_frame := 0
var sample_clock := 0.0
var looping := true

func toggle_inspection() -> void:
	inspect_mode = not inspect_mode
	help = false
	inspect_row = helm.row
	inspected_frame = boat.frame
	sample_clock = 0.0
	looping = true
	freeze_motion()

func turn_presentation(side: int) -> void:
	inspect_row = posmod(inspect_row + side, 8)

func step_preview() -> void:
	looping = false
	inspected_frame = posmod(inspected_frame + 1, 8)
	sample_clock = 0.0

func _ready() -> void:
	roster = preload("res://harbor/fleet.gd").SHIPS
	water = Art.new()
	water.pilot = self
	add_child(water)
	overhead = Art.new()
	overhead.pilot = self
	overhead.front = true
	add_child(overhead)
	overhead.z_index = 3
	reset()
	choose(0)

func choose(value: int) -> void:
	selected = posmod(value, roster.size())
	var source: PackedScene = roster[selected]["scene"]
	var keep_frame := 0
	var keep_time := 0.0
	if is_instance_valid(boat):
		keep_frame = boat.frame
		keep_time = boat.frame_progress
		boat.hide()
		boat.queue_free()
	boat = source.instantiate()
	add_child(boat)
	boat.z_index = 1
	boat.scale = Vector2.ONE * 0.82
	helm.attach(boat)
	boat.set_frame_and_progress(keep_frame, keep_time)
	freeze_motion()
	redraw()

func reset() -> void:
	stage = 0
	inspect_mode = false
	underway = false
	paused = false
	help = false
	ended = false
	steering = false
	elapsed = 0.0
	flash = 0.0
	wake.clear()
	helm.speed = 0.0
	helm.position = SPAWN
	helm.face(PI * 0.25, true)
	if is_instance_valid(boat):
		boat.position = SPAWN
		boat.set_frame_and_progress(0, 0.0)
	freeze_motion()

func freeze_motion() -> void:
	if is_instance_valid(boat):
		boat.speed_scale = 0.0 if paused or ended or help or window_paused or inspect_mode else 1.0

func redraw() -> void:
	water.queue_redraw()
	overhead.queue_redraw()

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and underway and not ended:
		window_paused = true
		freeze_motion()
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN:
		window_paused = false
		freeze_motion()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_V or (event.keycode == KEY_ESCAPE and inspect_mode):
			toggle_inspection()
		elif event.keycode in [KEY_H,KEY_F1,KEY_ESCAPE] and not inspect_mode:
			help = not help if event.keycode != KEY_ESCAPE else false
		elif event.keycode == KEY_R:
			reset()
		elif inspect_mode and event.keycode in [KEY_LEFT, KEY_A]:
			turn_presentation(-1)
		elif inspect_mode and event.keycode in [KEY_RIGHT,KEY_D]:
			turn_presentation(1)
		elif inspect_mode and event.keycode in [KEY_UP,KEY_W]:
			step_preview()
		elif event.keycode == KEY_SPACE:
			if inspect_mode:
				looping = not looping
			elif ended:
				reset()
			elif help:
				help = false
			else:
				paused = not paused
		elif event.keycode == KEY_TAB:
			choose(selected + (-1 if event.shift_pressed else 1))
		elif event.keycode >= KEY_1 and event.keycode < KEY_1 + roster.size():
			choose(event.keycode - KEY_1)
		freeze_motion()
		redraw()
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		tap(event.position)
	elif event is InputEventScreenTouch and event.pressed:
		tap(event.position)

func tap(p: Vector2) -> void:
	if help:
		help = false
	elif Rect2(765,18,113,58).has_point(p):
		toggle_inspection()
	elif inspect_mode and p.y < 618:
		if Rect2(680,475,73,52).has_point(p):
			turn_presentation(-1)
		elif Rect2(763,475,73,52).has_point(p):
			turn_presentation(1)
		elif Rect2(851,475,106,52).has_point(p):
			step_preview()
		elif Rect2(974,475,125,52).has_point(p):
			looping = not looping
		elif p.y<85:
			toggle_inspection()
		else:
			for i in 8:
				if Rect2(53+i*134,165,112,81).has_point(p):
					inspect_row = i
					break
	elif Rect2(1047, 18, 78, 58).has_point(p):
		help = true
	elif Rect2(965, 18, 68, 58).has_point(p):
		if ended:
			reset()
		else:
			paused = not paused
	elif Rect2(888, 18, 68, 58).has_point(p):
		reset()
	elif (paused or ended) and not inspect_mode:
		if ended:
			reset()
		else:
			paused = false
	elif p.y > 619:
		for i in roster.size():
			if Art.card(i, roster.size()).has_point(p):
				choose(i)
				break
	elif p.y >= 91:
		target = p.clamp(SAILING.position, SAILING.end)
		steering = true
	freeze_motion()
	redraw()

func input_axis() -> Vector2:
	var dx := float(Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)) - float(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT))
	var dy := float(Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)) - float(Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP))
	return Vector2(dx, dy).normalized()

func _process(delta: float) -> void:
	if frozen:
		return
	advance(minf(delta,0.095), input_axis())
	redraw()

func advance(dt: float, command: Vector2) -> void:
	if inspect_mode:
		if looping and not window_paused:
			sample_clock += dt
			while sample_clock >= 0.125:
				inspected_frame = (inspected_frame + 1)%8
				sample_clock -= 0.125
		return
	if paused or help or window_paused or ended:
		return
	tide += dt
	flash = maxf(0.0, flash - dt)
	if not command.is_zero_approx():
		steering = false
	var requested := Helm.SPEED
	if steering:
		var gap: Vector2 = Helm.to_water(target - helm.position)
		if gap.length() > 8.0:
			command = gap.normalized()
			requested = minf(Helm.SPEED, sqrt(2.0 * Helm.BRAKE * maxf(0.0,gap.length()-6.0)))
		else:
			steering = false
	if not command.is_zero_approx():
		underway = true
	if underway:
		elapsed += dt
	helm.move(command, dt, SAILING, requested)
	for puff in wake:
		puff[2] += dt
	while wake.size() > 0 and wake[0][2] >= 1.2:
		wake.pop_front()
	foam_time -= dt
	if helm.speed > 22.0 and foam_time <= 0:
		wake.append([helm.position,helm.heading,0.0])
		foam_time = 0.044
	if stage < COURSE.size() and Helm.to_water(helm.position - COURSE[stage]).length() <= REACH:
		stage += 1
		flash = 0.8
		if stage == COURSE.size():
			ended = true
			steering = false
			if best <= 0.0 or elapsed < best:
				best = elapsed
			freeze_motion()
