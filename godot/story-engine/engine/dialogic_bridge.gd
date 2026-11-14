# Dialogic bridge: Realm dialogue and cut-scene captions shown by Dialogic 2, and `.dtl` timelines played
# inside the Realm pipeline. The story API stays the same (`T.say`, cut-scene `say` shots); Realm content
# keeps its wording in GDScript. Town owns one of these (Town.dialogic) and turns it on for `realm-*` games.
#
#   await T.dialogic.say(who, text_or_lines, auto_secs)   who: a person id, "you" or "" (narrator)
#   await T.dialogic.play_timeline(path_or_timeline)       a Dialogic `.dtl`, processed and filled for Realm
#
# Test player: T.cur is set to { kind: "say" | "choose" } and advance() drives Dialogic, so `auto=…` still plays the game.
# A cut scene that is skipped calls stop(), so a skipped Dialogic line cannot hold the scene open.
# Headless runs default to the old textbox (Dialogic alpha 20 crashes on headless shutdown); `dialogic=1` forces it on.
extends Node

var T                                   # Town
var Dlg                                 # the Dialogic autoload
var enabled := false
var active := false
var _characters := {}                   # who -> DialogicCharacter


func _ready() -> void:
	Dlg = get_node_or_null("/root/Dialogic")
	enabled = enabled and Dlg != null


func say(who: String, text, auto_secs := 0.0) -> void:
	var lines: Array = text if text is Array else [text]
	var c := _character_for(who)
	var tl := DialogicTimeline.new()
	var events := []
	for line in lines:
		var e := DialogicTextEvent.new()
		e.text = T.fill(str(line))
		e.character = c
		events.append(e)
	tl.events = events
	tl.events_processed = true
	await _play(tl, who, auto_secs)


## A question with options. Returns the chosen option's index, like T.choose.
## The test player's pick follows T.choose's rule (best for right/second, last for wrong when best is 0).
func choose(who: String, text: String, options: Array, best := 0) -> int:
	var c := _character_for(who)
	var q := DialogicTextEvent.new()
	q.text = T.fill(text)
	q.character = c
	var events: Array = [q]
	for option in options:
		var e := DialogicChoiceEvent.new()
		e.text = T.fill(str(option))
		events.append(e)
		events.append(DialogicEndBranchEvent.new())
	var tl := DialogicTimeline.new()
	tl.events = events
	tl.events_processed = true
	var picked := [-1]
	var ended := [false]
	active = true
	if T.people_def.has(who):
		T.world.face(who, T.world.me.tile)
	T.ui.open += 1
	var pick_for := func(how): return options.size() - 1 if how == "wrong" and best == 0 else (0 if how == "wrong" else best)
	var on_pick := func(info):
		if picked[0] < 0:
			picked[0] = int(info.get("button_index", 1)) - 1
			Dlg.end_timeline(true)
	var on_end := func(): ended[0] = true
	Dlg.Choices.choice_selected.connect(on_pick)
	Dlg.timeline_ended.connect(on_end, CONNECT_ONE_SHOT)
	T.cur = {"kind": "choose", "solve": func(how):
		if Dlg.current_state == DialogicGameHandler.States.AWAITING_CHOICE:
			Dlg.Choices.select_choice(pick_for.call(how) + 1)
		else:
			advance()
	}
	Dlg.start(tl)
	while not ended[0]:
		await get_tree().process_frame
		if not active or (T.cutscene and T.cutscene.skipping):
			stop()
	if Dlg.Choices.choice_selected.is_connected(on_pick):
		Dlg.Choices.choice_selected.disconnect(on_pick)
	T.cur = null
	T.ui.open -= 1
	active = false
	return picked[0] if picked[0] >= 0 else 0


## Plays a Dialogic timeline. Text events get T.fill() and Realm speakers; choice text is filled too.
func play_timeline(timeline: Variant, auto_secs := 0.0) -> void:
	var tl = timeline
	if tl is String or tl is StringName:
		tl = load(str(tl))
	if tl == null or not tl is DialogicTimeline:
		push_warning("[Realm] Dialogic timeline not found: %s" % str(timeline))
		return
	tl.process()
	for ev in tl.events:
		if ev is DialogicTextEvent:
			ev.text = T.fill(ev.text)
			if ev.character == null and not ev.character_identifier.is_empty():
				ev.character = _character_named(ev.character_identifier)
		elif ev is DialogicChoiceEvent:
			ev.text = T.fill(ev.text)
	await _play(tl, "", auto_secs)


## The test player's next move, and the cut-scene skip path. Safe when nothing is playing.
func advance() -> void:
	if not active or Dlg.current_timeline == null:
		return
	if Dlg.Animations.is_animating():
		Dlg.Animations.stop_animation()
	if Dlg.current_state == DialogicGameHandler.States.AWAITING_CHOICE:
		Dlg.Choices.select_choice(1)
	else:
		Dlg.Inputs.handle_input()


func stop() -> void:
	if active and Dlg.current_timeline != null:
		Dlg.end_timeline(true)


func _play(tl: DialogicTimeline, who: String, auto_secs: float) -> void:
	if active:
		stop()
	active = true
	if T.people_def.has(who):
		T.world.face(who, T.world.me.tile)
		T.world.hop(who)
	T.ui.open += 1
	T.cur = {"kind": "say", "solve": func(_h): advance()}
	var ended := [false]
	var stopping := [false]
	var on_end := func(): ended[0] = true
	Dlg.timeline_ended.connect(on_end, CONNECT_ONE_SHOT)
	Dlg.start(tl)
	var waited := 0.0
	while not ended[0]:
		await get_tree().process_frame
		if not active:
			break
		var want_stop := false
		if auto_secs > 0.0 and T.auto == "":
			waited += get_process_delta_time()
			want_stop = waited >= auto_secs
		elif T.cutscene and T.cutscene.skipping:
			want_stop = true
		if want_stop and not stopping[0]:
			stopping[0] = true
			stop()
	T.cur = null
	T.ui.open -= 1
	active = false


func _character_for(who: String) -> DialogicCharacter:
	if who == "":
		return null
	if _characters.has(who):
		return _characters[who]
	var sp: Array = T._speaker(who)
	if str(sp[0]).is_empty():
		return null
	var c := _make_character(str(sp[0]), sp[1])
	_characters[who] = c
	return c


## A `.dtl` speaker is either a person id ("hesper"), a display name ("Hesper"), or a new name.
func _character_named(name: String) -> DialogicCharacter:
	var key := name.strip_edges()
	if T.people_def.has(key):
		return _character_for(key)
	var want := key.to_lower()
	for who in T.people_def:
		if str(T.people_def[who].name).to_lower() == want:
			return _character_for(who)
	if want == "you":
		return _character_for("you")
	if _characters.has(key):
		return _characters[key]
	var c := _make_character(key, {})
	_characters[key] = c
	return c


func _make_character(name: String, look: Dictionary) -> DialogicCharacter:
	var c := DialogicCharacter.new()
	c.display_name = name
	c.set_identifier("realm_" + name.to_snake_case())
	c.custom_info["look"] = look
	c.custom_info["realm"] = true
	return c
