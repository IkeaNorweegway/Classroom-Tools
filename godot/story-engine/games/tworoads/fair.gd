# Two Roads' Campus Fair (v1: the kit's sortRush "Campus Fair"), as a live floor: the School gym, three booths and the info table.
# Visitors walk in and line up at the info table, each with a patience ring. Take the visitor at the front (the card shows
# what they want), then walk them to a booth: University, College or polytechnic, or Apprenticeship. They follow you. The right
# booth: +1. The wrong booth: a point lost, and the card says why. A visitor who waits too long gives up and leaves.
# One visitor at a time. The result never changes Pathways Night (v1's rule); it is reported, and as a help request it pays.
# Twists by p: 1 the first fair (Chapter 1), 2 the fair is back and busier (Chapter 3), 3 an extra shift (a help request).
extends "res://games/payday/jobs/job.gd"

const BOOTHS := {"university": "University", "college": "College or polytechnic", "apprenticeship": "Apprenticeship"}
const WHY := {"university": "Degrees, theory and research happen at a university.", "college": "Diplomas and certificates, hands-on and shorter, happen at a college or polytechnic.",
	"apprenticeship": "Trades are learned on the job, paid, with classes each year."}
const ASKS := [   # v1's Campus Fair cards
	["I want a 4-year degree", "university"], ["I want to study theory and do research", "university"], ["I want to become a teacher", "university"], ["I want to become a registered nurse", "university"], ["Lectures, essays and a bachelor’s degree, please", "university"], ["I want to be a pharmacist someday", "university"],
	["I want a 2-year hands-on diploma", "college"], ["I want to be a vet tech", "college"], ["I want to be an early childhood educator", "college"], ["Small classes and labs, about 2 years", "college"], ["I want a 1-year certificate", "college"], ["I want a hands-on computing diploma", "college"],
	["I want to get paid while I learn", "apprenticeship"], ["I want to be an electrician", "apprenticeship"], ["I want to be a plumber", "apprenticeship"], ["Work on job sites, plus a few weeks of classes a year", "apprenticeship"], ["I want to become a certified journeyperson", "apprenticeship"], ["I want to learn a trade from a boss on the job", "apprenticeship"]]
const QUEUE := [Vector2i(3, 7), Vector2i(2, 7), Vector2i(1, 7), Vector2i(1, 6)]
const QMAX := 4


func _init() -> void:
	id = "fair"
	name = "Campus Fair"
	place = "School · the gym"
	pay = "wage"
	start = Vector2i(3, 5)
	boss_at = Vector2i(11, 7)
	hour = 13
	th = {"gentle": [0.85, 0.72, 0.6, 0.45], "real": [0.85, 0.7, 0.6, 0.45]}
	react = {"great": "You know your roads! Every visitor found the right booth.", "ok": "Thanks for the help. Most people found the right booth.", "poor": "It gets busy, doesn’t it? Next time, think: degree, diploma, or paid on the job?"}
	controls = ["Visitors line up at the info table. Take the one at the front and read what they want.",
		"Walk them to the right booth: University, College or polytechnic, or Apprenticeship.",
		"A wrong booth, or a visitor who gives up waiting, costs a point."]
	tips = {"university": "Degree, theory, research, teacher, nurse, pharmacist: University.", "college": "Diploma or certificate, hands-on, 1–2 years: College or polytechnic.",
		"apprenticeship": "Paid while you learn, a trade, a journeyperson: Apprenticeship.", "wait": "Take the next visitor as soon as you are back from a booth."}
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "wood", "wall": "#e6ddc9", "exit": 6, "windows": [4, 8]},
		"props": [
			{"k": "counter", "x": 1, "y": 2, "w": 3, "id": "university", "label": "University booth", "color": "#3f6fb2", "solid": true},
			{"k": "counter", "x": 5, "y": 2, "w": 3, "id": "college", "label": "College or polytechnic booth", "color": "#2e9a7a", "solid": true},
			{"k": "counter", "x": 9, "y": 2, "w": 3, "id": "apprenticeship", "label": "Apprenticeship booth", "color": "#d9822b", "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 3, "title": "UNIVERSITY", "color": "#2c4f80"}, {"k": "tag", "x": 5, "y": 2, "w": 3, "title": "COLLEGE · POLYTECHNIC", "color": "#1f6b55"},
			{"k": "tag", "x": 9, "y": 2, "w": 3, "title": "APPRENTICESHIP", "color": "#8a5216"},
			{"k": "counter", "x": 2, "y": 6, "w": 2, "id": "info", "label": "Info table", "color": "#8a63c8", "solid": true},
			{"k": "tag", "x": 2, "y": 6, "w": 2, "title": "INFO"},
			{"k": "bench", "x": 9, "y": 5, "solid": true}, {"k": "bench", "x": 10, "y": 5, "solid": true}, {"k": "bench", "x": 11, "y": 5, "solid": true},
			{"k": "plant", "x": 11, "y": 3, "solid": true}, {"k": "mat", "x": 6, "y": 7}]}
	stations = {"info": {"stand": Vector2i(3, 5), "tile": Vector2i(3, 6)},
		"university": {"stand": Vector2i(2, 3), "tile": Vector2i(2, 2)}, "college": {"stand": Vector2i(6, 3), "tile": Vector2i(6, 2)},
		"apprenticeship": {"stand": Vector2i(10, 3), "tile": Vector2i(10, 2)}}


func twists() -> Array:
	return [
		{"name": "The Campus Fair", "line": "Visitors don't know which booth to go to. Work the info table.", "len": 90.0},
		{"name": "The fair is back", "line": "It's busier this time: Grade 9s from every school in town.", "len": 90.0, "rate": 1.15},
		{"name": "An extra shift", "line": "Ms. Cho is stuck at her booth. The info table is yours.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	st.next = 1.0
	st.held = null
	st.last = start
	st.sent = {}


func _patience(st: Dictionary) -> float:
	return 26.0 if st.real else 30.0


func tick(st: Dictionary, dt: float) -> void:
	for c in custs(st, "queue"):
		c.left = float(c.left) - dt
		c.ring = clampf(float(c.left) / _patience(st), 0.0, 1.0)
		if float(c.left) <= 0.0:
			drop(st, c)
			lose(st, Vector2i(c.x, c.y), "wait", "A visitor gave up waiting and left.")
			st.pops[-1].text = "gave up"
	for c in custs(st, "done"):
		c.left = float(c.left) - dt
		if float(c.left) <= 0.0:
			drop(st, c)
	if st.held != null and st.me != st.last:   # your visitor follows one step behind you
		st.held.x = st.last.x
		st.held.y = st.last.y
	st.last = st.me
	line_up(custs(st, "queue"), QUEUE)
	st.next = float(st.next) - dt * busy(st) * float(tw(st, "rate", 1.0))
	if st.next <= 0.0:
		st.next = (6.0 if not st.real else 5.6) * (0.75 + 0.5 * rnd(st))
		if custs(st, "queue").size() >= QMAX:
			lose(st, Vector2i(6, 7), "wait", "The line was full. A visitor turned around at the door.")
			st.pops[-1].text = "turned back"
			st.demand = int(st.demand) + 1
		else:
			var a: Array = pick(st, ASKS)
			add_cust(st, {"state": "queue", "ask": a[0], "bin": a[1], "left": _patience(st), "bub": "q", "ring": 1.0})
			st.demand = int(st.demand) + 1
			line_up(custs(st, "queue"), QUEUE)


func on_at(st: Dictionary, sid: String) -> void:
	st.at = sid
	if st.held == null or not BOOTHS.has(sid):
		return
	var c: Dictionary = st.held
	st.held = null
	var at: Vector2i = stations[sid].stand
	c.state = "done"
	c.left = 2.5
	c.bub = ""
	c.x = at.x
	c.y = at.y
	if sid == c.bin:
		st.sent[sid] = int(st.sent.get(sid, 0)) + 1
		win(st, stations[sid].tile, "+1", "%s: %s" % [BOOTHS[sid], WHY[sid]])
	else:
		oops(st, stations[sid].tile, str(c.bin), "Wrong booth. “%s” is %s: %s" % [c.ask, BOOTHS[c.bin], WHY[c.bin]])


func card(st: Dictionary) -> Dictionary:
	var sid := str(st.at)
	if sid == "info":
		var q := custs(st, "queue")
		var L := ["In line: %d of %d." % [q.size(), QMAX]]
		if st.held != null:
			L.append("You're already walking a visitor. Take them to a booth.")
			return {"title": "Info table", "lines": L, "opts": []}
		if q.is_empty():
			L.append("Nobody waiting right now.")
			return {"title": "Info table", "lines": L, "opts": []}
		L.append("Next visitor: “%s”" % q[0].ask)
		return {"title": "Info table · the next visitor", "lines": L, "cols": 1, "opts": [{"t": "Walk them to a booth", "a": "take", "k": "primary"}]}
	if BOOTHS.has(sid):
		return {"title": BOOTHS[sid] + " booth", "lines": [WHY[sid]], "opts": []}
	return {}


func act(st: Dictionary, a: String) -> void:
	if a != "take" or st.at != "info" or st.held != null:
		return
	var q := custs(st, "queue")
	if q.is_empty():
		return
	var c: Dictionary = q[0]
	c.state = "walk"
	c.bub = ""
	c.ring = -1.0
	st.held = c
	st.msg = "“%s.” Which booth?" % c.ask


func best(st: Dictionary) -> Dictionary:
	if st.held != null:
		return {"go": str(st.held.bin), "think": 0.6}
	if custs(st, "queue").size():
		return {"go": "info", "a": "take" if st.at == "info" else "", "think": 1.3}
	return {}


func actions(st: Dictionary) -> Array:
	return card(st).get("opts", []).map(func(o): return o.a)


func pending(st: Dictionary) -> int:
	return custs(st, "queue").size() + (1 if st.held != null else 0)


func tally(st: Dictionary) -> Array:
	return [["In line", "%d/%d" % [custs(st, "queue").size(), QMAX]], ["Walking", "a visitor" if st.held != null else "—"], ["Helped", str(st.good)]]


func earn_line(st: Dictionary) -> String:
	var bits := []
	for k in BOOTHS:
		if int(st.sent.get(k, 0)) > 0:
			bits.append("%s %d" % [BOOTHS[k], int(st.sent[k])])
	return ("Visitors you sent to the right booth: " + ", ".join(bits) + ".") if bits.size() else "Degree, diploma, or paid on the job: that's the question to ask."
