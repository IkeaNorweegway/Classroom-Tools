# The map on the screen (engine/ui/mini_map.gd), used by hand: M turns it on and off, tapping it walks, tapping the goal
# walks up to it, it shows the way out when the goal is elsewhere, and it hides behind boxes. Checks the Realm's prologue.
#   godot --headless --path godot/story-engine -s res://tests/test_minimap.gd -- game=realm debug=1 auto=right
extends SceneTree

var Tn
var bad := 0


func ok(c: bool, what: String) -> void:
	print(("ok: " if c else "PROBLEM: ") + what)
	if not c:
		bad += 1


func secs(s: float) -> void:
	await create_timer(s).timeout


func key(code: int) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = code
		e.physical_keycode = code
		e.pressed = down
		Input.parse_input_event(e)
		await process_frame
		await process_frame


func click(at: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = at
		e.global_position = at
		root.push_input(e, true)
		await process_frame


func on_map(t: Vector2i) -> Vector2:
	var v = Tn.mini.view
	return v.global_position + v.origin() + (Vector2(t) + Vector2(0.5, 0.5)) * v.tile_px()


func _initialize() -> void:
	OS.low_processor_usage_mode = false
	await process_frame
	Tn = root.get_node("Town")
	Tn.goal_changed.connect(func(): Tn.auto = "", CONNECT_ONE_SHOT)
	change_scene_to_file("res://main.tscn")
	await secs(2.0)
	var M = Tn.mini
	ok(M != null and not M.visible and Tn._mini_btn.text == "Show map", "off at the start")
	await key(KEY_M)
	await secs(0.3)
	ok(M.visible and Tn._mini_btn.text == "Hide map" and bool(Tn.P.mini_map), "M turns it on, kept in the profile")
	ok(M.goal == Vector2i(47, 26) and M.way.size() > 20, "it shows the bridge and the way there (%d tiles)" % M.way.size())
	var r: Rect2 = M.get_global_rect()
	ok(root.get_visible_rect().encloses(r) and not r.intersects(Tn.ui.hud.get_global_rect()), "on the screen, clear of the top bar %s" % r)
	Tn.open_menu()
	await secs(0.3)
	ok(not M.visible, "hidden behind the Menu")
	Tn._ui_done.emit("close")
	await secs(0.3)
	ok(M.visible, "back after the Menu")
	await click(on_map(Vector2i(16, 27)))
	await secs(2.5)
	ok(Tn.world.me.tile == Vector2i(16, 27) and M.you == Vector2i(16, 27), "tapping the map walks there %s" % Tn.world.me.tile)
	await click(M.view.get_parent().get_child(1).get_child(1).get_global_rect().get_center())
	await secs(0.4)
	ok(Tn.ui.open == 1 and not M.visible, "Full map opens the big map")
	Tn._ui_done.emit("close")
	await secs(0.3)
	# the same goal from Highstead: the way on is the road south
	Tn.go("highstead", 18, 34, "down")
	await secs(0.5)
	ok(M.view.map.id == "highstead" and M.goal != null and M.goal.y == 45 and M.way.size() > 5, "from Highstead it shows the way out %s" % [M.goal])
	await click(on_map(M.goal))
	await secs(6.0)
	ok(Tn.world.map.id == "brindle", "tapping the way out walks through to Brindle Ford")
	# indoors: the map outside, you at the door
	Tn.go("cottage", 4, 5, "down")
	await secs(0.5)
	ok(M.view.map.id == "brindle" and M.you.x >= 0 and M.goal == Vector2i(47, 26) and M.way.is_empty(), "indoors it shows the village")
	Tn.go("brindle", 38, 27, "right")
	await secs(0.5)
	await click(on_map(M.goal))
	await secs(5.0)
	ok(Tn.goal_target == "" and Tn.ui.say_box.visible and not M.visible, "tapping the diamond reaches the bridge and starts its scene")
	var t := 0.0
	while t < 60.0 and Tn.goal_target == "":
		await secs(0.4)
		t += 0.4
		if Tn.ui.say_box.visible and not Tn.cutscene.playing:
			Tn.ui.next_pressed.emit()
	await secs(0.5)
	ok(M.visible and M.goal == Vector2i(46, 28), "then it shows Orrin")
	await click(on_map(M.goal))
	await secs(3.0)
	ok(Tn.goal_target == "" and Tn.ui.say_box.visible, "tapping Orrin's diamond walks up and talks")
	print("test_minimap: %d problems" % bad)
	quit(1 if bad else 0)
