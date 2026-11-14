# The Dialogic bridge, without a window:
#   godot --headless --path godot/story-engine res://tests/test_dialogic.tscn
# Dialogic alpha 20 aborts on shutdown in headless mode after drawing text, so rely on the
# DIALOGIC-TEST line, not the exit code (the Realm game run has the same known issue).
extends Node

class FakeTown:
	var people_def := {"hesper": {"name": "Hesper", "look": {}}, "pell": {"name": "Pell", "look": {}},
		"orrin": {"name": "Orrin", "look": {}}}
	var world
	var ui
	var cur = null
	var auto := ""
	var cutscene = null
	func _speaker(who: String) -> Array:
		if who == "you":
			return ["Sam", {}]
		if people_def.has(who):
			return [people_def[who].name, people_def[who].look]
		return ["", {}]
	func fill(text: String) -> String:
		return text.replace("{name}", "Sam")

class FakeWorld:
	var me := {"tile": Vector2i.ZERO}
	func face(_id, _tile) -> void: pass
	func hop(_id) -> void: pass

var checks := 0
var fails := []

func ok(cond: bool, what: String) -> void:
	checks += 1
	if not cond:
		fails.append(what)

func _ready() -> void:
	var t := FakeTown.new()
	t.world = FakeWorld.new()
	t.ui = {"open": 0}
	var b = load("res://engine/dialogic_bridge.gd").new()
	b.T = t
	b.enabled = true
	add_child(b)
	await get_tree().process_frame
	ok(b.Dlg != null, "Dialogic autoload is present")

	var seen := []
	b.Dlg.Text.text_started.connect(func(info):
		var who: String = "" if info.get("character") == null else info.character.display_name
		seen.append([who, info.get("text", "")]))
	b.Dlg.Text.animation_textbox_show.connect(func(): b.Dlg.Animations.stop_animation())

	var timer := Timer.new()
	timer.wait_time = 0.02
	timer.timeout.connect(func():
		if t.cur != null:
			t.cur.solve.call("right")
		else:
			b.advance())
	add_child(timer)
	timer.start()

	await b.say("hesper", ["One, {name}.", "Two."])
	ok(seen == [["Hesper", "One, Sam."], ["Hesper", "Two."]], "say: lines, speaker and {name}: %s" % str(seen))
	ok(t.ui.open == 0 and t.cur == null, "say: ui.open and cur are restored")

	seen.clear()
	var pick: int = await b.choose("orrin", "Pick one.", ["A", "B", "C"], 1)
	ok(pick == 1, "choose: best option returned (%d)" % pick)
	ok(t.ui.open == 0 and t.cur == null, "choose: ui.open and cur are restored")

	seen.clear()
	await b.play_timeline("res://games/realm/timelines/example.dtl")
	ok(seen.size() == 3, "timeline: three lines (%d)" % seen.size())
	ok(seen.size() > 0 and seen[0] == ["Hesper", "Fair shares and true numbers, Sam."], "timeline: Hesper and {name}")
	ok(seen.size() > 1 and seen[1][0] == "Pell", "timeline: Pell by display name")
	ok(seen.size() > 2 and seen[2][0] == "" and seen[2][1] == "The gold lines flicker along the cables.", "timeline: narrator line")
	ok(t.ui.open == 0 and t.cur == null, "timeline: ui.open and cur are restored")

	timer.stop()
	if fails.is_empty():
		print("DIALOGIC-TEST PASS %d" % checks)
	else:
		print("DIALOGIC-TEST FAIL %d of %d: %s" % [fails.size(), checks, "; ".join(fails)])
	get_tree().quit()
