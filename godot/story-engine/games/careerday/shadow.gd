# Career Day's job shadow (v1: the kit's sortRush "Job shadow"), as a live floor: you follow Nurse Kaur on the hospital ward
# (Chapter 2) or Joe on a job site (Chapter 3). Tasks pop up at stations around the floor, each with a patience ring. Walk to
# one and its work card names the task; press the transferable skill it uses most: Communication, Teamwork, Time management or
# Problem solving. Right: +1. Wrong: the card says why, and the task is gone (a point lost). Left too long: the task is lost.
# The result never changes the Career Café stickers: great earns a skill star for your growth plan (v1's rule).
# Twists by p: 1 the ward (Nurse Kaur), 2 the job site (Joe), 3 an extra hour on the ward (a help request, a little busier).
extends "res://games/payday/jobs/job.gd"

const SKILLS := [["comm", "Communication"], ["team", "Teamwork"], ["time", "Time management"], ["solve", "Problem solving"]]
const WHY := {"comm": "It is about talking, explaining or writing clearly.", "team": "You do it together with someone.",
	"time": "It is about getting things done on schedule.", "solve": "You have to find out what is wrong and fix it."}
## Tasks from v1's job-shadow cards for each career, plus a few more of the same kind so a two-minute shift has variety.
const WARD := [
	["Explain a cast to a nervous kid", "comm"], ["Write clear notes for the next nurse", "comm"], ["Tell a family when visiting ends", "comm"],
	["Lift a patient with another nurse", "team"], ["Cover a coworker's patients at break", "team"],
	["Give 6 patients their medicine on time", "time"], ["Finish bed checks before rounds", "time"],
	["A patient's alarm beeps: find the cause", "solve"], ["The IV pump won't start: work out why", "solve"]]
const SITE := [
	["Answer a customer's question about wiring", "comm"], ["Show the owner where outlets will go", "comm"],
	["Hold the ladder while your partner wires", "team"], ["Pass tools to the crew", "team"],
	["Finish wiring before the drywall crew", "time"], ["Clean up the site by five o'clock", "time"],
	["Find out why the breaker keeps tripping", "solve"], ["A light flickers: find the loose wire", "solve"]]
const MAX_OPEN := 3


func _init() -> void:
	id = "shadow"
	name = "Job shadow"
	pay = "wage"
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	controls = ["A task pops up somewhere on the floor: walk to it (Space or a tap).",
		"Press the transferable skill the task uses most.",
		"A wrong skill or a task left waiting costs a point."]
	tips = {"comm": "Talking, explaining or writing clearly is Communication.", "team": "Doing it together with someone is Teamwork.",
		"time": "Getting things done on schedule is Time management.", "solve": "Finding out what is wrong is Problem solving.",
		"late": "Go to the task with the smallest ring first: it has waited longest."}
	_floor("ward")


func twists() -> Array:
	return [
		{"name": "The hospital ward", "line": "Nurse Kaur's busiest hour. Every task uses a skill: name it.", "floor": "ward", "len": 90.0},
		{"name": "The job site", "line": "Joe is wiring a new house. Stay behind the tape and name each skill.", "floor": "site", "len": 90.0},
		{"name": "An extra hour", "line": "The ward is extra busy today.", "floor": "ward", "len": 90.0, "rate": 1.15}]


func _floor(f: String) -> void:
	if f == "ward":
		place = "Hospital · the ward"
		start = Vector2i(6, 5)
		boss_at = Vector2i(11, 6)
		hour = 9
		react = {"great": "You spotted the skills fast. That's how a pro thinks.", "ok": "Nice work. Every job uses those four skills, you know.", "poor": "It's a lot to watch at once. You'll get faster."}
		room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "tile", "wall": "#e8f0f2", "exit": 6, "windows": [3, 9]},
			"props": [
				{"k": "bed", "x": 1, "y": 2, "w": 1, "h": 2, "id": "bed1", "label": "Bed 1", "color": "#b8d8e0", "solid": true},
				{"k": "bed", "x": 4, "y": 2, "w": 1, "h": 2, "id": "bed2", "label": "Bed 2", "color": "#b8d8e0", "solid": true},
				{"k": "bed", "x": 8, "y": 2, "w": 1, "h": 2, "id": "bed3", "label": "Bed 3", "color": "#b8d8e0", "solid": true},
				{"k": "bed", "x": 11, "y": 2, "w": 1, "h": 2, "id": "bed4", "label": "Bed 4", "color": "#b8d8e0", "solid": true},
				{"k": "counter", "x": 1, "y": 6, "w": 3, "id": "desk", "label": "Nurses' station", "color": "#2e9a9a", "solid": true},
				{"k": "shelf", "x": 9, "y": 7, "w": 2, "id": "meds", "label": "Medicine cart", "color": "#9aa0a6", "solid": true},
				{"k": "tag", "x": 1, "y": 6, "w": 3, "title": "NURSES"}, {"k": "tag", "x": 9, "y": 7, "w": 2, "title": "MEDS", "color": "#1f6b6b"},
				{"k": "plant", "x": 6, "y": 2, "solid": true}, {"k": "mat", "x": 6, "y": 7}]}
		stations = {"bed1": {"stand": Vector2i(2, 3), "tile": Vector2i(1, 3)}, "bed2": {"stand": Vector2i(5, 3), "tile": Vector2i(4, 3)},
			"bed3": {"stand": Vector2i(7, 3), "tile": Vector2i(8, 3)}, "bed4": {"stand": Vector2i(10, 3), "tile": Vector2i(11, 3)},
			"desk": {"stand": Vector2i(2, 5), "tile": Vector2i(2, 6)}, "meds": {"stand": Vector2i(9, 6), "tile": Vector2i(9, 7)}}
	else:
		place = "Bright Spark Electric · a new house"
		start = Vector2i(6, 5)
		boss_at = Vector2i(1, 7)
		hour = 8
		react = {"great": "Sharp eyes! Electricians use every one of those skills.", "ok": "Not bad. You saw the skills at work.", "poor": "A job site moves fast. You'll catch more next time."}
		room_map = {"name": place, "w": 13, "h": 9, "room": {"floor": "concrete", "wall": "#dcd8cf", "exit": 6, "windows": [9]},
			"props": [
				{"k": "breaker", "x": 1, "y": 2, "id": "panel", "label": "Breaker panel", "solid": true},
				{"k": "ladder", "x": 5, "y": 2, "id": "ladder", "label": "Ladder", "solid": true},
				{"k": "jbox", "x": 9, "y": 2, "id": "outlet", "label": "Outlet box", "solid": true},
				{"k": "toolbox", "x": 11, "y": 5, "id": "tools", "label": "Tool box", "solid": true},
				{"k": "desk", "x": 3, "y": 6, "id": "plans", "label": "House plans", "solid": true},
				{"k": "none", "x": 9, "y": 7, "id": "owner", "label": "The owner", "solid": true},
				{"k": "tag", "x": 1, "y": 2, "title": "PANEL"}, {"k": "tag", "x": 3, "y": 6, "title": "PLANS"},
				{"k": "cone", "x": 7, "y": 7}, {"k": "crate", "x": 11, "y": 7, "solid": true}, {"k": "pallet", "x": 7, "y": 2, "solid": true}]}
		stations = {"panel": {"stand": Vector2i(2, 3), "tile": Vector2i(1, 2)}, "ladder": {"stand": Vector2i(5, 3), "tile": Vector2i(5, 2)},
			"outlet": {"stand": Vector2i(9, 3), "tile": Vector2i(9, 2)}, "tools": {"stand": Vector2i(10, 5), "tile": Vector2i(11, 5)},
			"plans": {"stand": Vector2i(3, 5), "tile": Vector2i(3, 6)}, "owner": {"stand": Vector2i(9, 6), "tile": Vector2i(9, 7)}}


func prepare(p: int) -> void:
	_floor(str(twists()[clampi(p - 1, 0, 2)].floor))


func setup(st: Dictionary) -> void:
	_floor(str(tw(st, "floor", "ward")))
	st.tasks = {}            # station id → { text, skill, t, left }
	st.next = 1.0
	st.named = {}


func _patience(st: Dictionary) -> float:
	return 14.0 if st.real else 18.0


func _pool(st: Dictionary) -> Array:
	return SITE if str(tw(st, "floor", "ward")) == "site" else WARD


func tick(st: Dictionary, dt: float) -> void:
	for sid in st.tasks.keys():
		var k: Dictionary = st.tasks[sid]
		k.left = float(k.left) - dt
		if float(k.left) <= 0.0:
			st.tasks.erase(sid)
			lose(st, stations[sid].tile, "late", "Too slow: \"%s\" was done without you." % k.text)
			st.pops[-1].text = "missed"
	st.next = float(st.next) - dt * busy(st) * float(tw(st, "rate", 1.0))
	if st.next <= 0.0:
		st.next = (4.3 if not st.real else 3.8) * (0.75 + 0.5 * rnd(st))
		var free: Array = stations.keys().filter(func(s): return not st.tasks.has(s) and s != st.at)
		if free.size() and st.tasks.size() < MAX_OPEN:
			var sid: String = pick(st, free)
			var tk: Array = pick(st, _pool(st))
			st.tasks[sid] = {"text": tk[0], "skill": tk[1], "left": _patience(st)}
			st.demand = int(st.demand) + 1
			st.ver = int(st.ver) + 1


func card(st: Dictionary) -> Dictionary:
	var sid := str(st.at)
	if sid == "" or not stations.has(sid):
		return {}
	var lab: String = room_label(sid)
	if not st.tasks.has(sid):
		return {"title": lab, "lines": ["Nothing to do here right now.", "Watch for the next ring."], "opts": []}
	var k: Dictionary = st.tasks[sid]
	return {"title": lab + " · a task", "lines": [str(k.text), "Which skill does it use most?"], "cols": 2,
		"opts": SKILLS.map(func(s): return {"t": s[1], "a": s[0]})}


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
	var nm := ""
	for s in SKILLS:
		if s[0] == k.skill:
			nm = s[1]
	if a == k.skill:
		st.named[a] = int(st.named.get(a, 0)) + 1
		win(st, at, "+1 " + nm, "%s: %s" % [nm, WHY[a]])
	else:
		oops(st, at, str(k.skill), "That one is %s. %s" % [nm, WHY[k.skill]])


func best(st: Dictionary) -> Dictionary:
	if st.tasks.is_empty():
		return {}
	var bs := ""
	var low := 1e9
	for sid in st.tasks:   # the task that has waited longest
		var score := float(st.tasks[sid].left) + float(dist(st.me, stations[sid].stand)) * WALK
		if score < low:
			low = score
			bs = sid
	if st.at == bs:
		return {"go": bs, "a": str(st.tasks[bs].skill), "think": 1.4}
	return {"go": bs, "think": 0.4}


func actions(st: Dictionary) -> Array:
	return SKILLS.map(func(s): return s[0]) if st.tasks.has(str(st.at)) else []


func marks(st: Dictionary) -> Array:
	var out := []
	for sid in st.tasks:
		var t: Vector2i = stations[sid].tile
		out.append({"x": t.x, "y": t.y, "bub": "q", "ring": float(st.tasks[sid].left) / _patience(st)})
	return out


func actors(st: Dictionary) -> Array:
	if str(tw(st, "floor", "ward")) == "site":   # the house's owner stands by the door
		return [{"id": 9001, "x": 9, "y": 7, "look": 4242, "bub": "", "ring": -1.0}]
	return []


func pending(st: Dictionary) -> int:
	return st.tasks.size()


func tally(st: Dictionary) -> Array:
	return [["Tasks waiting", str(st.tasks.size())], ["Skills named", str(st.good)], ["Missed", str(int(st.bad) + int(st.lost))]]


func earn_line(st: Dictionary) -> String:
	var bits := []
	for s in SKILLS:
		if int(st.named.get(s[0], 0)) > 0:
			bits.append("%s %d" % [s[1], int(st.named[s[0]])])
	return ("Skills you named: " + ", ".join(bits) + ".") if bits.size() else "Every task used one of the four skills."
