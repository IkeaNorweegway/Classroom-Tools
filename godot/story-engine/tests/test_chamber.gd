# Puzzle chambers and cut scenes (engine/chamber.gd, engine/cutscene.gd), played on the lab game (games/lab/game.gd).
#   godot --headless --path godot/story-engine -s res://tests/test_chamber.gd -- game=lab debug=1 auto=right hold=puzzle
#   godot --path godot/story-engine --resolution 1366x768 -s res://tests/test_chamber.gd -- game=lab debug=1 auto=right hold=puzzle out=/abs/dir
# Checks: pushing (into walls, into blocks, onto plates), the reset lever, the saved state, a wrong test then a right one
# (tier "second"), that a skipped scene still makes its story changes, that a scene skipped half way gives the camera,
# the top bar and input back, and that a cutscene video loads, fills the letterbox band and frees on skip.
extends SceneTree

var fails := []
var checks := 0
var T


func ok(cond: bool, what: String) -> void:
	checks += 1
	if not cond:
		fails.append(what)


func frames(n: int) -> void:
	for i in n:
		await process_frame


func _initialize() -> void:
	var args := {}
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1)
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	change_scene_to_file("res://main.tscn")
	await frames(3)
	T = root.get_node("Town")
	var waited := 0
	while not (T.chamber.active and T.cur != null and T.cur.kind == "puzzle" and T.auto == "") and waited < 3000:
		await process_frame
		waited += 1
	ok(T.chamber.active, "the frost puzzle starts")
	if not T.chamber.active:
		return _done()
	var W = T.world
	var st: Dictionary = T.chamber.st
	ok(T.flag("intro_seen", false), "a skipped scene still ran its story change")
	ok("lab_open" in T.S.seen_scenes, "the opening scene is marked seen")
	ok(W.exit_locked, "the way out is shut while the puzzle runs")
	ok(W.solid_extra.size() == 6, "four blocks and two levers block the way (got %d)" % W.solid_extra.size())

	# Push b_56 (6,6) north from (6,7), one tile a move, until the back wall stops it.
	var b := func(id): return Vector2i(int(st.p[id].x), int(st.p[id].y))
	for y in [7, 6, 5, 4, 3]:
		W.me.place(Vector2i(6, y))
		W.try_step("up")
		await frames(2)
	ok(b.call("b_56") == Vector2i(6, 2), "the block slides up to the wall and stops there (at %s)" % b.call("b_56"))
	ok(W.solid_extra.has(Vector2i(6, 2)) and not W.solid_extra.has(Vector2i(6, 6)), "the solid tile moves with the block")
	ok(W.me.tile == Vector2i(6, 3), "you stay put when a push fails")

	# Into another block: b_23 (8,7) pushed left from (9,7) stops at (7,7)? It slides to (7,7), then (6,7) is free… so line it up.
	W.me.place(Vector2i(9, 7))
	W.try_step("left")
	await frames(2)
	ok(b.call("b_23") == Vector2i(7, 7), "a push moves one tile")
	st.p.b_half.x = 6
	st.p.b_half.y = 7
	T.chamber._sync(true)
	W.me.place(Vector2i(8, 7))
	W.try_step("left")
	await frames(2)
	ok(b.call("b_23") == Vector2i(7, 7), "a block does not push into another block")

	# A block on a plate presses it; so do you.
	st.p.b_34.x = 8
	st.p.b_34.y = 4
	T.chamber._sync(true)
	W.me.place(Vector2i(8, 5))
	W.try_step("up")
	await frames(3)
	ok(b.call("b_34") == Vector2i(8, 3) and bool(st.p.slot2.on), "a block pushed onto a plate presses it")
	W.me.place(Vector2i(10, 3))
	await frames(3)
	ok(bool(st.p.slot3.on), "standing on a plate presses it")
	W.me.place(Vector2i(10, 5))
	await frames(3)
	ok(not bool(st.p.slot3.on), "stepping off lets it up")

	# The reset lever puts every block back; the saved state is the live one.
	T.chamber.on_interact("thing", "reset")
	await frames(2)
	ok(b.call("b_56") == Vector2i(6, 6) and b.call("b_23") == Vector2i(8, 7) and b.call("b_half") == Vector2i(3, 7), "reset puts the blocks back")
	ok(T.S.pz.frost_line == st, "the puzzle's state is what the save keeps")

	# A wrong test (−3/4 left of −5/6), then the test player finishes: tier "second".
	T.chamber._bot("wrong")
	await frames(2)
	ok(int(st.tries) == 1, "one try counted")
	T.args.erase("hold")
	T.auto = "right"
	waited = 0
	while not T.finished and waited < 3000:
		await process_frame
		waited += 1
	ok(T.finished, "the lab finishes")
	ok(T.S.answers.get("lab_order", {}).get("tier", "") == "second", "a wrong test then a right one is 'second' (got %s)" % T.S.answers.get("lab_order", {}).get("tier", "none"))
	ok(T.flag("frost_done", false), "the step's flag is set")
	ok(not W.exit_locked, "the way out opens again")
	ok("lab_done" in T.S.seen_scenes, "the closing scene is marked seen")

	# A scene skipped half way: its story changes still happen; the camera, the top bar and input come back.
	T.auto = ""
	var open_before: int = T.ui.open
	T.scene("t_skip", [
		{"cam": {"look": "you", "from": [3, 4, 5], "to": [0, 3, 4], "secs": 5.0}},
		{"do": func(): T.set_flag("t_a", true)},
		{"say": "A long caption.", "secs": 6.0},
		{"do": func(): T.set_flag("t_b", true)},
	])
	await frames(5)
	ok(T.cutscene.playing and W.cam_hold, "the scene holds the camera while it plays")
	ok(not T.ui.hud.visible, "the top bar hides during a scene")
	T.cutscene.skip()
	waited = 0
	while T.cutscene.playing and waited < 600:
		await process_frame
		waited += 1
	ok(not T.cutscene.playing, "a skipped scene ends")
	ok(T.flag("t_a", false) and T.flag("t_b", false), "both story changes ran though the scene was skipped")
	ok(not W.cam_hold and T.ui.hud.visible and T.ui.open == open_before, "camera, top bar and input are given back")

	# A cutscene still: the image loads and is shown at a whole-number scale, centred, then freed on skip.
	T.auto = ""
	var still_path := "res://assets/realm2/cutscenes/bridge_fall.png"
	var still_tex = load(still_path)
	ok(still_tex != null, "the bridge_fall still loads (run scripts/blender/render_still.sh bridge_fall)")
	open_before = T.ui.open
	T.scene("t_still", [
		{"still": still_path, "secs": 10.0},
		{"say": "The bridge drops.", "secs": 10.0},
	])
	waited = 0
	while T.cutscene.playing and T.cutscene._still_rect == null and waited < 120:
		await process_frame
		waited += 1
	var sr: TextureRect = T.cutscene._still_rect
	ok(sr != null, "the still is shown")
	if sr:
		ok(sr.texture != null and sr.texture.resource_path == still_path, "the still uses the cutscene image")
		ok(sr.texture_filter == CanvasItem.TEXTURE_FILTER_NEAREST, "the still uses nearest filtering")
		var k: int = int(sr.size.x / sr.texture.get_width())
		ok(k >= 1 and sr.size == sr.texture.get_size() * k, "the still is scaled by a whole number")
		ok(sr.position.is_equal_approx((T.ui.root.size - sr.size) * 0.5), "the still is centred")
		ok(sr.get_parent() == T.ui.fx_layer, "the still lives in the fx layer")
		ok(T.cutscene._still_bg != null and T.cutscene._still_bg.get_parent() == T.ui.fx_layer, "the still has a black backing")
	if args.has("out"):
		if DisplayServer.get_name() == "headless":
			print("headless; screenshot skipped")
		else:
			await create_timer(0.45).timeout   # let the fade-in finish
			var simg: Image = root.get_texture().get_image()
			DirAccess.make_dir_recursive_absolute(str(args.out))
			var sshot: String = str(args.out).path_join("cutscene_still.png")
			simg.save_png(sshot)
			print("saved ", sshot)
	T.cutscene.skip()
	waited = 0
	while T.cutscene.playing and waited < 600:
		await process_frame
		waited += 1
	ok(not T.cutscene.playing, "the skipped still scene ends")
	ok(T.cutscene._still_rect == null, "a skipped still frees its texture")
	ok(not W.cam_hold and T.ui.hud.visible and T.ui.open == open_before, "the still scene gives the camera and HUD back")

	# A cutscene video: the Ogg loads and plays under the bars, then frees on skip.
	T.auto = ""
	var video_path := "res://assets/realm2/cutscenes/bridge_fall.ogv"
	var video_stream = load(video_path)
	ok(video_stream != null, "the bridge_fall video loads (run scripts/blender/render_still.sh bridge_fall)")
	open_before = T.ui.open
	T.scene("t_video", [{"video": video_path}])
	waited = 0
	while T.cutscene.playing and T.cutscene._video == null and waited < 120:
		await process_frame
		waited += 1
	var vp: VideoStreamPlayer = T.cutscene._video
	ok(vp != null, "the video is shown")
	if vp:
		ok(vp.stream != null, "the video has a stream")
		ok(vp.is_playing(), "the video is playing")
		ok(vp.get_parent() == T.ui.fx_layer, "the video lives in the fx layer")
		ok(T.cutscene._video_back != null and T.cutscene._video_back.get_parent() == T.ui.fx_layer, "the video has a black backing")
		var bar: float = T.ui.root.size.y * 0.12
		ok(is_equal_approx(vp.position.y, bar) and is_equal_approx(vp.size.y, T.ui.root.size.y - bar * 2.0), "the video fills the letterbox band")
	if args.has("out"):
		if DisplayServer.get_name() == "headless":
			print("headless; screenshot skipped")
		else:
			await create_timer(0.8).timeout
			var img: Image = root.get_texture().get_image()
			DirAccess.make_dir_recursive_absolute(str(args.out))
			var shot: String = str(args.out).path_join("cutscene_video.png")
			img.save_png(shot)
			print("saved ", shot)
	T.cutscene.skip()
	waited = 0
	while T.cutscene.playing and waited < 600:
		await process_frame
		waited += 1
	ok(not T.cutscene.playing, "the skipped video scene ends")
	ok(T.cutscene._video == null and T.cutscene._video_back == null, "a skipped video frees its player and backing")
	ok(not W.cam_hold and T.ui.hud.visible and T.ui.open == open_before, "the video scene gives the camera and HUD back")
	_done()


func _done() -> void:
	if fails.is_empty():
		print("test_chamber: all %d checks passed" % checks)
	else:
		print("test_chamber: %d of %d checks failed" % [fails.size(), checks])
		for f in fails:
			print("  FAIL ", f)
	quit(1 if fails.size() else 0)
