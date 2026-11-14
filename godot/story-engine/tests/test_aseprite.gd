# Checks the Realm v2 sprite pipeline (Aseprite → assets/realm2 → engine/sprites/aseprite_sheet.gd): every exported
# sheet loads, tags become animations with Aseprite's frame times, people have the six direction tags, face() picks
# and mirrors the right one, and tile sheets become a TileSet. With out=DIR it saves a picture of every sprite
# standing in 3D at 1366×768.
#   scripts/aseprite/export_sprites.sh && godot --headless --path godot/story-engine -s res://tests/test_aseprite.gd
#   godot --path godot/story-engine --resolution 1366x768 -s res://tests/test_aseprite.gd -- out=/abs/dir
extends SceneTree

const Sheet = preload("res://engine/sprites/aseprite_sheet.gd")
const PERSON_TAGS := ["idle_s", "idle_n", "idle_e", "walk_s", "walk_n", "walk_e"]
var fails := 0


func check(ok: bool, what: String) -> void:
	if not ok:
		fails += 1
		print("FAIL ", what)


func _list(sub: String) -> Array:
	var out := []
	var d := DirAccess.open(Sheet.ROOT + sub)
	if d:
		for f in d.get_files():
			if f.ends_with(".json"):
				out.append(sub + "/" + f.get_basename())
	return out


func _initialize() -> void:
	var args := {}
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1)
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	var sprites := _list("sprites")
	var tiles := _list("tiles")
	check(sprites.size() > 0, "no sprites exported (run scripts/aseprite/export_sprites.sh)")
	var stage := Node3D.new()
	get_root().add_child(stage)
	var x := 0.0
	for p in sprites:
		var d := Sheet.info(p)
		var sf := Sheet.frames(p)
		var tags: Array = d.meta.frameTags
		check(sf.get_animation_names().size() == max(tags.size(), 1), p + ": one animation per tag")
		check(Sheet.texture(p) != null, p + ": png loads")
		for t in tags:
			var n := int(t.to) - int(t.from) + 1
			if t.direction == "forward":
				check(sf.get_frame_count(t.name) == n, "%s %s: %d frames" % [p, t.name, n])
				check(is_equal_approx(sf.get_frame_duration(t.name, 0), float(d.frames[int(t.from)].duration)),
					"%s %s: frame time" % [p, t.name])
		var at: AtlasTexture = sf.get_frame_texture(sf.get_animation_names()[0], 0)
		check(Vector2i(at.get_size()) == Sheet.size(p), p + ": frame keeps full size (pivot fixed)")
		var is_person := "walk_s" in sf.get_animation_names()
		if is_person:
			for t in PERSON_TAGS:
				check(sf.has_animation(t), p + " has " + t)
		var s := Sheet.sprite3d(p)
		s.position = Vector3(x, 0, 0)
		x += 1.2
		stage.add_child(s)
		check(s.is_playing(), p + ": starts playing")
		if is_person:
			Sheet.face(s, "walk", Vector2(-1, 0))
			check(s.animation == "walk_e" and s.flip_h, p + ": west = walk_e mirrored")
			Sheet.face(s, "walk", Vector2(0, -1))
			check(s.animation == "walk_n" and not s.flip_h, p + ": north = walk_n")
			Sheet.face(s, "idle", Vector2(0, 1))
			check(s.animation == "idle_s", p + ": south idle")
	for p in tiles:
		var ts := Sheet.tileset(p)
		var src: TileSetAtlasSource = ts.get_source(0)
		var tsize := Sheet.texture(p).get_size()
		check(src.get_tiles_count() == int(tsize.x / 16) * int(tsize.y / 16), p + ": one tile per 16 px cell")

	if args.has("out"):
		var cam := Camera3D.new()
		stage.add_child(cam)
		cam.look_at_from_position(Vector3(x / 2.0 - 0.6, 1.6, 3.2), Vector3(x / 2.0 - 0.6, 0.5, 0))
		var env := WorldEnvironment.new()
		env.environment = Environment.new()
		env.environment.background_mode = Environment.BG_COLOR
		env.environment.background_color = Color("6b9a5a")
		stage.add_child(env)
		for i in 10:
			await process_frame
		DirAccess.make_dir_recursive_absolute(args.out)
		get_root().get_texture().get_image().save_png(args.out.path_join("realm2_sprites.png"))
		print("saved ", args.out.path_join("realm2_sprites.png"))

	print("test_aseprite: %d sprites, %d tile sheets, %s" % [sprites.size(), tiles.size(),
		"PASS" if fails == 0 else "%d FAIL" % fails])
	quit(1 if fails else 0)
