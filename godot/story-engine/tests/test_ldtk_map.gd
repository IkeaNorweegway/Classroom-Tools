# LDtk levels → map dictionaries (engine/world/ldtk_map.gd), without a window:
#   godot --headless --path godot/story-engine -s res://tests/test_ldtk_map.gd
# A small project is written on the fly (two levels inline, one as an external level file) and read back:
# ground kinds from the IntGrid and from the layer definition, the kinds override, the level fields,
# every entity kind, the point field, the external level, a broken file, and that MapData takes the
# result (solid cells, the door's link, things by id, a room).
extends SceneTree

const LDtkMap = preload("res://engine/world/ldtk_map.gd")
const MapData = preload("res://engine/world/map_data.gd")

const DIR := "user://ldtk_test"

var checks := 0
var fails := []


func ok(cond: bool, what: String) -> void:
	checks += 1
	if not cond:
		fails.append(what)


func _init() -> void:
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(DIR))
	var path := DIR.path_join("project.ldtk")
	_write(path, _project())
	var project := LDtkMap.read_project(path)
	ok(project.levels.size() == 3, "three levels are read (got %d)" % project.levels.size())
	var maps := LDtkMap.maps(path)
	ok(maps.size() == 3, "three maps come out (got %d)" % maps.size())
	ok(maps.has("brindle_ford") and maps.has("mill_room") and maps.has("barn"),
		"map ids are the level identifiers in snake_case: %s" % str(maps.keys()))
	_outdoor(maps.get("brindle_ford", {}))
	_kinds(path)
	_room(maps.get("mill_room", {}))
	_barn(maps.get("barn", {}))
	_grid()
	_baked(path)
	_broken()   # the two ERROR lines this prints are expected: a broken file and a missing one
	_external_escape()   # two expected ERRORs: levels that point outside their project
	_done()


func _outdoor(d: Dictionary) -> void:
	ok(d.get("w") == 4 and d.get("h") == 3, "the map is 4 × 3 tiles (got %s × %s)" % [d.get("w"), d.get("h")])
	ok(d.get("name") == "Brindle Ford", "the name comes from the level field")
	ok(d.get("base") == "r_grass", "the base kind comes from the level field")
	var g: Array = d.get("ground", [])
	ok(g.size() == 12, "one ground kind per tile (got %d)" % g.size())
	ok(g[0] == "path" and g[3] == "water" and g[8] == "water" and g[10] == "path",
		"IntGrid values take their names from the layer definition (Path → path, Water → water)")
	ok(g[1] == "r_grass", "value 0 is the base kind")
	ok(d.get("road_lines", []).size() == 1 and int(d.road_lines[0]) == 1, "the level's map field is merged in last")

	var props: Array = d.get("props", [])
	ok(props.size() == 2, "two props (got %d)" % props.size())
	var elm: Dictionary = props[0]
	ok(elm.get("pack") == "realm/emberdale:tree_elm" and elm.get("k") == "pack", "an entity with a pack is a pack prop")
	ok(elm.get("x") == 1 and elm.get("y") == 0 and elm.get("w") == 2 and elm.get("h") == 2, "a 32 × 32 entity is 2 × 2 tiles")
	ok(elm.get("id") == "elm" and elm.get("label") == "Elm" and elm.get("solid") == true, "its own fields are kept")
	var sq: Dictionary = props[1]
	ok(sq.get("x") == 3 and sq.get("y") == 1 and sq.get("w") == 1 and sq.get("h") == 1, "a 16 × 16 entity is one tile")

	var buildings: Array = d.get("buildings", [])
	ok(buildings.size() == 1, "one building")
	if buildings.size() == 1:
		var b: Dictionary = buildings[0]
		ok(b.get("id") == "cottage" and b.get("to") == "cottage_room" and b.get("door") == 1,
			"the building keeps id, door and to")
		ok(b.get("w") == 2 and b.get("h") == 1, "the building is 2 × 1 tiles")

	var links: Array = d.get("links", [])
	ok(links.size() == 2, "two link entities (got %d)" % links.size())
	if links.size() == 2:
		var l: Dictionary = links[0]
		ok(l.get("x") == 3 and l.get("y") == 2 and l.get("to") == "highstead", "the link keeps where it goes")
		ok(l.get("at") == Vector2i(10, 20), "a point field is a Vector2i")
		var bare: Dictionary = links[1]
		ok(bare.get("at") == Vector2i(2, 2), "a link without an at field defaults to its own cell")

	var spots: Dictionary = d.get("spots", {})
	ok(spots.has("sigil_pond") and spots.has("hesper"), "spots and people both land in spots")
	if spots.has("sigil_pond"):
		ok(spots.sigil_pond.get("x") == 2 and spots.sigil_pond.get("y") == 1, "a spot keeps its cell")
		ok(spots.sigil_pond.get("label") == "Pond sigil", "a spot keeps its label")

	var m = MapData.new("brindle_ford", d)
	ok(m.w == 4 and m.h == 3, "MapData takes the size")
	ok(m.solid[0 * 4 + 1] == 1 and m.solid[0 * 4 + 2] == 1 and m.solid[1 * 4 + 1] == 1,
		"the solid tree blocks its four tiles")
	ok(m.solid[1 * 4 + 3] == 1, "the solid square blocks its tile")
	ok(m.solid[2 * 4 + 0] == 1 and m.solid[2 * 4 + 1] == 0, "the building blocks, but its door does not")
	ok(m.links.has(Vector2i(1, 2)) and m.links[Vector2i(1, 2)].to == "cottage_room", "the building's door links to its room")
	ok(m.links.has(Vector2i(3, 2)) and m.links[Vector2i(3, 2)].to == "highstead", "the link entity is a link")
	ok(m.links.has(Vector2i(2, 2)) and m.links[Vector2i(2, 2)].to == "south", "a link without an at field still links")
	ok(m.things.has("elm") and m.things.elm.w == 2 and m.things.elm.label == "Elm", "a prop with an id is a thing")
	ok(m.things.has("sigil_pond") and m.things.has("hesper"), "spots and people are things")
	ok(m.road_lines.has(1), "road lines reach MapData")


func _kinds(path: String) -> void:
	var maps := LDtkMap.maps(path, {1: "r_path", 2: "r_water"})
	var g: Array = maps.brindle_ford.ground
	ok(g[0] == "r_path" and g[3] == "r_water", "a kind table overrides the definition's names")
	var d := LDtkMap.map_dict(LDtkMap.read_project(path).levels[0], {}, {0: "r_stubble"})
	ok(d.ground[1] == "r_stubble", "the kind table can name the empty value too")


func _room(d: Dictionary) -> void:
	ok(d.get("w") == 5 and d.get("h") == 4, "a level with no IntGrid still has a size (got %s × %s)" % [d.get("w"), d.get("h")])
	ok(d.get("base") == "wood", "the room's base kind is its floor")
	var m = MapData.new("mill_room", d)
	ok(m.outdoor == false, "a room level is a room")
	ok(m.ground[0] == "wood", "the room's floor comes from its room field, not the default grass")
	ok(m.exit_x == 2, "the room's exit comes from its room field")
	ok(m.wall == Color("#f3e3c3"), "the room's wall colour comes from its room field")
	ok(m.solid[0] == 1 and m.solid[1 * 5 + 0] == 1, "rows 0 and 1 are the back wall")
	ok(m.solid[3 * 5 + 0] == 1 and m.solid[3 * 5 + 2] == 0, "the front wall is solid except at the exit")
	ok(m.solid[2 * 5 + 0] == 1 and m.solid[2 * 5 + 4] == 1, "the side walls are solid")


func _barn(d: Dictionary) -> void:
	ok(d.get("w") == 3 and d.get("h") == 2, "the external level file is read (got %s × %s)" % [d.get("w"), d.get("h")])
	ok(d.get("base") == "wood", "the external level's own base is read")


func _grid() -> void:
	var room := {"identifier": "Grid32Room", "pxWid": 160, "pxHei": 128,
		"fieldInstances": [], "layerInstances": []}
	var d := LDtkMap.map_dict(room, {"defaultGridSize": 32})
	ok(d.get("w") == 5 and d.get("h") == 4, "a 32 px project's room is 5 × 4 (got %s × %s)" % [d.get("w"), d.get("h")])
	var e := LDtkMap.map_dict({"identifier": "Entity32", "pxWid": 32, "pxHei": 32,
		"fieldInstances": [], "layerInstances": [{"__identifier": "Entities", "__type": "Entities",
			"__gridSize": 32, "__cWid": 1, "__cHei": 1, "entityInstances": [
				_entity("prop", [0, 0], 32, 32, [_field("pack", "x")])]}]})
	ok(e.get("props", [])[0].get("w") == 1, "an entity on a 32 px grid is one tile")


func _baked(path: String) -> void:
	ok(LDtkMap.is_project(path), "the .ldtk project is a project")
	ok(not LDtkMap.is_project(DIR.path_join("levels").path_join("barn.ldtk")),
		"an external level file is not a project, so the bake skips it")
	var out := LDtkMap.bake(path)
	ok(out.ends_with(".map.json") and FileAccess.file_exists(out), "bake writes <level>.map.json beside the source")
	var baked := LDtkMap.maps(out)
	ok(baked.size() == 3 and baked.has("brindle_ford"), "the baked file reads back the same maps")
	if baked.has("brindle_ford"):
		var d: Dictionary = baked.brindle_ford
		ok(int(d.w) == 4 and int(d.h) == 3, "the baked map keeps its size")
		ok(d.ground[0] == "path" and d.ground[3] == "water" and d.ground[1] == "r_grass", "the baked map keeps its ground")
		ok(d.props.size() == 2 and int(d.props[0].w) == 2 and d.props[0].pack == "realm/emberdale:tree_elm",
			"the baked map keeps its props")
		ok(d.buildings.size() == 1 and int(d.buildings[0].door) == 1, "the baked map keeps its buildings")
		ok(d.links.size() == 2 and d.links[0].at == Vector2i(10, 20), "a point survives baking")
		ok(d.links[1].at == Vector2i(2, 2), "a defaulted link point survives baking")
		ok(d.spots.has("sigil_pond") and d.spots.sigil_pond.label == "Pond sigil", "the baked map keeps its spots")
		ok(d.get("road_lines", []).size() == 1, "the baked map keeps the level's map field")

	ok(LDtkMap.maps(DIR.path_join("nothing.json")).is_empty(), "a missing baked map gives no maps, not a crash")


func _external_escape() -> void:
	var path := DIR.path_join("escape.ldtk")
	_write(path, {"levels": [
		{"identifier": "Escape", "externalRelPath": "../../outside.json"},
		{"identifier": "Absolute", "externalRelPath": "/tmp/outside.json"},
	]})
	var project := LDtkMap.read_project(path)
	ok(project.levels.is_empty(), "an external level outside the project is not read")


func _broken() -> void:
	var path := DIR.path_join("broken.ldtk")
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string("{ not json")
	f.close()
	ok(LDtkMap.read_project(path).is_empty(), "a broken file gives no project, not a crash")
	ok(LDtkMap.read_project(DIR.path_join("missing.ldtk")).is_empty(), "a missing file gives no project")


func _write(path: String, data: Dictionary) -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(JSON.stringify(data))
	f.close()


func _field(id: String, value) -> Dictionary:
	return {"__identifier": id, "__type": "", "__value": value}


func _entity(id: String, grid: Array, width: int, height: int, fields: Array, iid := "") -> Dictionary:
	return {"__identifier": id, "__grid": grid, "width": width, "height": height,
		"iid": iid if iid else id, "fieldInstances": fields}


func _ground(csv: Array, cw: int, ch: int, def_uid := 1) -> Dictionary:
	return {"__identifier": "ground", "__type": "IntGrid", "__gridSize": 16, "__cWid": cw, "__cHei": ch,
		"layerDefUid": def_uid, "intGridCsv": csv}


func _entities(list: Array) -> Dictionary:
	return {"__identifier": "Entities", "__type": "Entities", "__gridSize": 16, "__cWid": 4, "__cHei": 3,
		"layerDefUid": 2, "entityInstances": list}


func _project() -> Dictionary:
	var defs := {"layers": [
		{"identifier": "ground", "uid": 1, "gridSize": 16, "__type": "IntGrid", "intGridValues": [
			{"value": 1, "identifier": "Path"}, {"value": 2, "identifier": "Water"}]},
		{"identifier": "Entities", "uid": 2, "gridSize": 16, "__type": "Entities", "intGridValues": []},
	]}
	var brindle := {
		"identifier": "BrindleFord", "pxWid": 64, "pxHei": 48,
		"fieldInstances": [_field("name", "Brindle Ford"), _field("base", "r_grass"),
			_field("map", {"road_lines": [1]})],
		"layerInstances": [
			_ground([1, 0, 0, 2, 0, 0, 0, 0, 2, 0, 1, 0], 4, 3),
			_entities([
				_entity("Tree", [1, 0], 32, 32, [_field("pack", "realm/emberdale:tree_elm"),
					_field("id", "elm"), _field("label", "Elm"), _field("solid", true)]),
				_entity("prop", [3, 1], 16, 16, [_field("pack", "realm/emberdale:t_square"), _field("solid", true)]),
				_entity("building", [0, 2], 32, 16, [_field("id", "cottage"),
					_field("pack", "realm/emberdale:cottage_hesper"), _field("door", 1),
					_field("to", "cottage_room"), _field("sign", "Hesper's cottage")]),
				_entity("link", [3, 2], 16, 16, [_field("to", "highstead"),
					_field("at", {"cx": 10, "cy": 20}), _field("dir", "up")]),
				_entity("link", [2, 2], 16, 16, [_field("to", "south")]),
				_entity("spot", [2, 1], 16, 16, [_field("id", "sigil_pond"), _field("label", "Pond sigil")]),
				_entity("person", [1, 2], 16, 16, [_field("id", "hesper"), _field("label", "Hesper")]),
			]),
		],
	}
	var mill := {
		"identifier": "MillRoom", "pxWid": 80, "pxHei": 64,
		"fieldInstances": [_field("room", {"floor": "wood", "wall": "#f3e3c3", "exit": 2})],
		"layerInstances": [],
	}
	var barn_file := DIR.path_join("levels").path_join("barn.ldtk")
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(DIR.path_join("levels")))
	_write(barn_file, {
		"identifier": "Barn", "pxWid": 48, "pxHei": 32,
		"fieldInstances": [_field("base", "wood")],
		"layerInstances": [_ground([0, 0, 0, 0, 0, 0], 3, 2)],
	})
	var barn := {"identifier": "Barn", "pxWid": 48, "pxHei": 32, "externalRelPath": "levels/barn.ldtk",
		"fieldInstances": []}
	return {"defs": defs, "levels": [brindle, mill, barn]}


func _done() -> void:
	if fails.is_empty():
		print("test_ldtk_map: all %d checks passed" % checks)
	else:
		print("test_ldtk_map: %d of %d checks failed" % [fails.size(), checks])
		for f in fails:
			print("  FAIL ", f)
	quit(1 if fails.size() else 0)
