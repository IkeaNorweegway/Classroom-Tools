extends SceneTree

func _initialize() -> void:
	change_scene_to_file("res://main.tscn")
	for i in 5:
		await process_frame
	var T = root.get_node("Town")
	var waited := 0
	while waited < 3000:
		if T.cutscene and T.cutscene._still_rect != null:
			break
		await process_frame
		waited += 1
	if T.cutscene == null or T.cutscene._still_rect == null:
		print("NO STILL")
		quit(1)
		return
	await create_timer(2.0).timeout
	var out := "/home/ejanbremness/.cache/pip-tmp/kilo/stilltest/prologue_scene.png"
	var img: Image = root.get_texture().get_image()
	img.save_png(out)
	print("saved ", out, " ", img.get_width(), "x", img.get_height())
	quit(0)
