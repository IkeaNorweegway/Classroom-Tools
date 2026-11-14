extends SceneTree
func _initialize() -> void:
	var p := VideoStreamPlayer.new()
	var props := []
	for x in p.get_property_list():
		if x.usage & PROPERTY_USAGE_EDITOR:
			props.append(x.name)
	print("PROPS ", props)
	print("METHODS ", p.get_method_list().map(func(x): return x.name).filter(func(n): return n.begins_with("play") or n.begins_with("stop") or n.begins_with("is_") or n.begins_with("get_stream")))
	print("SIGNALS ", p.get_signal_list().map(func(x): return x.name))
	p.free()
	quit()
