# Bake LDtk levels into <level>.map.json, the form the game and an export can read.
#   scripts/ldtk_bake.sh                            # every .ldtk under res://games
#   scripts/ldtk_bake.sh games/realm/levels         # one folder
#   scripts/ldtk_bake.sh games/realm/levels/x.ldtk  # one file
# Bakes beside each source; the .map.json is a plain asset, so check it in with the .ldtk.
extends SceneTree

const LDtkMap = preload("res://engine/world/ldtk_map.gd")


func _init() -> void:
	var roots := OS.get_cmdline_user_args()
	if roots.is_empty():
		roots = ["res://games"]
	var files := []
	for root in roots:
		_collect(_res(root), files)
	var failed := 0
	for path in files:
		var out := LDtkMap.bake(path)
		if out == "":
			failed += 1
			print("FAIL  ", path)
		else:
			print("baked ", path, " -> ", out)
	print("ldtk_bake: %d baked, %d of %d failed" % [files.size() - failed, failed, files.size()])
	quit(1 if failed else 0)


func _res(path: String) -> String:
	if path.begins_with("res://") or path.begins_with("/"):
		return path
	return "res://" + path.trim_prefix("./")


func _collect(path: String, out: Array) -> void:
	if path.ends_with(".ldtk"):
		if LDtkMap.is_project(path):
			out.append(path)
		return
	var dir := DirAccess.open(path)
	if dir == null:
		push_error("ldtk_bake: no folder at %s" % path)
		return
	dir.list_dir_begin()
	var name := dir.get_next()
	while name != "":
		if name.begins_with("."):
			name = dir.get_next()
			continue
		var full := path.path_join(name)
		if dir.current_is_dir():
			_collect(full, out)
		elif name.ends_with(".ldtk") and LDtkMap.is_project(full):
			out.append(full)
		name = dir.get_next()
	dir.list_dir_end()
