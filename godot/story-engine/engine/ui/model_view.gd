# A small 3D picture of a rigged person (the student avatar), for panels: the avatar picker, Pat's stall, the closet.
# It shows the real model the game will draw, dressed from a look, turning slowly (still when motion is reduced).
#
#   var v := ModelView.make(look, Vector2(150, 190), ui.reduce_motion)
#   v.set_look(new_look)          # redress it
#   var p := ModelView.portrait(look, Vector2(76, 76))   # head and shoulders, front-on, still (the dialogue box)
extends SubViewportContainer

const Pack = preload("res://engine/world3d/pack.gd")

var vp: SubViewport
var pivot: Node3D
var person: Node3D
var spin := true
var look := {}
var head_shot := false
var cam: Camera3D


static func make(l: Dictionary, size := Vector2(150, 190), still := false) -> SubViewportContainer:
	var v = load("res://engine/ui/model_view.gd").new()
	v.custom_minimum_size = size
	v.stretch = true
	v.spin = not still
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v._build()
	v.set_look(l)
	return v


## Head and shoulders, front-on and still: the speaker's own model in the dialogue box.
static func portrait(l: Dictionary, size := Vector2(76, 76)) -> SubViewportContainer:
	var v = load("res://engine/ui/model_view.gd").new()
	v.custom_minimum_size = size
	v.stretch = true
	v.spin = false
	v.head_shot = true
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v._build()
	v.set_look(l)
	return v


func _build() -> void:
	vp = SubViewport.new()
	vp.own_world_3d = true
	vp.transparent_bg = true
	vp.msaa_3d = Viewport.MSAA_2X
	add_child(vp)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color = Color("#f4ead8")
	env.environment.ambient_light_energy = 0.55
	vp.add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-40, 35, 0)
	sun.light_energy = 1.0
	vp.add_child(sun)
	cam = Camera3D.new()
	cam.fov = 30.0
	cam.transform = Transform3D(Basis(), Vector3(0, 0.95, 2.45)).looking_at(Vector3(0, 0.52, 0))
	vp.add_child(cam)
	cam.current = true
	pivot = Node3D.new()
	pivot.rotation_degrees.y = -12.0 if head_shot else -20.0
	vp.add_child(pivot)


func set_look(l: Dictionary) -> void:
	look = l
	if person:
		person.queue_free()
		person = null
	var m := str(l.get("model", ""))
	if m == "":
		return
	person = Pack.person(m.get_base_dir(), m.get_file(), l)
	pivot.add_child(person)
	if head_shot:
		_frame_head()


## Points the camera at the head: from the rig's "head" bone if there is one, else the top of the model.
func _frame_head() -> void:
	var y := 0.8
	var sks := person.find_children("*", "Skeleton3D", true, false)
	var sk: Skeleton3D = sks[0] if not sks.is_empty() else null
	var b := sk.find_bone("head") if sk else -1
	if b >= 0:
		var t := sk.get_bone_global_rest(b)
		var n: Node = sk
		while n and n != person:   # the skeleton's place inside the model (not yet in the tree, so add it up by hand)
			if n is Node3D:
				t = (n as Node3D).transform * t
			n = n.get_parent()
		t = person.transform * t
		y = t.origin.y
	y += 0.14   # the middle of the face, a little above the neck
	cam.fov = 30.0
	cam.transform = Transform3D(Basis(), Vector3(0, y + 0.06, 1.55)).looking_at(Vector3(0, y - 0.04, 0))


func _process(delta: float) -> void:
	if spin and is_visible_in_tree():
		pivot.rotation.y += delta * 0.6
