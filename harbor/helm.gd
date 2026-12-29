# MIT • Kanokeine Tools. Heading uses world space, clockwise from east.
extends RefCounted

const OCTANT := TAU / 8.0
const VERTICAL := 0.5
const SPEED := 229.0
const TURN := 4.2
const ACCEL := 388.0
const BRAKE := 475.0

var heading := OCTANT
var speed := 0.0
var position := Vector2.ZERO
var row := 1
var sprite: AnimatedSprite2D
var last_flip := 0

static func to_water(screen: Vector2) -> Vector2:
	return Vector2(screen.x, screen.y / VERTICAL)

static func to_screen(water: Vector2) -> Vector2:
	return Vector2(water.x, water.y * VERTICAL)

static func nearest_row(world_angle: float) -> int:
	return posmod(floori(world_angle / OCTANT + 0.5), 8)

func attach(layer: AnimatedSprite2D) -> void:
	sprite = layer
	row = nearest_row(heading)
	sprite.position = position
	sprite.play("view_%02d" % row)
	sprite.set_frame_and_progress(0, 0.0)

func face(world_angle: float, instant := false) -> void:
	heading = wrapf(world_angle, -PI, PI)
	var next := nearest_row(heading)
	if next == row or not is_instance_valid(sprite):
		row = next
		return
	# Small hysteresis keeps pointer movement at a row boundary from flickering.
	if not instant and absf(angle_difference(row * OCTANT, heading)) < 0.55 * OCTANT:
		return
	var frame := sprite.frame
	var progress := sprite.frame_progress
	row = next
	sprite.play("view_%02d" % row)
	sprite.set_frame_and_progress(frame, progress)
	last_flip += 1

func move(command: Vector2, delta: float, area: Rect2, desired_speed := SPEED) -> void:
	var dt := clampf(delta, 0.0, 0.10)
	var requested := 0.0
	if command.length_squared() > 0.0001:
		var target := command.angle()
		face(rotate_toward(heading, target, TURN * dt))
		requested = minf(maxf(desired_speed, 0.0), SPEED) * maxf(0.0, cos(angle_difference(heading, target)))
	speed = move_toward(speed, requested, (ACCEL if requested > speed else BRAKE) * dt)
	var forward := Vector2.from_angle(heading)
	var next := position + to_screen(forward * speed * dt)
	position = next.clamp(area.position, area.end)
	if is_instance_valid(sprite):
		sprite.position = position
