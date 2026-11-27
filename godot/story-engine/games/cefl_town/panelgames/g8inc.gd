# The one-minute games (v1 public/materials/cefl/town/games.js), ported to a T.box panel.
# Model blocks are 1:1: gkRNG/gkStart/gkGain/gkLose/gkTier/gkDraw/gkPlain and the three
# templates (sortRush, spotRush, quickPick). Each panel's data solve is "right"|"second"|"wrong"
# and each returns first|second|later (or "" when the game is leaveable and left).
# Time is in milliseconds, as in v1.
#
# CFG SHAPES (all optional except where noted):
#   GameKit.quick_pick(T, { seed, name, seconds, think, th, scoreWord, how, leave,
#                           make: Callable(r: Dictionary, real: bool) -> { q, opts: Array, ans: int, why } })
#   GameKit.sort_rush(T,   { seed, name, seconds, think, th, win: [ms, ms], how, leave,
#                           bins: [{ id, label }], items: [{ t, bin, why }] })
#   GameKit.spot_rush(T,   { seed, name, seconds, think, th, every: [ms, ms], life: [ms, ms], pBad, how, leave,
#                           cards: [{ t, bad, why, fine }] })
# The games do not record answers: the mission stores the returned tier itself (as these two missions do in m.blitzes / m.sprints).
extends RefCounted

const UI = preload("res://engine/ui/ui.gd")


# ── Model (GAMEKIT MODEL START) ──
static func gkRng(seed: int) -> Dictionary:
	var s := seed & 0xFFFFFFFF
	if s == 0:
		s = 1
	return {"s": s}


static func gkRnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0


static func gkStart(seed: int, mode: String) -> Dictionary:
	return {"r": gkRng(seed), "mode": mode, "real": mode == "real", "t": 0.0, "score": 0, "right": 0, "wrong": 0, "ver": 0, "pops": [], "msg": "", "over": false}


static func gkGain(st: Dictionary, at: String, n := 1) -> void:
	st.score = int(st.score) + n
	st.right = int(st.right) + 1
	(st.pops as Array).append({"pts": n, "at": at})
	st.ver = int(st.ver) + 1


static func gkLose(st: Dictionary, at: String, n := 1) -> void:
	st.score = int(st.score) - n
	st.wrong = int(st.wrong) + 1
	(st.pops as Array).append({"pts": -n, "at": at})
	st.ver = int(st.ver) + 1


static func gkTier(st: Dictionary, th: Array) -> String:
	var t: Array = th[1 if bool(st.real) else 0]
	return "great" if int(st.score) >= int(t[0]) else ("ok" if int(st.score) >= int(t[1]) else "poor")


static func gkGrade(t: String) -> String:
	return "first" if t == "great" else ("second" if t == "ok" else "later")


static func gkDraw(st: Dictionary, list: Array, key: String):
	var b = st.get(key, null)
	if b == null or (b as Array).is_empty():
		b = []
		for i in list.size():
			b.append(i)
		for i in range(b.size() - 1, 0, -1):
			var j := int(gkRnd(st.r) * (i + 1))
			if j > i:
				j = i
			var t = b[i]
			b[i] = b[j]
			b[j] = t
		st[key] = b
	var idx: int = (b as Array).pop_back()
	return list[idx]


static func gkPlain(t) -> String:
	var re := RegEx.new()
	re.compile("<[^>]+>")
	return re.sub(String(t), "", true)


# ── The shared panel runner ──
static func _run(T, cfg: Dictionary, st: Dictionary, draw: Callable, sim: Callable, leave: bool) -> String:
	var done_ref := {}
	var build := func(p: Dictionary, done: Callable) -> void:
		done_ref["done"] = done
		var body: VBoxContainer = p.body
		var foot: HFlowContainer = p.foot
		if str(cfg.get("how", "")) != "":
			body.add_child(T.ui.rich(str(cfg.how)))
		var board: VBoxContainer = T.ui.vbox(8)
		body.add_child(board)
		var clock: Label = T.ui.label("", "Muted")
		body.add_child(clock)
		st["board"] = board
		st["clock"] = clock
		var redraw := func() -> void:
			_clear(board)
			draw.call(st, board, st.get("on_act"))
			var left := maxf(0.0, float(st.secs) - float(st.t))
			clock.text = "%ds left" % int(ceil(left / 1000.0)) if float(st.secs) > 0.0 else ""
		st["redraw"] = redraw
		var finalize := func() -> void:
			if bool(st.get("over", false)):
				return
			st.over = true
			var tm = st.get("timer")
			if tm != null and is_instance_valid(tm):
				(tm as Timer).queue_free()
			done.call(gkGrade(gkTier(st, st.th)))
		st["finalize"] = finalize
		var on_act := func(a: String) -> void:
			if bool(st.get("over", false)):
				return
			(st.act as Callable).call(a)
			if float(st.t) >= float(st.secs):
				finalize.call()
			else:
				(st.redraw as Callable).call()
		st["on_act"] = on_act
		redraw.call()
		if leave:
			foot.add_child(T.ui.button("Leave it for now", false, func():
				st.over = true
				var tm = st.get("timer")
				if tm != null and is_instance_valid(tm):
					(tm as Timer).queue_free()
				done.call("")))
		if str(T.auto) == "":
			var timer := Timer.new()
			timer.wait_time = 0.1
			timer.autostart = true
			timer.timeout.connect(func():
				if bool(st.get("over", false)):
					return
				(st.update as Callable).call(100.0)
				if float(st.t) >= float(st.secs):
					(st.finalize as Callable).call()
				elif int(st.ver) != int(st.get("last_ver", -1)):
					st.last_ver = int(st.ver)
					(st.redraw as Callable).call())
			T.add_child(timer)
			st["timer"] = timer
	var solve := func(how: String) -> void:
		if bool(st.get("over", false)):
			return
		if done_ref.get("done") == null:
			return
		sim.call(st, how)
		st.over = true
		var tm = st.get("timer")
		if tm != null and is_instance_valid(tm):
			(tm as Timer).queue_free()
		done_ref["done"].call(gkGrade(gkTier(st, st.th)))
	return await T.box(str(cfg.get("kind", "one-minute game")), str(cfg.get("name", "One-minute game")), build, solve, str(cfg.get("kicker", "")), true)


static func _clear(c: Node) -> void:
	for ch in c.get_children():
		c.remove_child(ch)
		ch.queue_free()


# ── quickPick ──
static func quick_pick(T, cfg: Dictionary) -> String:
	var st := gkStart(int(cfg.get("seed", 1)), T.mode())
	st.th = cfg.get("th", [[12, 5], [12, 5]])
	st.secs = float(cfg.get("seconds", 60)) * 1000.0
	st.real = T.mode() == "real"
	var lim: Array = cfg.get("limit", [0, 0])
	st.lim = int(lim[1] if bool(st.real) else lim[0])
	st.n = 0
	st["ver"] = 0
	_qp_next(st, cfg)
	st["update"] = func(dt: float) -> void: _qp_update(st, cfg, dt)
	st["act"] = func(a: String) -> void: _qp_act(st, cfg, a)
	var draw := func(s: Dictionary, box: VBoxContainer, on_act: Callable) -> void:
		var q: Dictionary = s.q
		box.add_child(T.ui.label(str(q.q), "Strong"))
		var opts: Array = q.opts
		for i in opts.size():
			var ii := i
			box.add_child(T.ui.button(str(opts[i]), false, func(): on_act.call("o%d" % ii)))
		box.add_child(T.ui.label("%s: %d   ·   Right: %d   ·   Wrong: %d" % [str(cfg.get("scoreWord", "Score")), int(s.score), int(s.right), int(s.wrong)], "Kicker"))
		if str(s.msg) != "":
			box.add_child(T.ui.label(str(s.msg), "Strong"))
	var sim := func(s: Dictionary, how: String) -> void:
		var think := maxf(1.0, float(cfg.get("think", 2600)))
		var ri := 1 if bool(s.real) else 0
		var rights := 0
		var wrongs := 0
		if how == "right":
			rights = int(float(s.secs) / think)
		elif how == "second":
			rights = int(s.th[ri][1]) + 1
		else:
			wrongs = 6
		for _j in rights:
			_qp_act(s, cfg, "o%d" % int(s.q.ans))
		for _j in wrongs:
			var wi := (int(s.q.ans) + 1) % (s.q.opts as Array).size()
			_qp_act(s, cfg, "o%d" % wi)
		s.t = float(s.secs)
	return await _run(T, cfg, st, draw, sim, bool(cfg.get("leave", false)))


static func _qp_next(st: Dictionary, cfg: Dictionary) -> void:
	st.q = cfg.make.call(st.r, bool(st.real))
	st.left = st.lim
	st.n = int(st.n) + 1
	st.ver = int(st.ver) + 1


static func _qp_update(st: Dictionary, cfg: Dictionary, dt: float) -> void:
	st.t = float(st.t) + dt
	if int(st.lim) != 0:
		st.left = float(st.left) - dt
		if float(st.left) <= 0.0:
			gkLose(st, "timer", 1)
			st.msg = "Time! The answer was: " + gkPlain((st.q.opts as Array)[int(st.q.ans)]) + "."
			_qp_next(st, cfg)


static func _qp_act(st: Dictionary, cfg: Dictionary, a: String) -> void:
	var i := -1
	if a.begins_with("o") and a.substr(1).is_valid_int():
		i = int(a.substr(1))
	var opts: Array = st.q.opts
	if i < 0 or i >= opts.size():
		return
	var two := opts.size() == 2
	if i == int(st.q.ans):
		gkGain(st, a)
		st.msg = ""
	else:
		gkLose(st, a, 2 if two else 1)
		st.msg = "Not quite. The answer was: " + gkPlain(opts[int(st.q.ans)]) + "."
		if not bool(st.real) and str(st.q.get("why", "")) != "":
			st.msg = str(st.msg) + " " + str(st.q.why)
	_qp_next(st, cfg)


# ── sortRush ──
static func sort_rush(T, cfg: Dictionary) -> String:
	var st := gkStart(int(cfg.get("seed", 1)), T.mode())
	var bins: Array = cfg.get("bins", [])
	var two := bins.size() == 2
	var pen := 2 if two else 1
	var win: Array = cfg.get("win", [7000, 5000])
	st.th = cfg.get("th", [[16, 6], [16, 6]])
	st.real = T.mode() == "real"
	st.win0 = float(win[1] if bool(st.real) else win[0])
	st.win = float(st.win0)
	st.cur = null
	st.gap = 300.0
	st.n = 0
	st.sorted = 0
	st.late = 0
	st.secs = float(cfg.get("seconds", 45)) * 1000.0
	var label_of := func(id: String) -> String:
		for b in bins:
			if str(b.id) == id:
				return str(b.label)
		return id
	var next := func() -> void:
		st.cur = gkDraw(st, cfg.get("items", []), "bag")
		st.left = float(st.win)
		st.n = int(st.n) + 1
		st.ver = int(st.ver) + 1
	st["update"] = func(dt: float) -> void:
		st.t = float(st.t) + dt
		if st.cur == null:
			st.gap = float(st.gap) - dt
			if float(st.gap) <= 0.0:
				next.call()
			return
		st.left = float(st.left) - dt
		if float(st.left) <= 0.0:
			st.late = int(st.late) + 1
			gkLose(st, "timer", 1)
			st.msg = "Too slow! “" + gkPlain(st.cur.t) + "” goes in " + label_of.call(str(st.cur.bin)) + "."
			st.cur = null
			st.gap = 500.0
	st["act"] = func(a: String) -> void:
		if not a.begins_with("b:") or st.cur == null:
			return
		var bid := a.substr(2)
		var it: Dictionary = st.cur
		if str(it.bin) == bid:
			gkGain(st, a)
			st.sorted = int(st.sorted) + 1
			st.msg = ""
			st.win = maxf(float(st.win0) * 0.6, float(st.win) * 0.96)
		else:
			gkLose(st, a, pen)
			st.msg = "Not quite: “" + gkPlain(it.t) + "” goes in " + label_of.call(str(it.bin)) + "."
			if not bool(st.real) and str(it.get("why", "")) != "":
				st.msg = str(st.msg) + " " + str(it.why)
		st.cur = null
		st.gap = 250.0
	var draw := func(s: Dictionary, box: VBoxContainer, on_act: Callable) -> void:
		if s.cur != null:
			box.add_child(T.ui.label(str(s.cur.t), "Strong"))
		else:
			box.add_child(T.ui.label("Next card…", "Muted"))
		for b in bins:
			var bid := str(b.id)
			box.add_child(T.ui.button(str(b.label), false, func(): on_act.call("b:" + bid)))
		box.add_child(T.ui.label("Sorted: %d   ·   Score: %d   ·   Mistake: %d" % [int(s.sorted), int(s.score), int(s.wrong)], "Kicker"))
		if str(s.msg) != "":
			box.add_child(T.ui.label(str(s.msg), "Strong"))
	var sim := func(s: Dictionary, how: String) -> void:
		var think := maxf(1.0, float(cfg.get("think", 1300)))
		var ri := 1 if bool(s.real) else 0
		var rights := 0
		var wrongs := 0
		if how == "right":
			rights = int(float(s.secs) / think)
		elif how == "second":
			rights = int(s.th[ri][1]) + 1
		else:
			wrongs = 6
		for _j in rights:
			_ensure_card(s)
			if s.cur != null:
				(st.act as Callable).call("b:" + str(s.cur.bin))
		for _j in wrongs:
			_ensure_card(s)
			if s.cur != null:
				var other := str(bins[0].id)
				for b in bins:
					if str(b.id) != str(s.cur.bin):
						other = str(b.id)
						break
				(st.act as Callable).call("b:" + other)
		s.t = float(s.secs)
	return await _run(T, cfg, st, draw, sim, bool(cfg.get("leave", false)))


static func _ensure_card(st: Dictionary) -> void:
	var guard := 0
	while st.cur == null and guard < 200:
		(st.update as Callable).call(100.0)
		guard += 1


# ── spotRush ──
static func spot_rush(T, cfg: Dictionary) -> String:
	var st := gkStart(int(cfg.get("seed", 1)), T.mode())
	st.th = cfg.get("th", [[12, 5], [12, 5]])
	st.real = T.mode() == "real"
	var ev: Array = cfg.get("every", [1400, 1100])
	var lf: Array = cfg.get("life", [4800, 3600])
	st.every = float(ev[1] if bool(st.real) else ev[0])
	st.life = float(lf[1] if bool(st.real) else lf[0])
	st.cells = [null, null, null, null, null, null]
	st.next = 300.0
	st.uid = 0
	st.found = 0
	st.missed = 0
	st.oops = 0
	st.secs = float(cfg.get("seconds", 45)) * 1000.0
	var bads: Array = []
	var fines: Array = []
	for c in cfg.get("cards", []):
		if bool(c.get("bad", false)):
			bads.append(c)
		else:
			fines.append(c)
	var spawn := func() -> void:
		var empty := []
		for i in (st.cells as Array).size():
			if st.cells[i] == null:
				empty.append(i)
		if empty.is_empty():
			return
		var bad := gkRnd(st.r) < float(cfg.get("pBad", 0.45))
		var c = gkDraw(st, bads, "bagB") if bad else gkDraw(st, fines, "bagF")
		var at: int = empty[int(gkRnd(st.r) * empty.size()) % empty.size()]
		st.cells[at] = {"c": c, "life": float(st.life), "max": float(st.life), "id": int(st.uid)}
		st.uid = int(st.uid) + 1
		st.ver = int(st.ver) + 1
	st["update"] = func(dt: float) -> void:
		st.t = float(st.t) + dt
		st.next = float(st.next) - dt
		if float(st.next) <= 0.0:
			spawn.call()
			st.next = float(st.every) * (0.8 + 0.4 * gkRnd(st.r))
		for i in (st.cells as Array).size():
			var x = st.cells[i]
			if x == null:
				continue
			x.life = float(x.life) - dt
			if float(x.life) <= 0.0:
				st.cells[i] = null
				st.ver = int(st.ver) + 1
				if bool(x.c.get("bad", false)):
					st.missed = int(st.missed) + 1
					gkLose(st, "s" + str(i), 1)
					st.msg = "Missed one: " + gkPlain(x.c.t) + "."
					if not bool(st.real) and str(x.c.get("why", "")) != "":
						st.msg = str(st.msg) + " " + str(x.c.why)
	st["act"] = func(a: String) -> void:
		var i := -1
		if a.begins_with("s") and a.substr(1).is_valid_int():
			i = int(a.substr(1))
		if i < 0 or i >= (st.cells as Array).size():
			return
		var x = st.cells[i]
		if x == null:
			return
		st.cells[i] = null
		if bool(x.c.get("bad", false)):
			st.found = int(st.found) + 1
			gkGain(st, a)
			st.msg = ("Good catch: " + str(x.c.why)) if (str(x.c.get("why", "")) != "" and not bool(st.real)) else ""
		else:
			st.oops = int(st.oops) + 1
			gkLose(st, a, 2)
			st.msg = "That one was fine: " + gkPlain(x.c.t) + "."
			if not bool(st.real) and str(x.c.get("fine", "")) != "":
				st.msg = str(st.msg) + " " + str(x.c.fine)
		st.ver = int(st.ver) + 1
	var draw := func(s: Dictionary, box: VBoxContainer, on_act: Callable) -> void:
		var grid := GridContainer.new()
		grid.columns = 3
		grid.add_theme_constant_override("h_separation", 8)
		grid.add_theme_constant_override("v_separation", 8)
		for i in (s.cells as Array).size():
			var ii := i
			var x = s.cells[i]
			var b: Button = T.ui.button(str(x.c.t) if x != null else "…", false, func(): on_act.call("s%d" % ii))
			b.disabled = x == null
			b.custom_minimum_size = Vector2(180, 60)
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			grid.add_child(b)
		box.add_child(grid)
		box.add_child(T.ui.label("Found: %d   ·   Missed: %d   ·   Oops: %d   ·   Score: %d" % [int(s.found), int(s.missed), int(s.oops), int(s.score)], "Kicker"))
		if str(s.msg) != "":
			box.add_child(T.ui.label(str(s.msg), "Strong"))
	var sim := func(s: Dictionary, how: String) -> void:
		var think := maxf(1.0, float(cfg.get("think", 900)))
		var ri := 1 if bool(s.real) else 0
		var want_good := how == "right"
		var stop_at := -1
		if how == "second":
			stop_at = int(s.th[ri][1]) + 1
		elif how == "wrong":
			stop_at = 0
		var guard := 0
		while float(s.t) < float(s.secs) and guard < 2000:
			guard += 1
			(st.update as Callable).call(think * 0.5)
			(st.update as Callable).call(think * 0.5)
			if want_good or (stop_at > 0 and int(s.score) < stop_at):
				var bidx := _best_bad(s)
				if bidx >= 0:
					(st.act as Callable).call("s%d" % bidx)
			elif how == "wrong":
				var fidx := _first_fine(s)
				if fidx >= 0:
					(st.act as Callable).call("s%d" % fidx)
		s.t = float(s.secs)
	return await _run(T, cfg, st, draw, sim, bool(cfg.get("leave", false)))


static func _best_bad(st: Dictionary) -> int:
	var best := -1
	var lo := 1e9
	for i in (st.cells as Array).size():
		var x = st.cells[i]
		if x != null and bool(x.c.get("bad", false)) and float(x.life) < lo:
			lo = float(x.life)
			best = i
	return best


static func _first_fine(st: Dictionary) -> int:
	for i in (st.cells as Array).size():
		var x = st.cells[i]
		if x != null and not bool(x.c.get("bad", false)):
			return i
	return -1
