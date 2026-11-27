# CEFL Town's shared sorting floor: things ride a belt (a tray, a counter) and line up in front of it, each with a patience
# ring. Take the front one, read it, then walk it to the right place (two or three bins). Right: +1. A wrong place: a point lost
# for each of wrong_cost, and the card says why. A thing left too long drops off, and a full belt drops one too. The floor never
# changes the mission's goal; the result is reported, and as a help request it pays on the pay rule. Subclasses set the room,
# the bins, the belt, the queue, the labels, the twists, the tips and items(). The Grade 9 sorting floors (Tax Clinic's
# Report It?, Debt Detective's Score It, Pathway Pitch's Pay for School) extend it.
extends "res://games/payday/jobs/job.gd"

const QMAX := 4

var bins: Array = []              # { "id", "label", "stand": Vector2i, "tile": Vector2i }: the places to give a thing
var belt_id := "belt"
var belt_label := "The belt"
var belt_stand := Vector2i(1, 3)
var belt_tile := Vector2i(1, 2)
var queue: Array[Vector2i] = []   # where the belt's things line up
var take_label := "Take it"
var give_label := "Put it here"
var wrong_cost := 2               # points an oops costs
var item_icon := "📄"             # when an item has no icon of its own
var score_word := "Sorted"
var patience := [16.0, 12.0]      # seconds a thing waits, Gentle and Real
var gap := [6.5, 6.2]             # seconds between things, Gentle and Real


func _init() -> void:
	th = {"gentle": [0.85, 0.72, 0.6, 0.45], "real": [0.85, 0.7, 0.6, 0.45]}


## The stations for the belt and every bin (the subclass calls this once, at the end of its _init).
func build_stations() -> void:
	stations = {}
	for b in bins:
		stations[str(b.id)] = {"stand": b.stand, "tile": b.tile}
	stations[belt_id] = {"stand": belt_stand, "tile": belt_tile}


## The subclass's items, each { "t", "bin", "why", "icon"? }.
func items(_st: Dictionary) -> Array:
	return []


func setup(st: Dictionary) -> void:
	st.items = items(st)
	st.bag = []
	st.belt = []
	st.next = 1.0
	st.held = null
	st.sent = {}


func _patience(st: Dictionary) -> float:
	return float(patience[1] if st.real else patience[0])


func _gap(st: Dictionary) -> float:
	return float(gap[1] if st.real else gap[0])


func tick(st: Dictionary, dt: float) -> void:
	for i in range(st.belt.size() - 1, -1, -1):
		var c: Dictionary = st.belt[i]
		c.left = float(c.left) - dt
		c.ring = clampf(float(c.left) / _patience(st), 0.0, 1.0)
		if float(c.left) <= 0.0:
			var q: Vector2i = queue[mini(i, queue.size() - 1)]
			st.belt.remove_at(i)
			lose(st, q, "late", "Too slow: \"" + str(c.text) + "\" dropped off the belt.")
			st.pops[-1].text = "dropped"
	line_up(st.belt, queue)
	st.next = float(st.next) - dt * busy(st) * float(tw(st, "rate", 1.0))
	if st.next <= 0.0:
		st.next = _gap(st) * (0.75 + 0.5 * rnd(st))
		if st.belt.size() >= QMAX:
			lose(st, queue[mini(QMAX - 1, queue.size() - 1)], "late", "The belt was full. A task fell off.")
			st.pops[-1].text = "fell off"
			st.demand = int(st.demand) + 1
		else:
			if (st.bag as Array).is_empty():
				st.bag = shuffled(st, st.items)
			var it: Dictionary = st.bag.pop_back()
			st.belt.append({"text": str(it.t), "bin": str(it.bin), "icon": str(it.get("icon", item_icon)),
				"why": str(it.why), "left": _patience(st), "ring": 1.0})
			st.demand = int(st.demand) + 1
			line_up(st.belt, queue)


func _bin(sid: String) -> Dictionary:
	for b in bins:
		if str(b.id) == sid:
			return b
	return {}


func card(st: Dictionary) -> Dictionary:
	var sid := str(st.at)
	if sid == belt_id:
		var L := ["On the belt: %d of %d." % [st.belt.size(), QMAX]]
		if st.held != null:
			L.append("You're already carrying one. Take it to the right place.")
			return {"title": belt_label, "lines": L, "opts": []}
		if st.belt.is_empty():
			L.append("Nothing on the belt right now.")
			return {"title": belt_label, "lines": L, "opts": []}
		var c: Dictionary = st.belt[0]
		L.append("Next: " + str(c.icon) + " " + str(c.text))
		return {"title": belt_label + " · the next one", "lines": L, "cols": 1,
			"opts": [{"t": take_label, "a": "take", "k": "primary"}]}
	var b := _bin(sid)
	if b.is_empty():
		return {}
	if st.held != null:
		return {"title": str(b.label), "lines": ["Carrying: " + str(st.held.icon) + " " + str(st.held.text)], "cols": 1,
			"opts": [{"t": give_label, "a": "give", "k": "primary"}]}
	return {"title": str(b.label), "lines": [], "opts": []}


func act(st: Dictionary, a: String) -> void:
	if a == "take":
		if str(st.at) != belt_id or st.held != null or st.belt.is_empty():
			return
		var c: Dictionary = st.belt.pop_front()
		st.held = c
		st.msg = "“%s”. Where does it go?" % str(c.text)
		st.ver = int(st.ver) + 1
		return
	if a == "give":
		if st.held == null or _bin(str(st.at)).is_empty():
			return
		var c: Dictionary = st.held
		st.held = null
		var sid := str(st.at)
		var at: Vector2i = stations[sid].tile
		if sid == str(c.bin):
			st.sent[sid] = int(st.sent.get(sid, 0)) + 1
			win(st, at, "+1", str(c.why))
		else:
			oops(st, at, "wrong", "Not here: " + str(c.why), wrong_cost)


func best(st: Dictionary) -> Dictionary:
	if st.held != null:
		var sid := str(st.held.bin)
		if st.at == sid:
			return {"go": sid, "a": "give", "think": 0.6}
		return {"go": sid, "think": 0.4}
	if not st.belt.is_empty():
		if st.at == belt_id:
			return {"go": belt_id, "a": "take", "think": 1.0}
		return {"go": belt_id, "think": 1.0}
	return {}


func actions(st: Dictionary) -> Array:
	if st.held != null and not _bin(str(st.at)).is_empty():
		return ["give"]
	if st.held == null and str(st.at) == belt_id and not st.belt.is_empty():
		return ["take"]
	return []


func marks(st: Dictionary) -> Array:
	var out := []
	for i in st.belt.size():
		var q: Vector2i = queue[mini(i, queue.size() - 1)]
		out.append({"x": q.x, "y": q.y, "bub": "parcel", "ring": float(st.belt[i].left) / _patience(st)})
	return out


func pending(st: Dictionary) -> int:
	return st.belt.size() + (1 if st.held != null else 0)


func tally(st: Dictionary) -> Array:
	return [["Waiting", str(st.belt.size())], [score_word, str(st.good)], ["Missed", str(int(st.bad) + int(st.lost))]]


func earn_line(st: Dictionary) -> String:
	return "%d sorted right out of %d." % [int(st.good), int(st.demand)]
