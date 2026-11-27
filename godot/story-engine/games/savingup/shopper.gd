# Saving Up's Smart Shopper (v1: the kit's sortRush "Smart Shopper"), as a live floor: items roll onto the belt at Valley
# Market, each with a patience ring. Pick up the front item, carry it to the Needs cart or the Wants shelf, and put it there.
# Right: +1. Wrong: the card says why, and the item is gone (2 points lost). An item left until its ring runs out rolls off
# the belt (1 point lost: job.gd's lose() has no weight; v1's sortRush late also cost 1).
# Twists by p: 1 a Saturday shift (Chapter 2), 2 sale day (Chapter 3), 3 an extra round (a help request).
extends "res://games/payday/jobs/job.gd"

const MAX_OPEN := 4
const QUEUE := [Vector2i(5, 2), Vector2i(6, 2), Vector2i(7, 2), Vector2i(8, 2)]
const BINS := [{"id": "need", "label": "Need", "icon": "🧺"}, {"id": "want", "label": "Want", "icon": "🎁"}]

## v1's 10 needs and 10 wants, with the icons and the why lines (v1's Smart Shopper items).
const ITEMS := [
	{"t": "Milk and bread for the week", "bin": "need", "icon": "🥛", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Toothpaste", "bin": "need", "icon": "🪥", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Winter boots (yours have holes)", "bin": "need", "icon": "🥾", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Bus fare to school", "bin": "need", "icon": "🚌", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Medicine your doctor prescribed", "bin": "need", "icon": "💊", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "A notebook your teacher asked for", "bin": "need", "icon": "📓", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Soap", "bin": "need", "icon": "🧼", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Rice and beans", "bin": "need", "icon": "🍚", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Shampoo", "bin": "need", "icon": "🧴", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "Fixing your glasses (you can’t see the board)", "bin": "need", "icon": "👓", "why": "You need it to live, stay healthy, or go to school."},
	{"t": "A candy bar", "bin": "want", "icon": "🍫", "why": "Nice to have, but you’d be okay without it."},
	{"t": "A new video game", "bin": "want", "icon": "🎮", "why": "Nice to have, but you’d be okay without it."},
	{"t": "A concert ticket", "bin": "want", "icon": "🎫", "why": "Nice to have, but you’d be okay without it."},
	{"t": "A second hoodie in a new colour", "bin": "want", "icon": "👕", "why": "Nice to have, but you’d be okay without it."},
	{"t": "Movie snacks", "bin": "want", "icon": "🍿", "why": "Nice to have, but you’d be okay without it."},
	{"t": "A sparkly phone case", "bin": "want", "icon": "📱", "why": "Nice to have, but you’d be okay without it."},
	{"t": "Bubble tea", "bin": "want", "icon": "🧋", "why": "Nice to have, but you’d be okay without it."},
	{"t": "Trading cards", "bin": "want", "icon": "🃏", "why": "Nice to have, but you’d be okay without it."},
	{"t": "A fancy water bottle (yours works fine)", "bin": "want", "icon": "🥤", "why": "Nice to have, but you’d be okay without it."},
	{"t": "A new skin for your game character", "bin": "want", "icon": "🧙", "why": "Nice to have, but you’d be okay without it."}]


func _init() -> void:
	id = "shopper"
	name = "Smart Shopper"
	place = "Valley Market · the checkout belt"
	pay = "wage"
	hour = 16
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	controls = ["Items roll onto the belt: walk to the belt (Space or a tap) and pick up the front one.",
		"Carry it to the Needs cart or the Wants shelf, and put it there.",
		"A wrong place costs 2. An item that rolls off the belt costs 1."]
	tips = {"need": "A need is something you need to live, stay healthy, or go to school.",
		"want": "A want is nice to have, but you’d be okay without it.",
		"late": "Take the front item before its ring runs out."}
	react = {"great": "A sharp shopper! You know a need from a want.", "ok": "Nicely done. Most shoppers mix those up.",
		"poor": "Needs keep you going. Wants are nice to have. You’ll get it."}
	_floor()


func twists() -> Array:
	return [
		{"name": "A Saturday shift", "line": "Shoppers want help sorting needs from wants.", "len": 90.0},
		{"name": "Sale day", "line": "The store is packed today.", "len": 90.0, "rate": 1.15},
		{"name": "An extra round", "line": "The belt is running. Want a round?", "len": 90.0, "rate": 1.1}]


func _floor() -> void:
	start = Vector2i(6, 5)
	boss_at = Vector2i(10, 2)
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "tile", "wall": "#eef1ea", "exit": 6, "windows": [3, 9]},
		"props": [
			{"k": "belt", "x": 4, "y": 1, "w": 5, "id": "belt", "label": "The belt", "solid": true},
			{"k": "register", "x": 9, "y": 1, "solid": true},
			{"k": "cart", "x": 1, "y": 3, "id": "need", "label": "Needs cart", "color": "#5d6370", "solid": true},
			{"k": "shelf", "x": 9, "y": 3, "w": 1, "id": "want", "label": "Wants shelf", "color": "#8a6a4a", "solid": true},
			{"k": "produce", "x": 1, "y": 6, "solid": true}, {"k": "produce", "x": 5, "y": 7, "solid": true},
			{"k": "shelf", "x": 11, "y": 6, "w": 1, "solid": true}, {"k": "mat", "x": 6, "y": 7},
			{"k": "tag", "x": 1, "y": 3, "w": 1, "title": "NEED"}, {"k": "tag", "x": 9, "y": 3, "w": 1, "title": "WANT"},
			{"k": "tag", "x": 4, "y": 1, "w": 2, "title": "THE BELT"}]}
	stations = {"belt": {"stand": Vector2i(4, 2), "tile": Vector2i(4, 1)},
		"need": {"stand": Vector2i(2, 3), "tile": Vector2i(1, 3)},
		"want": {"stand": Vector2i(9, 2), "tile": Vector2i(9, 3)}}


func setup(st: Dictionary) -> void:
	st.next = 1.0
	st.held = null
	st.last = start


func _patience(st: Dictionary) -> float:
	return 12.0 if st.real else 16.0


func tick(st: Dictionary, dt: float) -> void:
	if st.held != null:
		st.held.x = st.me.x
		st.held.y = st.me.y
	for c in custs(st, "belt"):
		c.left = float(c.left) - dt
		c.ring = clampf(float(c.left) / _patience(st), 0.0, 1.0)
		if float(c.left) <= 0.0:
			var at := Vector2i(int(c.x), int(c.y))
			drop(st, c)
			lose(st, at, "late", "Too slow! “" + str(c.item.t) + "” goes in " + _label(str(c.item.bin)) + ".")
			line_up(custs(st, "belt"), QUEUE)
			st.ver = int(st.ver) + 1
	st.next = float(st.next) - dt * busy(st) * float(tw(st, "rate", 1.0))
	if st.next <= 0.0:
		st.next = (4.4 if not st.real else 5.0) * (0.75 + 0.5 * rnd(st))
		if custs(st, "belt").size() < MAX_OPEN:
			var it: Dictionary = pick(st, ITEMS)
			add_cust(st, {"state": "belt", "item": it, "left": _patience(st), "bub": "q", "ring": 1.0})
			line_up(custs(st, "belt"), QUEUE)
			st.demand = int(st.demand) + 1
			st.ver = int(st.ver) + 1


func _label(bin: String) -> String:
	return "Need" if bin == "need" else "Want"


func card(st: Dictionary) -> Dictionary:
	var sid := str(st.at)
	if sid == "" or not stations.has(sid):
		return {}
	var lab: String = room_label(sid)
	if sid == "belt":
		if st.held != null:
			return {"title": lab, "lines": ["You’re already carrying “" + str(st.held.item.t) + "”."], "opts": []}
		var belt: Array = custs(st, "belt")
		if belt.is_empty():
			return {"title": lab, "lines": ["Nobody at the belt right now.", "Watch for the next item."], "opts": []}
		var f: Dictionary = belt[0]
		return {"title": lab, "lines": [str(f.item.icon) + " " + str(f.item.t), "Need or want?"], "opts": [{"t": "Pick up", "a": "take"}]}
	if st.held == null:
		return {"title": lab, "lines": ["Nothing in your hands."], "opts": []}
	return {"title": lab, "lines": [str(st.held.item.icon) + " " + str(st.held.item.t), "Put it here?"], "opts": [{"t": "Put it here", "a": "put"}]}


func room_label(sid: String) -> String:
	for p in room_map.props:
		if str(p.get("id", "")) == sid:
			return str(p.label)
	return sid


func act(st: Dictionary, a: String) -> void:
	var sid := str(st.at)
	if a == "take":
		if st.held != null:
			return
		var belt: Array = custs(st, "belt")
		if belt.is_empty():
			return
		var c: Dictionary = belt[0]
		c.state = "held"
		c.bub = ""
		c.ring = -1.0
		st.held = c
		line_up(custs(st, "belt"), QUEUE)
		st.msg = "“" + str(c.item.t) + ".” Where does it go?"
		st.ver = int(st.ver) + 1
	elif a == "put":
		if st.held == null:
			return
		var it: Dictionary = st.held.item
		var at: Vector2i = stations[sid].tile
		if str(it.bin) == sid:
			win(st, at, "+1", str(it.why))
		else:
			var msg := "Not quite: “" + str(it.t) + "” goes in " + _label(str(it.bin)) + "."
			if not st.real:
				msg += " " + str(it.why)
			oops(st, at, sid, msg, 2)
		drop(st, st.held)
		st.held = null
		st.ver = int(st.ver) + 1


func best(st: Dictionary) -> Dictionary:
	if st.held != null:
		var go := str(st.held.item.bin)
		if st.at == go:
			return {"go": go, "a": "put", "think": 1.0}
		return {"go": go, "think": 0.4}
	if custs(st, "belt").is_empty():
		return {}
	if st.at == "belt":
		return {"go": "belt", "a": "take", "think": 0.9}
	return {"go": "belt", "think": 0.4}


func actions(st: Dictionary) -> Array:
	if str(st.at) == "belt" and st.held == null and not custs(st, "belt").is_empty():
		return ["take"]
	if str(st.at) in ["need", "want"] and st.held != null:
		return ["put"]
	return []


func pending(st: Dictionary) -> int:
	return custs(st, "belt").size() + (1 if st.held != null else 0)


func tally(st: Dictionary) -> Array:
	return [["On the belt", str(custs(st, "belt").size())], ["Carrying", "an item" if st.held != null else "—"], ["Sorted", str(st.good)]]


func earn_line(st: Dictionary) -> String:
	return "Needs and wants: you kept the belt moving."
