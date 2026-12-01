# The map on the screen (a game with `var mini_map := true`): a small corner map you can leave on while you walk.
# Shows you (red), the goal or the way out towards it (gold), and the dotted way there. Tap it to walk; tapping the gold
# diamond walks right up to the goal. Map in the top bar or the M key turns it on and off (kept in the profile: mini_map).
# The map itself is drawn once by town_map.gd (mini); only the marks on top are redrawn as you walk.
extends PanelContainer

const TownMap = preload("res://engine/ui/town_map.gd")
const WIDTH := 236.0
const SNAP := 2.5                  # tiles: a tap this near the diamond means the goal

var T                              # Town
var view                           # TownMap (the still picture)
var marks: Control                 # you, the goal and the way, redrawn as you walk
var you := Vector2i(-1, -1)
var goal = null                    # Vector2i on the map shown, or null
var way: Array[Vector2i] = []


func _init(town) -> void:
	T = town


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP
	add_theme_stylebox_override("panel", T.ui._box(Color(1, 0.99, 0.97, 0.95), T.ui.ACCENT, 10, 2, 5))
	var col: VBoxContainer = T.ui.vbox(4)
	add_child(col)
	view = TownMap.new(null, T.ui.font)
	view.mini = true
	view.mouse_filter = Control.MOUSE_FILTER_STOP
	view.gui_input.connect(_on_map_input)
	col.add_child(view)
	marks = Control.new()
	marks.set_anchors_preset(Control.PRESET_FULL_RECT)
	marks.mouse_filter = Control.MOUSE_FILTER_IGNORE
	marks.draw.connect(_draw_marks)
	view.add_child(marks)
	var row: HBoxContainer = T.ui.hbox(6)
	var hint: Label = T.ui.label("Tap the map to walk", "Muted", false)
	hint.add_theme_font_size_override("font_size", 13)
	hint.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hint.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	row.add_child(hint)
	var big: Button = T.ui.button("Full map", false, T.open_town_map)
	big.custom_minimum_size = Vector2(0, 40)
	big.focus_mode = Control.FOCUS_NONE   # Space is for talking, not for pressing this again
	big.add_theme_font_size_override("font_size", 14)
	row.add_child(big)
	col.add_child(row)
	anchor_left = 1.0
	anchor_right = 1.0
	grow_horizontal = Control.GROW_DIRECTION_BEGIN
	visible = false


## On, and nothing else has the screen (a box, a cut scene, a puzzle room, a shift).
func _process(_dt: float) -> void:
	var show_now: bool = T.mini_on() and T.ui.hud.visible and T.ui.open == 0 and not T.running_day and not T.cutscene.playing \
		and not T.chamber.active and not T.live.active and not T.G.is_empty() and T._map_view() != null
	if show_now and not visible:
		update()
	visible = show_now
	if visible:
		offset_right = -10
		offset_top = T.ui.hud.size.y + 8


func update() -> void:
	if view == null or T.world.map == null:
		return
	var m = T._map_view()
	if m == null:
		return
	if view.map != m:
		view.map = m
		view.custom_minimum_size = Vector2(WIDTH, roundf(WIDTH * m.h / m.w))
	way = []
	var here := ""
	if T.world.map == m:
		you = T.world.me.tile
		goal = T._goal_tile()
		if goal != null:
			way = T.world.route_to(goal)
	else:   # indoors: the building you are in, and the way on from its door
		var od = m.outside_door(T.world.map.id)
		you = od.at if od != null else Vector2i(-1, -1)
		here = T.world.map.id
		goal = T._goal_tile(m.id)
	if view.here != here:
		view.here = here
	view.queue_redraw_if_changed()
	marks.queue_redraw()


func _on_map_input(ev: InputEvent) -> void:
	if not (ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT):
		return
	view.accept_event()
	if not T.world.input_enabled or T.world.map != view.map:
		return
	var p: Vector2 = (ev.position - view.origin()) / view.tile_px()
	if goal != null and p.distance_to(Vector2(goal) + Vector2(0.5, 0.5)) <= SNAP:
		T.walk_to_goal()
	else:
		T.world.walk_to(Vector2i(floori(p.x), floori(p.y)))


func _draw_marks() -> void:
	if view.map == null:
		return
	var s: float = view.tile_px()
	var o: Vector2 = view.origin()
	for i in way.size():
		if i % 2 == 1:
			var c: Vector2 = o + (Vector2(way[i]) + Vector2(0.5, 0.5)) * s
			marks.draw_circle(c, 2.4, Color.WHITE)
			marks.draw_circle(c, 1.6, Color("#9a5b00"))
	if goal != null:
		var g: Vector2 = o + (Vector2(goal) + Vector2(0.5, 0.5)) * s
		var pts := PackedVector2Array([g + Vector2(0, -8), g + Vector2(8, 0), g + Vector2(0, 8), g + Vector2(-8, 0), g + Vector2(0, -8)])
		marks.draw_colored_polygon(pts.slice(0, 4), Color("#f5b82e"))
		marks.draw_polyline(pts, Color("#6b4510"), 1.5)
	if you.x >= 0:
		var p: Vector2 = o + (Vector2(you) + Vector2(0.5, 0.5)) * s
		marks.draw_circle(p, 6.0, Color.WHITE)
		marks.draw_circle(p, 4.5, Color("#d9534a"))
