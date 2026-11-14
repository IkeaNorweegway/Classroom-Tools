# LDtk levels → the map dictionaries MapData takes (format at the top of map_data.gd).
#
# The .ldtk project is read as JSON, not through the editor plugin (addons/ldtk-importer), so a level
# loads the same in the editor, in headless tests and in an exported build. The plugin is only for
# looking at levels in Godot; it is the authoring half of the pipeline, this file is the game half.
#
# One LDtk cell is one tile. Levels are authored in LDtk, then a game asks for them:
#     const LDtkMap = preload("res://engine/world/ldtk_map.gd")
#     var maps := LDtkMap.maps("res://games/realm/levels/brindle_ford.ldtk")   # { map id: map dict }
#     var one := LDtkMap.map_dict(level, defs)                                  # one level's dict
#
# What LDtk supplies, and how it is read:
#   - The map's size: the level's pixel size ÷ its cell size.
#   - Ground: the IntGrid layer named "ground" (or the first IntGrid/AutoLayer). Cell value 0 is the
#     map's base kind ("grass" unless the level sets "base"); any other value is a kind named by
#     `kinds` (value → kind), else by the layer definition's value identifier in snake_case
#     ("Grass" → "grass"). A game that reuses the CEFL kinds passes e.g. {1: "path", 2: "water"}.
#   - Entities, by their identifier (snake_case), one cell = one tile, sized by the entity's box:
#       prop      → props     { k: "pack", pack, x, y, w, h, id?, label?, solid?, … }
#       building  → buildings { id, pack, x, y, w, h, door?, to?, sign?, face?, … }
#       link/door → links     { x, y, w, h, to, at?, dir? }
#       spot      → spots[id] = { x, y, label }
#       person    → spots[id] = { x, y, label }   (the game puts the person who stands there)
#     Every other entity field is copied onto the entry, so a game can read its own fields.
#   - Level fields: `name` (String) is the map's name, `base` (String) its base kind, `room` (JSON)
#     is MapData's room block (floor, wall, exit), and `map` (JSON) is merged into the dict last, for
#     anything LDtk cannot express (draws, districts, road_lines, fill, links between areas, …).
#
# Levels split into their own files (LDtk's "external levels") are followed and read the same way.
#
# An exported build cannot read the .ldtk source (Godot ships the imported scene, not the file), so a
# game that uses a level bakes it first: scripts/ldtk_bake.sh writes <level>.map.json beside it from
# every .ldtk under a game, and the same maps() call reads either file. Baking is a dev step, check the
# .map.json in (like any other asset) so the game and an export load the same numbers.
extends RefCounted

const DEFAULT_GRID := 16


## Every level in a project, by map id (the level identifier in snake_case). Takes a .ldtk source or a
## baked .map.json.
static func maps(path: String, kinds: Dictionary = {}) -> Dictionary:
	if not path.ends_with(".ldtk"):
		return _read_baked(path)
	var project := read_project(path)
	var out := {}
	for level in project.get("levels", []):
		out[_map_id(level)] = map_dict(level, project.get("defs", {}), kinds)
	return out


## Write <level>.map.json beside a .ldtk source. Returns the path, or "" if the level did not read.
static func bake(path: String, kinds: Dictionary = {}) -> String:
	var maps_out := maps(path, kinds)
	if maps_out.is_empty():
		return ""
	var out := path.get_basename() + ".map.json"
	var f := FileAccess.open(out, FileAccess.WRITE)
	if f == null:
		push_error("LDtk: cannot write %s" % out)
		return ""
	f.store_string(JSON.stringify(_encode(maps_out), "\t"))
	f.close()
	return out


## The levels and definitions in a project. External levels are read and put back in place.
static func read_project(path: String) -> Dictionary:
	var data := _read_json(path)
	if data.is_empty():
		return {}
	var levels := []
	for raw in data.get("levels", []):
		if not raw is Dictionary:
			continue
		var level: Dictionary = raw
		if not level.has("layerInstances") or level.get("layerInstances") == null:
			var ext = level.get("externalRelPath")
			if ext is String and ext != "":
				if ext.is_absolute_path():
					push_error("LDtk: external level outside the project: %s" % ext)
					continue
				var base := path.get_base_dir().simplify_path()
				var prefix := base if base.ends_with("/") else base + "/"
				var full := base.path_join(ext).simplify_path()
				if not full.begins_with(prefix):
					push_error("LDtk: external level outside the project: %s" % ext)
					continue
				level = _read_json(full)
				if level.is_empty():
					continue
		levels.append(level)
	return {"defs": data.get("defs", {}), "levels": levels}


## True when a .ldtk file is a project (it has a top-level levels array). A bare external level file
## has no levels array; the project's bake already includes it. A broken file counts as a project so
## the bake tool reports it.
static func is_project(path: String) -> bool:
	var data := _read_json(path)
	return data.is_empty() or data.has("levels")


## One LDtk level → one map dictionary for MapData.
static func map_dict(level: Dictionary, defs: Dictionary = {}, kinds: Dictionary = {}) -> Dictionary:
	var fields := _fields(level.get("fieldInstances", []))
	var layers: Array = level.get("layerInstances", [])
	var ground_layer := _ground_layer(layers)
	var grid := _grid(level, defs, ground_layer)
	var w: int = int(ground_layer.get("__cWid", floori(float(level.get("pxWid", 0)) / grid)))
	var h: int = int(ground_layer.get("__cHei", floori(float(level.get("pxHei", 0)) / grid)))
	var room = fields.get("room")
	var base: String = str(fields.get("base", "grass"))
	if room is Dictionary:
		base = str(room.get("floor", "wood"))
	var d := {"name": str(fields.get("name", level.get("identifier", ""))), "w": w, "h": h, "base": base}
	if room is Dictionary:
		d["room"] = room
	var value_kinds := _value_kinds(ground_layer, defs)
	var ground := []
	ground.resize(w * h)
	ground.fill(base)
	var csv: Array = ground_layer.get("intGridCsv", [])
	for i in mini(csv.size(), w * h):
		var v := int(csv[i])
		ground[i] = str(kinds.get(v, value_kinds.get(v, base)))
	# A room's floor comes from its room block; only emit a grid when LDtk actually authored one.
	if not ground_layer.is_empty() and ground_layer.has("intGridCsv"):
		d["ground"] = ground

	var props := []
	var buildings := []
	var links := []
	var spots := {}
	for layer in layers:
		if not layer is Dictionary or str(layer.get("__type", "")) != "Entities":
			continue
		var layer_grid := int(layer.get("__gridSize", 0))
		if layer_grid <= 0:
			layer_grid = grid
		for e in layer.get("entityInstances", []):
			if e is Dictionary:
				_entity(e, layer_grid, props, buildings, links, spots)
	if not props.is_empty():
		d["props"] = props
	if not buildings.is_empty():
		d["buildings"] = buildings
	if not links.is_empty():
		d["links"] = links
	if not spots.is_empty():
		d["spots"] = spots
	if fields.get("map") is Dictionary:
		d.merge(fields["map"], true)
	return d


static func _map_id(level: Dictionary) -> String:
	return str(level.get("identifier", "level")).to_snake_case()


## The cell size: the ground layer's, else the project's default, else an entity layer's.
static func _grid(level: Dictionary, defs: Dictionary, ground_layer: Dictionary) -> int:
	var grid := int(ground_layer.get("__gridSize", 0))
	if grid <= 0:
		grid = int(defs.get("defaultGridSize", 0))
	if grid <= 0:
		for layer in level.get("layerInstances", []):
			if layer is Dictionary and str(layer.get("__type", "")) == "Entities":
				grid = int(layer.get("__gridSize", 0))
				if grid > 0:
					break
	return grid if grid > 0 else DEFAULT_GRID


static func _entity(e: Dictionary, grid: int, props: Array, buildings: Array, links: Array, spots: Dictionary) -> void:
	var kind := str(e.get("__identifier", "")).to_snake_case()
	var f := _fields(e.get("fieldInstances", []))
	var cell = e.get("__grid")
	if not cell is Array or cell.size() < 2:
		var px = e.get("px")
		if px is Array and px.size() >= 2:
			cell = [floori(float(px[0]) / grid), floori(float(px[1]) / grid)]
		else:
			cell = [0, 0]
	var x := int(cell[0])
	var y := int(cell[1])
	var w := maxi(1, floori(float(e.get("width", grid)) / grid))
	var h := maxi(1, floori(float(e.get("height", grid)) / grid))
	var pack := str(f.get("pack", ""))
	var entry := f.duplicate(true)
	entry["x"] = x
	entry["y"] = y
	entry["w"] = maxi(1, int(f.get("w", w)))
	entry["h"] = maxi(1, int(f.get("h", h)))
	match kind:
		"building":
			buildings.append(entry)
		"link", "door", "edge":
			var at = f.get("at", null)
			if at == null:
				at = Vector2i(x, y)
			links.append({"x": x, "y": y, "w": entry.w, "h": entry.h, "to": str(f.get("to", "")),
				"at": at, "dir": str(f.get("dir", "up"))})
		"spot", "person":
			var id := str(f.get("id", e.get("iid", "spot")))
			spots[id] = {"x": x, "y": y, "label": str(f.get("label", id))}
		_:
			if pack == "":
				return
			entry["k"] = "pack"
			entry["pack"] = pack
			props.append(entry)


static func _ground_layer(layers: Array) -> Dictionary:
	var first := {}
	for layer in layers:
		if not layer is Dictionary:
			continue
		var t := str(layer.get("__type", ""))
		if t != "IntGrid" and t != "AutoLayer":
			continue
		if str(layer.get("__identifier", "")).to_lower() == "ground":
			return layer
		if first.is_empty():
			first = layer
	return first


## Value → kind, from the layer definition's intGridValues ("Stone" → "stone"). 0 is left out: it is empty.
static func _value_kinds(layer: Dictionary, defs: Dictionary) -> Dictionary:
	var out := {}
	var uid = layer.get("layerDefUid")
	for ld in defs.get("layers", []):
		if not ld is Dictionary or ld.get("uid") != uid:
			continue
		for v in ld.get("intGridValues", []):
			if not v is Dictionary:
				continue
			var value := int(v.get("value", 0))
			if value != 0:
				out[value] = str(v.get("identifier", "")).to_snake_case()
		break
	return out


## Entity or level field instances → { identifier: value }. Points become Vector2i.
static func _fields(instances) -> Dictionary:
	var out := {}
	if not instances is Array:
		return out
	for fi in instances:
		if not fi is Dictionary:
			continue
		var id := str(fi.get("__identifier", ""))
		if id != "":
			out[id] = _value(fi.get("__value"))
	return out


static func _value(v):
	if v is Dictionary and v.has("cx") and v.has("cy"):
		return Vector2i(int(v.cx), int(v.cy))
	if v is Array:
		var a := []
		for item in v:
			a.append(_value(item))
		return a
	return v


## A baked .map.json: the imported JSON resource where Godot has imported it (the editor, an export),
## else the raw file (a headless test that baked it a moment ago).
static func _read_baked(path: String) -> Dictionary:
	if ResourceLoader.exists(path):
		var res = load(path)
		if res is JSON and res.data is Dictionary:
			return _decode(res.data)
	if FileAccess.file_exists(path):
		return _decode(_read_json(path))
	push_error("LDtk: no baked map at %s (run scripts/ldtk_bake.sh)" % path)
	return {}


## JSON keeps no Godot types, so a point is written as {"__point": [x, y]} and read back as Vector2i.
static func _encode(v):
	if v is Vector2i:
		return {"__point": [v.x, v.y]}
	if v is Array:
		var a := []
		for item in v:
			a.append(_encode(item))
		return a
	if v is Dictionary:
		var d := {}
		for k in v:
			d[k] = _encode(v[k])
		return d
	return v


static func _decode(v):
	if v is Dictionary:
		if v.has("__point") and v["__point"] is Array and v["__point"].size() == 2:
			return Vector2i(int(v["__point"][0]), int(v["__point"][1]))
		var d := {}
		for k in v:
			d[k] = _decode(v[k])
		return d
	if v is Array:
		var a := []
		for item in v:
			a.append(_decode(item))
		return a
	return v


static func _read_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		push_error("LDtk: no file at %s" % path)
		return {}
	var text := FileAccess.get_file_as_string(path)
	if text.begins_with("\ufeff"):
		text = text.substr(1)
	var json := JSON.new()
	if json.parse(text) != OK:
		push_error("LDtk: %s line %d: %s" % [path, json.get_error_line(), json.get_error_message()])
		return {}
	return json.data if json.data is Dictionary else {}
