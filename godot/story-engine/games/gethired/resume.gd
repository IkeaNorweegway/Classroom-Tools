# Get Hired's Résumé Rush (v1: the kit's spotRush "Résumé Rush"), as a live floor: the Job Centre's résumé table at the Job
# Fair. Résumé lines pop up at stations, each with a patience ring. Walk to one and its card shows the line: press Weak: flag it,
# or Strong: leave it. A weak line flagged is +1; flagging a strong line costs 2; a strong line left alone is fine and just
# leaves; a weak line left until its ring runs out is missed. It never changes your résumé; skipping is okay, and as a help
# request it pays. Twists by p: 1 the Job Fair (Chapter 2), 2 the afternoon rush, 3 an extra stack (a help request).
extends "res://games/payday/jobs/job.gd"

const MAX_OPEN := 3


func _init() -> void:
	id = "resume"
	name = "Résumé Rush"
	place = "Job Centre · the Job Fair résumé table"
	pay = "wage"
	hour = 13
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	controls = ["Lines pop up around the Job Fair: walk to one (Space or a tap).",
		"Press Weak: flag it, or Strong: leave it.",
		"A weak line left waiting is missed. Flagging a strong line costs 2."]
	tips = {"wrong": "Strong lines are specific and about the job: leave them.",
		"late": "A weak line you leave still goes to the manager. Go to the smallest ring first."}
	react = {"great": "Now you know what a manager sees in 10 minutes. Big play!",
		"ok": "Good eye.",
		"poor": "Specific beats vague. Every time."}
	start = Vector2i(6, 6)
	boss_at = Vector2i(11, 7)
	room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "carpet", "wall": "#e3e0d8", "exit": 6, "windows": [5, 9]},
		"props": [
			{"k": "table", "x": 1, "y": 2, "w": 2, "id": "t1", "label": "Résumé table 1", "solid": true},
			{"k": "tag", "x": 1, "y": 2, "w": 2, "title": "RÉSUMÉS"},
			{"k": "table", "x": 5, "y": 2, "w": 2, "id": "t2", "label": "Résumé table 2", "solid": true},
			{"k": "desk", "x": 9, "y": 2, "w": 2, "id": "okafor", "label": "Ms. Okafor’s desk", "solid": true},
			{"k": "board", "x": 1, "y": 5, "w": 2, "id": "postings", "label": "Job postings", "solid": true},
			{"k": "tag", "x": 1, "y": 5, "w": 2, "title": "POSTINGS"},
			{"k": "printer", "x": 5, "y": 5, "id": "printer", "label": "Printer", "solid": true},
			{"k": "counter", "x": 9, "y": 5, "w": 2, "id": "signin", "label": "Sign-in desk", "solid": true},
			{"k": "chair", "x": 3, "y": 6, "solid": true}, {"k": "chair", "x": 7, "y": 6, "solid": true},
			{"k": "plant", "x": 11, "y": 3, "solid": true}, {"k": "flagpole", "x": 2, "y": 7}]}
	stations = {"t1": {"stand": Vector2i(1, 3), "tile": Vector2i(1, 2)},
		"t2": {"stand": Vector2i(5, 3), "tile": Vector2i(5, 2)},
		"okafor": {"stand": Vector2i(9, 3), "tile": Vector2i(9, 2)},
		"postings": {"stand": Vector2i(1, 4), "tile": Vector2i(1, 5)},
		"printer": {"stand": Vector2i(5, 6), "tile": Vector2i(5, 5)},
		"signin": {"stand": Vector2i(9, 6), "tile": Vector2i(9, 5)}}


func twists() -> Array:
	return [
		{"name": "The Job Fair", "line": "Students hand in résumés. A manager has 10 minutes. Flag the weak lines, leave the strong ones.", "len": 90.0},
		{"name": "The afternoon rush", "line": "More résumés than tables.", "len": 90.0, "rate": 1.15},
		{"name": "An extra stack", "line": "A new stack of résumés came in.", "len": 90.0, "rate": 1.1}]


func setup(st: Dictionary) -> void:
	st.G = load("res://games/gethired/game.gd")
	st.cards = st.G.rush_cfg(int(st.seed), false).cards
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
			var cd: Dictionary = pick(st, st.cards)
			st.tasks[sid] = {"text": str(cd.t), "bad": bool(cd.bad), "why": str(cd.get("why", "")),
				"fine": str(cd.get("fine", "")), "icon": str(cd.get("icon", "📄")), "left": _patience(st)}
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
	return {"title": lab + " · a résumé line", "lines": [str(k.icon) + " " + str(k.text), "Weak line, or strong?"], "cols": 2,
		"opts": [{"t": "Weak: flag it", "a": "weak"}, {"t": "Strong: leave it", "a": "strong"}]}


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
	if a == "weak":
		if bool(k.bad):
			win(st, at, "+1 weak", str(k.why))
		else:
			oops(st, at, "strong", "That one is fine. " + str(k.fine), 2)
	elif a == "strong":
		if bool(k.bad):
			oops(st, at, "weak", "That one is weak. " + str(k.why))
		else:
			pop(st, at, str(k.fine), true)
			st.msg = str(k.fine)


func best(st: Dictionary) -> Dictionary:
	var bs := ""
	var low := 1e9
	for sid in st.tasks:   # the weak line that has waited longest
		if not bool(st.tasks[sid].bad):
			continue
		var score := float(st.tasks[sid].left) + float(dist(st.me, stations[sid].stand)) * WALK
		if score < low:
			low = score
			bs = sid
	if bs == "":
		return {}
	if st.at == bs:
		return {"go": bs, "a": "weak", "think": 1.2}
	return {"go": bs, "think": 0.4}


func actions(st: Dictionary) -> Array:
	return ["weak", "strong"] if st.tasks.has(str(st.at)) else []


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
	return [["Lines waiting", str(st.tasks.size())], ["Weak lines caught", str(st.good)], ["Missed", str(int(st.bad) + int(st.lost))]]


func earn_line(st: Dictionary) -> String:
	return "%d weak lines caught." % int(st.good)
