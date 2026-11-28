# CEFL Town's shared quiz floor: questions pop up at stations around a work room, each with a patience ring.
# Walk to a station and its card asks the question; press the right answer. Right: +1. Wrong: the card gives the
# answer and why (a point lost). Left too long: the question is missed. The floor never changes the mission's goal;
# the result is reported, and as a help request it pays on the pay rule. Subclasses set the room, props, twists,
# tips and question(). The Grade 8 quiz floors (Blitz, Sprint, Prereq Quiz, Mindset Flip) extend it, and Grade 9's
# Pitch It will extend it too.
extends "res://games/payday/jobs/job.gd"

var ask := "Pick the right answer."
var score_word := "Right"
var patience := [20.0, 15.0]      # seconds a question waits, Gentle and Real
var gap := [5.0, 4.5]             # seconds between questions, Gentle and Real
const MAX_OPEN := 3


func _init() -> void:
	th = {"gentle": [0.86, 0.75, 0.6, 0.45], "real": [0.86, 0.72, 0.6, 0.45]}
	controls = ["A question pops up at a station: walk to it (Space or a tap).",
		"Press the right answer.",
		"A wrong answer or a question left waiting costs a point."]


## The subclass's question for the next station: { q, opts (3 strings), ans (index), why (may be "") }.
func question(_st: Dictionary) -> Dictionary:
	return {}


## Switches the floor to task-count mode: n questions, no clock, graded on accuracy (a ★ every 3 right in a row).
func use_tasks(n: int) -> void:
	tasks = n
	controls = ["A question pops up at a station: walk to it (Space or a tap).",
		"Press the right answer. Take your time: there is no clock.",
		"Answer %d questions. Accuracy counts, not speed: 3 right in a row earns a ★." % n]


func setup(st: Dictionary) -> void:
	st.tasks = {}            # station id → { q, opts, ans, why, left }
	st.next = 1.0


func _patience(st: Dictionary) -> float:
	return float(patience[1] if st.real else patience[0])


func _gap(st: Dictionary) -> float:
	return float(gap[1] if st.real else gap[0])


func tick(st: Dictionary, dt: float) -> void:
	if timed(st):
		for sid in st.tasks.keys():
			var k: Dictionary = st.tasks[sid]
			k.left = float(k.left) - dt
			if float(k.left) <= 0.0:
				st.tasks.erase(sid)
				lose(st, stations[sid].tile, "late", "Too slow: nobody answered \"" + str(k.q) + "\".")
				st.pops[-1].text = "missed"
	st.next = float(st.next) - dt * busy(st) * float(tw(st, "rate", 1.0))
	if st.next <= 0.0:
		st.next = _gap(st) * (0.75 + 0.5 * rnd(st))
		var free: Array = stations.keys().filter(func(s): return not st.tasks.has(s) and s != st.at)
		var room: bool = timed(st) or int(st.demand) < int(st.goal)
		if room and free.size() and st.tasks.size() < MAX_OPEN:
			var sid: String = pick(st, free)
			var q: Dictionary = question(st)
			st.tasks[sid] = {"q": str(q.get("q", "")), "opts": (q.get("opts", []) as Array).duplicate(),
				"ans": int(q.get("ans", 0)), "why": str(q.get("why", "")), "left": _patience(st)}
			st.demand = int(st.demand) + 1
			st.ver = int(st.ver) + 1


func card(st: Dictionary) -> Dictionary:
	var sid := str(st.at)
	if sid == "" or not stations.has(sid):
		return {}
	var lab: String = room_label(sid)
	if not st.tasks.has(sid):
		return {"title": lab, "lines": ["Nothing to do here right now.", "Watch for the next ? bubble." if not timed(st) else "Watch for the next ring."], "opts": []}
	var k: Dictionary = st.tasks[sid]
	var opts := []
	for i in (k.opts as Array).size():
		opts.append({"t": str(k.opts[i]), "a": str(i)})
	return {"title": lab + " · a question", "lines": [str(k.q), ask], "cols": 1, "opts": opts}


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
	var ans := int(k.ans)
	var opts: Array = k.opts
	var why := str(k.why)
	if a == str(ans):
		win(st, at, "+1", why if why != "" else "Right: " + str(opts[ans]) + ".")
	else:
		oops(st, at, "wrong", "The answer: " + str(opts[ans]) + "." + (" " + why if why != "" else ""))


func best(st: Dictionary) -> Dictionary:
	if st.tasks.is_empty():
		return {}
	var bs := ""
	var low := 1e9
	for sid in st.tasks:   # the question that has waited longest
		var score := float(st.tasks[sid].left) + float(dist(st.me, stations[sid].stand)) * WALK
		if score < low:
			low = score
			bs = sid
	if st.at == bs:
		return {"go": bs, "a": str(st.tasks[bs].ans), "think": 2.0}
	return {"go": bs, "think": 0.4}


func actions(st: Dictionary) -> Array:
	return ["0", "1", "2"] if st.tasks.has(str(st.at)) else []


func marks(st: Dictionary) -> Array:
	var out := []
	for sid in st.tasks:
		var t: Vector2i = stations[sid].tile
		out.append({"x": t.x, "y": t.y, "bub": "q", "ring": -1.0 if not timed(st) else float(st.tasks[sid].left) / _patience(st)})
	return out


func pending(st: Dictionary) -> int:
	return st.tasks.size()


func tally(st: Dictionary) -> Array:
	if not timed(st):
		return [[score_word, str(st.good)], ["Missed", str(int(st.bad) + int(st.lost))]]   # the top bar adds Task n of N and ★
	return [["Questions waiting", str(st.tasks.size())], [score_word, str(st.good)], ["Missed", str(int(st.bad) + int(st.lost))]]


func earn_line(st: Dictionary) -> String:
	return "%d right out of %d asked." % [int(st.good), int(st.demand)]
