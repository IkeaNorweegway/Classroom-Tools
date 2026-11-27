# Future-Proof's Robot or human?, as a live floor: Prairie Parcel's warehouse. Task cards ride the belt and
# line up, each with a patience ring. Take the front card, then walk it to the robot bay (the same steps every
# time) or the team desk (judgment, care, or fixing something new). Right: +1. A wrong place: a point lost for
# each of two, and the card says why. A card left too long drops off the belt. It never changes your plan.
# Skipping is okay, and as a help request it pays. Twists by p: 1 the robots arrive (Chapter 2), 2 rush week
# (Chapter 3), 3 an extra shift (a help request).
extends "res://games/payday/jobs/job.gd"

const QUEUE := [Vector2i(2, 3), Vector2i(3, 3), Vector2i(4, 3), Vector2i(5, 3)]
const QMAX := 4


func _init() -> void:
	id = "sorter"
	name = "Robot or human?"
	place = "Prairie Parcel · the warehouse floor"
	pay = "wage"
	start = Vector2i(4, 4)
	boss_at = Vector2i(7, 6)
	hour = 10
	th = {"gentle": [0.85, 0.72, 0.6, 0.45], "real": [0.85, 0.7, 0.6, 0.45]}
	react = {"great": "The robots do the repeat work, and the people do what only people can.",
		"ok": "Most tasks ended up in the right place.",
		"poor": "A few tasks went to the wrong side. It’s harder than it looks."}
	controls = ["Task cards arrive on the belt. Take the front card and read it.",
		"Walk it to the robot bay (the same steps every time) or the team desk (judgment, care, or fixing something new).",
		"A wrong place or a dropped task costs points."]
	tips = {"robot": "The same steps every time: robots are good at that.",
		"human": "It needs judgment, care, or fixing something new.",
		"late": "Take the next task as soon as you are back."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "concrete", "wall": "#dcd8cf", "exit": 6, "windows": [9]},
		"props": [
			{"k": "belt", "x": 1, "y": 2, "w": 6, "id": "belt", "label": "The belt", "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 6, "title": "NEW TASKS"},
			{"k": "pallet", "x": 7, "y": 2, "id": "robot", "label": "Robot bay", "solid": true},
			{"k": "dolly", "x": 8, "y": 2, "solid": true},
			{"k": "tag", "x": 7, "y": 2, "w": 2, "title": "ROBOTS"},
			{"k": "desk", "x": 6, "y": 5, "w": 2, "id": "human", "label": "Team desk", "solid": true},
			{"k": "tag", "x": 6, "y": 5, "w": 2, "title": "PEOPLE"},
			{"k": "shelf", "x": 1, "y": 5, "w": 2, "solid": true}, {"k": "shelf", "x": 10, "y": 6, "w": 2, "solid": true},
			{"k": "crate", "x": 1, "y": 7, "solid": true}, {"k": "crate", "x": 4, "y": 7, "solid": true},
			{"k": "cone", "x": 9, "y": 3}, {"k": "mat", "x": 6, "y": 7}]}
	stations = {"belt": {"stand": Vector2i(1, 3), "tile": Vector2i(1, 2)},
		"robot": {"stand": Vector2i(7, 3), "tile": Vector2i(7, 2)},
		"human": {"stand": Vector2i(6, 4), "tile": Vector2i(6, 5)}}


func twists() -> Array:
	return [
		{"name": "The robots arrive", "line": "New robots are on the floor today. Which tasks go to them, and which still need a person?", "len": 90.0},
		{"name": "Rush week", "line": "Twice the parcels. Sort fast, sort right.", "len": 90.0, "rate": 1.15},
		{"name": "An extra shift", "line": "New tasks came in.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	st.G = load("res://games/futureproof/game.gd")
	st.items = st.G.floor_items()
	st.belt = []
	st.next = 1.0
	st.held = null
	st.sent = {}


func _patience(st: Dictionary) -> float:
	return 12.0 if st.real else 16.0


func _gap(st: Dictionary) -> float:
	return 6.2 if st.real else 6.5


func tick(st: Dictionary, dt: float) -> void:
	for i in range(st.belt.size() - 1, -1, -1):
		var c: Dictionary = st.belt[i]
		c.left = float(c.left) - dt
		c.ring = clampf(float(c.left) / _patience(st), 0.0, 1.0)
		if float(c.left) <= 0.0:
			var q: Vector2i = QUEUE[mini(i, QUEUE.size() - 1)]
			st.belt.remove_at(i)
			lose(st, q, "late", "Too slow: \"" + str(c.text) + "\" dropped off the belt.")
			st.pops[-1].text = "dropped"
	line_up(st.belt, QUEUE)
	st.next = float(st.next) - dt * busy(st) * float(tw(st, "rate", 1.0))
	if st.next <= 0.0:
		st.next = _gap(st) * (0.75 + 0.5 * rnd(st))
		if st.belt.size() >= QMAX:
			lose(st, QUEUE[mini(QMAX - 1, QUEUE.size() - 1)], "late", "The belt was full. A task fell off.")
			st.pops[-1].text = "fell off"
			st.demand = int(st.demand) + 1
		else:
			var it: Dictionary = pick(st, st.items)
			st.belt.append({"text": str(it.text), "bin": str(it.bin), "icon": str(it.get("icon", "")),
				"why": str(it.why), "left": _patience(st), "ring": 1.0})
			st.demand = int(st.demand) + 1
			line_up(st.belt, QUEUE)


func card(st: Dictionary) -> Dictionary:
	var sid := str(st.at)
	if sid == "belt":
		var L := ["On the belt: %d of %d." % [st.belt.size(), QMAX]]
		if st.held != null:
			L.append("You're already carrying a task. Take it to the robot bay or the team desk.")
			return {"title": "The belt", "lines": L, "opts": []}
		if st.belt.is_empty():
			L.append("No tasks on the belt right now.")
			return {"title": "The belt", "lines": L, "opts": []}
		var c: Dictionary = st.belt[0]
		L.append("Next task: " + str(c.icon) + " " + str(c.text))
		return {"title": "The belt · the next task", "lines": L, "cols": 1, "opts": [{"t": "Take the task", "a": "take", "k": "primary"}]}
	if sid == "robot":
		if st.held != null:
			return {"title": "Robot bay", "lines": ["Carrying: " + str(st.held.icon) + " " + str(st.held.text),
				"Robots do the same steps every time."], "cols": 1, "opts": [{"t": "Give it here", "a": "give", "k": "primary"}]}
		return {"title": "Robot bay", "lines": ["Robots do the same steps every time."], "opts": []}
	if sid == "human":
		if st.held != null:
			return {"title": "Team desk", "lines": ["Carrying: " + str(st.held.icon) + " " + str(st.held.text),
				"People handle judgment, care, and fixing something new."], "cols": 1, "opts": [{"t": "Give it here", "a": "give", "k": "primary"}]}
		return {"title": "Team desk", "lines": ["People handle judgment, care, and fixing something new."], "opts": []}
	return {}


func act(st: Dictionary, a: String) -> void:
	if a == "take":
		if st.at != "belt" or st.held != null or st.belt.is_empty():
			return
		var c: Dictionary = st.belt.pop_front()
		st.held = c
		st.msg = "“%s”. Robot bay or team desk?" % str(c.text)
		st.ver = int(st.ver) + 1
		return
	if a == "give":
		if st.held == null or not (str(st.at) == "robot" or str(st.at) == "human"):
			return
		var c: Dictionary = st.held
		st.held = null
		var sid := str(st.at)
		var at: Vector2i = stations[sid].tile
		if sid == str(c.bin):
			st.sent[sid] = int(st.sent.get(sid, 0)) + 1
			win(st, at, "+1", str(c.why))
		else:
			var needs := "a robot" if str(c.bin) == "robot" else "a person"
			oops(st, at, str(c.bin), "That one needs " + needs + ". " + str(c.why), 2)


func best(st: Dictionary) -> Dictionary:
	if st.held != null:
		var sid := str(st.held.bin)
		if st.at == sid:
			return {"go": sid, "a": "give", "think": 0.6}
		return {"go": sid, "think": 0.4}
	if not st.belt.is_empty():
		if st.at == "belt":
			return {"go": "belt", "a": "take", "think": 1.0}
		return {"go": "belt", "think": 1.0}
	return {}


func actions(st: Dictionary) -> Array:
	if st.held != null and (str(st.at) == "robot" or str(st.at) == "human"):
		return ["give"]
	if st.held == null and str(st.at) == "belt" and not st.belt.is_empty():
		return ["take"]
	return []


func marks(st: Dictionary) -> Array:
	var out := []
	for i in st.belt.size():
		var q: Vector2i = QUEUE[mini(i, QUEUE.size() - 1)]
		out.append({"x": q.x, "y": q.y, "bub": "parcel", "ring": float(st.belt[i].left) / _patience(st)})
	return out


func pending(st: Dictionary) -> int:
	return st.belt.size() + (1 if st.held != null else 0)


func tally(st: Dictionary) -> Array:
	return [["Tasks waiting", str(st.belt.size())], ["Tasks sorted", str(st.good)], ["Missed", str(int(st.bad) + int(st.lost))]]


func earn_line(st: Dictionary) -> String:
	return "Robots got %d tasks; people got %d." % [int(st.sent.get("robot", 0)), int(st.sent.get("human", 0))]
