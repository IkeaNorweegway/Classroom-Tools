# Realm v2 sprites: reads a sheet exported by scripts/aseprite/export_sprites.sh (name.png + name.json in
# res://assets/realm2/…) and makes Godot nodes from it. Each Aseprite tag becomes an animation; frame times come
# from Aseprite. Tags loop unless the tag name ends in "_once" or the tag has a repeat count. Ping-pong and reverse
# tags are turned into plain frame lists.
#   const Sheet = preload("res://engine/sprites/aseprite_sheet.gd")
#   var s := Sheet.sprite3d("sprites/hero")   # stands up in the 3D world, faces the camera, feet on the ground
#   var s := Sheet.sprite2d("sprites/hero")   # for a flat 2D scene
#   Sheet.face(s, "walk", Vector2(-1, 0))     # plays walk_e flipped (west); s / n / e tags, west = east mirrored
#   var ts := Sheet.tileset("tiles/meadow")   # TileSet with one atlas, 16 px cells
extends RefCounted

const ROOT := "res://assets/realm2/"
const PIXEL := 1.0 / 32.0   # world size of one pixel in 3D: a 32 px sprite is 1 tile (= 1 unit) tall

static var _cache := {}


static func info(path: String) -> Dictionary:
	var f := FileAccess.open(ROOT + path + ".json", FileAccess.READ)
	if f == null:
		push_error("aseprite_sheet: no " + ROOT + path + ".json")
		return {}
	var d = JSON.parse_string(f.get_as_text())
	return d if d is Dictionary else {}


static func texture(path: String) -> Texture2D:
	var p := ROOT + path + ".png"
	if ResourceLoader.exists(p):
		return load(p)
	# Not imported yet (fresh export, no `godot --import`): read the PNG straight from disk.
	var img := Image.load_from_file(ProjectSettings.globalize_path(p))
	return ImageTexture.create_from_image(img) if img else null


static func frames(path: String) -> SpriteFrames:
	if _cache.has(path):
		return _cache[path]
	var d := info(path)
	var tex := texture(path)
	var sf := SpriteFrames.new()
	sf.remove_animation("default")
	if d.is_empty() or tex == null:
		return sf
	var list: Array = d.frames
	var tags: Array = d.meta.get("frameTags", [])
	if tags.is_empty():
		tags = [{"name": "default", "from": 0, "to": list.size() - 1, "direction": "forward"}]
	for t in tags:
		var ids := range(int(t.from), int(t.to) + 1)
		match t.get("direction", "forward"):
			"reverse":
				ids.reverse()
			"pingpong":
				var back := ids.slice(1, ids.size() - 1)
				back.reverse()
				ids += back
			"pingpong_reverse":
				ids.reverse()
				var back2 := ids.slice(1, ids.size() - 1)
				back2.reverse()
				ids += back2
		var a: String = t.name
		sf.add_animation(a)
		sf.set_animation_speed(a, 1000.0)   # durations below are in ms, so 1000 "fps" makes them seconds
		sf.set_animation_loop(a, not (a.ends_with("_once") or t.has("repeat")))
		for i in ids:
			var fr: Dictionary = list[i]
			var at := AtlasTexture.new()
			at.atlas = tex
			at.region = Rect2(fr.frame.x, fr.frame.y, fr.frame.w, fr.frame.h)
			# Trimmed frames: pad back to the full size so the pivot never jumps.
			var ss: Dictionary = fr.spriteSourceSize
			var full: Dictionary = fr.sourceSize
			at.margin = Rect2(ss.x, ss.y, full.w - fr.frame.w, full.h - fr.frame.h)
			sf.add_frame(a, at, float(fr.duration))
	_cache[path] = sf
	return sf


static func size(path: String) -> Vector2i:
	var d := info(path)
	if d.is_empty() or d.frames.is_empty():
		return Vector2i.ZERO
	var s: Dictionary = d.frames[0].sourceSize
	return Vector2i(int(s.w), int(s.h))


# A sprite standing in the 3D world: pixel-sharp, unshaded, turns to face the camera on the y axis only,
# feet (bottom centre) at the node's origin.
static func sprite3d(path: String, billboard := true) -> AnimatedSprite3D:
	var s := AnimatedSprite3D.new()
	s.sprite_frames = frames(path)
	s.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	s.pixel_size = PIXEL
	s.shaded = false
	s.alpha_cut = SpriteBase3D.ALPHA_CUT_DISCARD
	s.billboard = BaseMaterial3D.BILLBOARD_FIXED_Y if billboard else BaseMaterial3D.BILLBOARD_DISABLED
	s.centered = true
	s.offset = Vector2(0, size(path).y / 2.0)
	_start(s)
	return s


# A sprite for a flat 2D scene: feet at the node's origin.
static func sprite2d(path: String) -> AnimatedSprite2D:
	var s := AnimatedSprite2D.new()
	s.sprite_frames = frames(path)
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.centered = true
	s.offset = Vector2(0, -size(path).y / 2.0)
	_start(s)
	return s


static func _start(s) -> void:
	var names: PackedStringArray = s.sprite_frames.get_animation_names()
	if names.is_empty():
		return
	var first := "idle_s" if "idle_s" in names else ("idle" if "idle" in names else names[0])
	s.animation = first
	s.play(first)


# Plays action_<dir> for a move or facing direction: s, n, e, and west as east mirrored.
# Falls back to the bare action ("idle") when the sprite has no directions.
static func face(s, action: String, dir: Vector2) -> void:
	var tag := action
	var flip := false
	if dir != Vector2.ZERO:
		if absf(dir.x) > absf(dir.y):
			tag += "_e"
			flip = dir.x < 0
		else:
			tag += "_s" if dir.y > 0 else "_n"
	if not s.sprite_frames.has_animation(tag):
		tag = action if s.sprite_frames.has_animation(action) else s.animation
	s.flip_h = flip
	if s.animation != tag or not s.is_playing():
		s.play(tag)


# A TileSet from a tiles sheet: one atlas source (id 0), cells of `cell` px, every cell made a tile.
static func tileset(path: String, cell := 16) -> TileSet:
	var ts := TileSet.new()
	ts.tile_size = Vector2i(cell, cell)
	var src := TileSetAtlasSource.new()
	src.texture = texture(path)
	src.texture_region_size = Vector2i(cell, cell)
	if src.texture:
		var grid := Vector2i(src.texture.get_size()) / cell
		for y in grid.y:
			for x in grid.x:
				src.create_tile(Vector2i(x, y))
	ts.add_source(src, 0)
	return ts
