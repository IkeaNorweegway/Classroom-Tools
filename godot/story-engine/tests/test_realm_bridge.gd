# The prologue bridge, played by hand (the test player skips walking and cut scenes): real key presses and clicks.
# Walking to the end of the road, or clicking the bridge, must start the fall, and the fall must play through to Orrin's goal.
#   godot --headless --path godot/story-engine -s res://tests/test_realm_bridge.gd -- game=realm debug=1 auto=right how=keys|click|space
# how=keys: hold the right arrow along the top lane. how=click: click the bridge deck. how=space: start on the trigger tile, press Space.
extends SceneTree

var Tn
var bad := 0


func ok(c: bool, what: String) -> void:
	print(("ok: " if c else "PROBLEM: ") + what)
	if not c:
		bad += 1


func key(code: int, down: bool) -> void:
	var e := InputEventKey.new()
	e.keycode = code
	e.physical_keycode = code
	e.pressed = down
	Input.parse_input_event(e)


func tap(code: int) -> void:
	key(code, true)
	await process_frame
	await process_frame
	key(code, false)


func secs(s: float) -> void:
	await create_timer(s).timeout


func _initialize() -> void:
	OS.low_processor_usage_mode = false
	var how := "keys"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("how="):
			how = a.substr(4)
	await process_frame
	Tn = root.get_node("Town")
	Tn.goal_changed.connect(func(): Tn.auto = "", CONNECT_ONE_SHOT)   # the test player stops at the first goal
	change_scene_to_file("res://main.tscn")
	await secs(2.0)
	ok(Tn.goal_target == "thing:bridge", "the first goal is the bridge")
	match how:
		"keys":
			Tn.go("brindle", 41, 26, "right")
			key(KEY_RIGHT, true)
			await secs(4.0)
			key(KEY_RIGHT, false)
		"click":
			Tn.go("brindle", 42, 27, "right")
			await secs(1.0)
			var sp: Vector2 = Tn.world.camera.unproject_position(Tn.world.tile_pos(Vector2i(49, 26)) + Vector3(0, 0.15, 0))
			ok(Tn.world.tile_at_screen(sp) == Vector2i(49, 26), "the click lands on the bridge deck")
			var e := InputEventMouseButton.new()
			e.button_index = MOUSE_BUTTON_LEFT
			e.pressed = true
			e.position = sp
			Tn.world._unhandled_input(e)
			await secs(4.0)
		"space":
			Tn.world.load_map(Tn.maps.brindle, Vector2i(47, 27), "right")   # as a save made there loads
			await secs(0.5)
			if not Tn.ui.say_box.visible:
				await tap(KEY_SPACE)
			await secs(0.5)
	print("at ", Tn.world.me.tile, " goal ", Tn.goal_target)
	ok(Tn.goal_target == "", "the bridge goal is reached")
	var t := 0.0
	while t < 60.0 and Tn.goal_target != "person:orrin" and Tn.goal_target == "":
		await secs(0.4)
		t += 0.4
		if Tn.ui.say_box.visible and not Tn.cutscene.playing:
			Tn.ui.next_pressed.emit()
	ok(bool(Tn.flag("bridge_fell", false)), "the bridge fell")
	ok(Tn.goal_target == "person:orrin", "the next goal is Orrin")
	ok(Tn.ui.open == 0 and not Tn.cutscene.playing, "you can walk again")
	print("test_realm_bridge %s: %d problems" % [how, bad])
	quit(1 if bad else 0)
