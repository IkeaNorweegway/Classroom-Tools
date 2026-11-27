# The Garden Crew's Safety sweep (v1: the kit's spotRush "Safety sweep"), as a live floor: things pop up at stations around
# the Community Garden, each with a patience ring. Walk to one and its card shows the thing: press Hazard: deal with it, or
# Safe: leave it. A hazard dealt with is +1; a safe thing tapped costs 2; a hazard left until its ring runs out is missed.
# Twists by p: 1 before the first volunteer day, 2 the Grade 6 visit, 3 an extra sweep (a help request).
extends "res://games/payday/jobs/job.gd"

const MAX_OPEN := 3

## v1's 8 hazards and 8 safe things, with the icons and lines (v1's spotRush cards).
const CARDS := [
	{"t": "Rake lying teeth-up", "bad": true, "why": "Someone could step on it.", "icon": "🧹"},
	{"t": "Hose stretched across the path", "bad": true, "why": "A tripping hazard.", "icon": "🪢"},
	{"t": "Broken ladder", "bad": true, "why": "It could collapse.", "icon": "🪜"},
	{"t": "Water spilled by the outlet", "bad": true, "why": "Water and electricity don’t mix.", "icon": "🔌"},
	{"t": "Wasp nest by the shed door", "bad": true, "why": "People could get stung.", "icon": "🐝"},
	{"t": "Broken glass on the ground", "bad": true, "why": "It could cut someone.", "icon": "🍾"},
	{"t": "Frayed extension cord", "bad": true, "why": "It could shock someone.", "icon": "⚡"},
	{"t": "Open fertilizer bag by the kids’ bed", "bad": true, "why": "Kids could touch it.", "icon": "🧪"},
	{"t": "Gloves in the bin", "bad": false, "fine": "Gloves keep hands safe.", "icon": "🧤"},
	{"t": "Tools on the wall hooks", "bad": false, "fine": "Put away is safe.", "icon": "🔧"},
	{"t": "First-aid kit on the shelf", "bad": false, "fine": "Exactly where it should be.", "icon": "🩹"},
	{"t": "Water jug in the shade", "bad": false, "fine": "Staying cool is good.", "icon": "💧"},
	{"t": "Hose coiled up", "bad": false, "fine": "Coiled and out of the way.", "icon": "🌀"},
	{"t": "Sign-in sheet at the gate", "bad": false, "fine": "Good for knowing who is here.", "icon": "📋"},
	{"t": "Fire extinguisher by the door", "bad": false, "fine": "Right where you need it.", "icon": "🧯"},
	{"t": "Seed packets in a box", "bad": false, "fine": "Nothing dangerous there.", "icon": "🌱"}]


func _init() -> void:
	id = "sweep"
	name = "Safety sweep"
	place = "Community Garden · before the volunteers come"
	pay = "wage"
	hour = 9
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	controls = ["Things pop up around the garden: walk to one (Space or a tap).",
		"Press Hazard: deal with it, or Safe: leave it.",
		"A hazard left waiting is missed. Tapping a safe thing costs 2."]
	tips = {"hazard": "A hazard is something that could hurt someone. Deal with it.",
		"safe": "Leave the safe things alone: tapping one costs two points.",
		"late": "Go to the hazard with the smallest ring first: it has waited longest."}
	react = {"great": "You have sharp eyes! I walked past that rake all week.",
		"ok": "Thanks. Fewer things to trip on.",
		"poor": "Hazards hide in plain sight. You’ll get faster."}
	_floor()


func twists() -> Array:
	return [
		{"name": "Before the first volunteer day", "line": "Volunteers arrive soon. Deal with every hazard; leave the safe things alone.", "len": 90.0},
		{"name": "The Grade 6 visit", "line": "Kids are coming today. The garden is busier.", "len": 90.0, "rate": 1.15},
		{"name": "An extra sweep", "line": "Another sweep before the weekend.", "len": 90.0, "rate": 1.1}]


func _floor() -> void:
	start = Vector2i(6, 6)
	boss_at = Vector2i(9, 6)
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "grass", "wall": "#dfe8d0", "exit": 6, "windows": [2, 6]},
		"props": [
			{"k": "shed", "x": 1, "y": 1, "w": 2, "h": 2, "id": "shed", "label": "Shed door", "solid": true},
			{"k": "shelf", "x": 10, "y": 1, "w": 2, "id": "tools", "label": "Tool wall", "color": "#8a6a4a", "solid": true},
			{"k": "jbox", "x": 3, "y": 1, "id": "outlet", "label": "Outdoor outlet", "solid": true},
			{"k": "garden_bed", "x": 2, "y": 4, "w": 2, "id": "bed1", "label": "Bed 1", "solid": true},
			{"k": "garden_bed", "x": 6, "y": 4, "w": 2, "id": "bed2", "label": "Bed 2", "solid": true},
			{"k": "garden_bed", "x": 10, "y": 4, "w": 2, "id": "kids", "label": "Kids' bed", "solid": true},
			{"k": "mat", "x": 5, "y": 7, "w": 3, "id": "path", "label": "The path"},
			{"k": "gate", "x": 6, "y": 7, "w": 2},
			{"k": "table", "x": 8, "y": 7, "id": "signin", "label": "Sign-in table", "solid": true},
			{"k": "bench", "x": 11, "y": 7, "id": "bench", "label": "Shade bench", "solid": true},
			{"k": "plant", "x": 12, "y": 5, "solid": true},
			{"k": "tag", "x": 1, "y": 1, "w": 2, "title": "SHED"},
			{"k": "tag", "x": 8, "y": 7, "w": 2, "title": "SIGN-IN"}]}
	stations = {"shed": {"stand": Vector2i(1, 3), "tile": Vector2i(1, 2)},
		"tools": {"stand": Vector2i(10, 2), "tile": Vector2i(10, 1)},
		"outlet": {"stand": Vector2i(3, 2), "tile": Vector2i(3, 1)},
		"bed1": {"stand": Vector2i(2, 5), "tile": Vector2i(2, 4)},
		"bed2": {"stand": Vector2i(6, 5), "tile": Vector2i(6, 4)},
		"kids": {"stand": Vector2i(10, 5), "tile": Vector2i(10, 4)},
		"path": {"stand": Vector2i(5, 6), "tile": Vector2i(5, 7)},
		"signin": {"stand": Vector2i(8, 6), "tile": Vector2i(8, 7)},
		"bench": {"stand": Vector2i(11, 6), "tile": Vector2i(11, 7)}}


func setup(st: Dictionary) -> void:
	st.tasks = {}            # station id → { text, bad, why, fine, icon, left }
	st.next = 1.0


func _patience(st: Dictionary) -> float:
	return 14.0 if st.real else 18.0


func tick(st: Dictionary, dt: float) -> void:
	for sid in st.tasks.keys():
		var k: Dictionary = st.tasks[sid]
		k.left = float(k.left) - dt
		if float(k.left) <= 0.0:
			st.tasks.erase(sid)
			if bool(k.bad):
				lose(st, stations[sid].tile, "late", "Missed: " + str(k.text) + ". " + str(k.why))
				st.pops[-1].text = "missed"
	st.next = float(st.next) - dt * busy(st) * float(tw(st, "rate", 1.0))
	if st.next <= 0.0:
		st.next = (4.0 if not st.real else 3.5) * (0.75 + 0.5 * rnd(st))
		var free: Array = stations.keys().filter(func(s): return not st.tasks.has(s) and s != st.at)
		if free.size() and st.tasks.size() < MAX_OPEN:
			var sid: String = pick(st, free)
			var cd: Dictionary = pick(st, CARDS)
			st.tasks[sid] = {"text": str(cd.t), "bad": bool(cd.bad), "why": str(cd.get("why", "")),
				"fine": str(cd.get("fine", "")), "icon": str(cd.get("icon", "")), "left": _patience(st)}
			if bool(cd.bad):
				st.demand = int(st.demand) + 1
			st.ver = int(st.ver) + 1


func card(st: Dictionary) -> Dictionary:
	var sid := str(st.at)
	if sid == "" or not stations.has(sid):
		return {}
	var lab: String = room_label(sid)
	if not st.tasks.has(sid):
		return {"title": lab, "lines": ["Nothing here right now.", "Watch for the next ring."], "opts": []}
	var k: Dictionary = st.tasks[sid]
	return {"title": lab + " · a thing", "lines": [str(k.icon) + " " + str(k.text), "Hazard or safe?"], "cols": 2,
		"opts": [{"t": "Hazard: deal with it", "a": "hazard"}, {"t": "Safe: leave it", "a": "safe"}]}


func room_label(sid: String) -> String:
	for p in room_map.props:
		if str(p.get("id", "")) == sid:
			return str(p.label)
	return sid


func act(st: Dictionary, a: String) -> void:
	var sid := str(st.at)
	if not st.tasks.has(sid):
		return
	var k: Dictionary = st.tasks[sid]
	st.tasks.erase(sid)
	var at: Vector2i = stations[sid].tile
	if a == "hazard":
		if bool(k.bad):
			win(st, at, "+1 hazard", str(k.why))
		else:
			oops(st, at, "safe", "That one is fine. " + str(k.fine), 2)
	elif a == "safe":
		if bool(k.bad):
			oops(st, at, "hazard", "That one is a hazard. " + str(k.why))
		else:
			pop(st, at, str(k.fine), true)
			st.msg = str(k.fine)


func best(st: Dictionary) -> Dictionary:
	var bs := ""
	var low := 1e9
	for sid in st.tasks:   # the hazard that has waited longest
		if not bool(st.tasks[sid].bad):
			continue
		var score := float(st.tasks[sid].left) + float(dist(st.me, stations[sid].stand)) * WALK
		if score < low:
			low = score
			bs = sid
	if bs == "":
		return {}
	if st.at == bs:
		return {"go": bs, "a": "hazard", "think": 1.2}
	return {"go": bs, "think": 0.4}


func actions(st: Dictionary) -> Array:
	return ["hazard", "safe"] if st.tasks.has(str(st.at)) else []


func marks(st: Dictionary) -> Array:
	var out := []
	for sid in st.tasks:
		var t: Vector2i = stations[sid].tile
		out.append({"x": t.x, "y": t.y, "bub": "q", "ring": float(st.tasks[sid].left) / _patience(st)})
	return out


func pending(st: Dictionary) -> int:
	var n := 0
	for sid in st.tasks:
		if bool(st.tasks[sid].bad):
			n += 1
	return n


func tally(st: Dictionary) -> Array:
	return [["Hazards found", str(st.good)], ["Mistakes", str(st.bad)], ["Missed", str(st.lost)]]


func earn_line(st: Dictionary) -> String:
	return "Hazards you found: %d. Every one makes the garden safer." % int(st.good)
