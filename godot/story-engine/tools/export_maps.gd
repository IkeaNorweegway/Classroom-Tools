# Export one Realm Chapter 1 map to JSON for the Blender world builder.
#   godot --headless --path godot/story-engine -s res://tools/export_maps.gd -- map=brindle [state=a,b] out=/abs/dir
# Writes out/<map>.json from the game's own maps_for(S) (games/realm/game.gd -> games/realm/maps.gd), so the
# Blender side stages exactly what the game shows. The map dict is emitted nearly verbatim; the only change is
# that every "realm/emberdale:t_grass" pack string is split into "pack" + "model".
#
# Maps: brindle, highstead, cottage, mill, barn, abel_house.
# State flags (anything maps.gd reads): sigil, sigil_pond, sigil_wheel, sigil_gate, sigil_cellar, lambs_in,
#   bridge_fell, rune_broken, met_orrin.
extends SceneTree

const Maps = preload("res://games/realm/maps.gd")

const FLAGS := ["sigil", "sigil_pond", "sigil_wheel", "sigil_gate", "sigil_cellar",
	"lambs_in", "bridge_fell", "rune_broken", "met_orrin"]


func _initialize() -> void:
	var args := {}
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1)
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"

	var map := str(args.get("map", ""))
	if map == "":
		_die("usage: -- map=brindle [state=a,b] out=/abs/dir")

	var flags := {}
	if args.has("state"):
		for tok in str(args["state"]).split(",", false):
			tok = tok.strip_edges()
			if tok == "":
				continue
			if tok not in FLAGS:
				_die("unknown flag %r; valid: %s" % [tok, ", ".join(FLAGS)])
			flags[tok] = true

	var built: Dictionary = Maps.build(flags)
	if not built.has(map):
		_die("no map %r; maps: %s" % [map, ", ".join(built.keys())])

	var d: Dictionary = built[map]
	for key in ["draws", "buildings", "props"]:
		if d.has(key):
			for entry in d[key]:
				_split_pack(entry)

	var fname := map
	if not flags.is_empty():
		var keys := flags.keys()
		keys.sort()
		fname += "__" + "_".join(keys)
	var out := str(args.get("out", "/tmp/m2b"))
	if DirAccess.make_dir_recursive_absolute(out) != OK:
		_die("cannot make output dir " + out)
	var path := out.path_join(fname + ".json")
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f == null:
		_die("cannot write " + path)
	f.store_string(JSON.stringify(d, "\t"))
	f.close()

	print("wrote %s (%d draws, %d buildings, %d props)" %
		[path, (d.get("draws", []) as Array).size(), (d.get("buildings", []) as Array).size(), (d.get("props", []) as Array).size()])
	quit(0)


## Split "realm/emberdale:t_grass" into pack="realm/emberdale", model="t_grass", in place.
func _split_pack(entry: Dictionary) -> void:
	if entry.has("pack"):
		var parts := str(entry["pack"]).rsplit(":", true, 1)
		if parts.size() == 2:
			entry["pack"] = parts[0]
			entry["model"] = parts[1]


func _die(msg: String) -> void:
	printerr("export_maps: " + msg)
	quit(1)
