# The one-minute games for CEFL Town v2 missions (v1's public/materials/cefl/town/games.js): three templates a mission fills with its
# own content, each a T.box panel whose solve(how) plays it and resolves the pay rule's grade: "first" | "second" | "later"
# (or "" when a help request is left for now). The models are ported 1:1 from GAMEKIT (same make/update/act/best/tier, same th,
# timers and points), so the scripted player and a careful student land where v1's bots did.
#
#   sort_rush(T, cfg)   cfg = { id, name, how, switch, bins: [{id,label,icon}], items: [{t,icon,bin,why}], win: [g_ms,r_ms],
#                       think, th: [[g,o],[g,o]], seconds (60), leave, scoreWord }
#   spot_rush(T, cfg)   cfg = { id, name, how, cards: [{t,icon,bad,why,fine}], pBad, every: [g,r], life: [g,r], think, th, seconds, leave, scoreWord }
#   quick_pick(T, cfg)  cfg = { id, name, how, make: Callable(rng, real) → {q,icon,opts:[text],ans,why}, limit: [g,r], think, th, seconds, leave, scoreWord }
#
# Time is in seconds here (v1's milliseconds ÷ 1000); points and thresholds are unchanged. A human plays in real time (the clock
# drives update()); the test player fast-forwards the same model with solve(how). Both end the same way and grade with the same th.
extends RefCounted


# ── The model's shared bits (v1's gkRNG, gkDraw, gkGain, gkLose, gkTier) ──
static func rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0


static func draw(st: Dictionary, list: Array, key: String):
	var b = st.get(key)
	if b == null or (b as Array).is_empty():
		b = []
		for i in list.size():
			b.append(i)
		for i in range(b.size() - 1, 0, -1):
			var j: int = int(rnd(st.r) * (i + 1))
			var t = b[i]
			b[i] = b[j]
			b[j] = t
		st[key] = b
	return list[b.pop_back()]


static func gain(st: Dictionary, at: String, n := 1) -> void:
	st.score = int(st.score) + n
	st.right = int(st.right) + 1
	st.pops.append({"pts": n, "at": at})
	st.ver = int(st.ver) + 1


static func lose(st: Dictionary, at: String, n := 1) -> void:
	st.score = int(st.score) - n
	st.wrong = int(st.wrong) + 1
	st.pops.append({"pts": -n, "at": at})
	st.ver = int(st.ver) + 1


static func base(seed: int, real: bool) -> Dictionary:
	return {"r": {"s": (seed & 0xFFFFFFFF) if seed != 0 else 1}, "real": real, "t": 0.0, "score": 0, "right": 0, "wrong": 0,
		"ver": 0, "pops": [], "msg": "", "over": false, "ended": false}


## v1's gkTier: score against th [great, ok] for the mode.
static func grade(st: Dictionary) -> String:
	var th: Array = st.th
	var t: Array = th[1] if st.real else th[0]
	var score := int(st.score)
	if score >= int(t[0]):
		return "first"
	if score >= int(t[1]):
		return "second"
	return "later"


static func label_of(bins: Array, id: String) -> String:
	for b in bins:
		if str(b.id) == id:
			return str(b.label)
	return id


static func plain(t) -> String:
	return str(t)


## The colour for a current score (great/steady/rough), so the panel reads at a glance.
static func _tone(st: Dictionary) -> String:
	return grade(st)


# ── sortRush (v1's GAMEKIT.sortRush) ──
static func sort_rush(T, cfg: Dictionary) -> String:
	var bins: Array = cfg.bins
	var two: bool = bins.size() == 2
	var pen: int = 2 if two else 1
	var W: Array = cfg.get("win", [7000, 5000])
	var st := base(int(cfg.get("seed", 1)), T.mode() == "real")
	st.th = cfg.get("th", [[16, 6], [16, 6]])
	st.total = float(cfg.get("seconds", 60))
	st.win0 = float(W[1] if st.real else W[0]) / 1000.0
	st.win = st.win0
	st.cur = null
	st.gap = 0.3
	st.n = 0
	st.sorted = 0
	st.late = 0
	var next := func() -> void:
		st.cur = draw(st, cfg.items, "bag")
		st.left = st.win
		st.n = int(st.n) + 1
		st.ver = int(st.ver) + 1
	var update := func(dt: float) -> void:
		st.t = float(st.t) + dt
		if float(st.t) >= float(st.total):
			st.over = true
			return
		if st.cur == null:
			st.gap = float(st.gap) - dt
			if float(st.gap) <= 0.0:
				next.call()
			return
		st.left = float(st.left) - dt
		if float(st.left) <= 0.0:
			st.late = int(st.late) + 1
			lose(st, "timer", 1)
			st.msg = "Too slow! “%s” goes in %s." % [plain(st.cur.t), label_of(bins, st.cur.bin)]
			st.cur = null
			st.gap = 0.5
			st.ver = int(st.ver) + 1
	var act := func(a: String) -> void:
		if st.cur == null or not a.begins_with("b:"):
			return
		var it: Dictionary = st.cur
		var bid := a.substr(2)
		if str(it.bin) == bid:
			gain(st, a)
			st.sorted = int(st.sorted) + 1
			st.msg = ""
			st.win = maxf(float(st.win0) * 0.6, float(st.win) * 0.96)
		else:
			lose(st, a, pen)
			st.msg = "Not quite: “%s” goes in %s.%s" % [plain(it.t), label_of(bins, it.bin), ("" if st.real else " " + str(it.get("why", "")))]
		st.cur = null
		st.gap = 0.25
		st.ver = int(st.ver) + 1
	var auto := func(how: String) -> String:
		if st.cur == null:
			return ""
		if how == "second" and not bool(st.get("made_wrong", false)):
			st.made_wrong = true
			return "b:" + _wrong_bin(bins, st.cur.bin)
		if how == "wrong":
			return "b:" + _wrong_bin(bins, st.cur.bin)
		return "b:" + str(st.cur.bin)
	_run(T, st, cfg, update, act, auto)
	# ── build / solve ──
	var st_ui := {"card": null, "bar": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		st.done = done
		var body: VBoxContainer = p.body
		if str(cfg.get("how", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(cfg.how))))
		var card: RichTextLabel = T.ui.rich("")
		card.custom_minimum_size = Vector2(0, 64)
		body.add_child(card)
		st_ui.card = card
		var bar := ProgressBar.new()
		bar.max_value = 1.0
		bar.show_percentage = false
		bar.custom_minimum_size = Vector2(0, 14)
		body.add_child(bar)
		st_ui.bar = bar
		var row: HFlowContainer = HFlowContainer.new()
		row.add_theme_constant_override("h_separation", 8)
		for b in bins:
			var bid: String = str(b.id)
			row.add_child(T.ui.button(str(b.label), false, func(): act.call("b:" + bid)))
		body.add_child(row)
		st.refresh = func() -> void:
			card.text = str(st.cur.t) if st.cur != null else "Next card…"
			bar.value = clampf(float(st.left) / maxf(0.001, float(st.win)), 0.0, 1.0) if st.cur != null else 0.0
		st.refresh.call()
		if cfg.get("leave", false):
			p.foot.add_child(T.ui.button("Leave it for now", false, func(): done.call("")))
		_start_clock(T, st)
	var solve := func(how: String) -> void:
		if st.ended:
			return
		_fast_forward(st, how, 0.05)
		st.ended = true
		st.done.call(grade(st))
	return await T.box(str(cfg.get("kind", "sortRush")), str(cfg.name), build, solve, str(cfg.get("kicker", "")), true)


static func _wrong_bin(bins: Array, right: String) -> String:
	for b in bins:
		if str(b.id) != right:
			return str(b.id)
	return right


# ── spotRush (v1's GAMEKIT.spotRush) ──
static func spot_rush(T, cfg: Dictionary) -> String:
	var bads: Array = cfg.cards.filter(func(c): return bool(c.get("bad", false)))
	var fines: Array = cfg.cards.filter(func(c): return not bool(c.get("bad", false)))
	var EV: Array = cfg.get("every", [1400, 1100])
	var LF: Array = cfg.get("life", [4800, 3600])
	var st := base(int(cfg.get("seed", 1)), T.mode() == "real")
	st.th = cfg.get("th", [[12, 5], [12, 5]])
	st.total = float(cfg.get("seconds", 60))
	st.cells = [null, null, null, null, null, null]
	st.every = float(EV[1] if st.real else EV[0]) / 1000.0
	st.life = float(LF[1] if st.real else LF[0]) / 1000.0
	st.next = 0.3
	st.uid = 0
	st.found = 0
	st.missed = 0
	st.oops = 0
	var spawn := func() -> void:
		var empty := []
		for i in 6:
			if st.cells[i] == null:
				empty.append(i)
		if empty.is_empty():
			return
		var bad: bool = rnd(st.r) < float(cfg.get("pBad", 0.45))
		var c = draw(st, bads, "bagB") if bad else draw(st, fines, "bagF")
		var at: int = empty[int(rnd(st.r) * empty.size())]
		st.cells[at] = {"c": c, "life": st.life, "max": st.life, "id": st.uid}
		st.uid = int(st.uid) + 1
		st.ver = int(st.ver) + 1
	var update := func(dt: float) -> void:
		st.t = float(st.t) + dt
		if float(st.t) >= float(st.total):
			st.over = true
			return
		st.next = float(st.next) - dt
		if float(st.next) <= 0.0:
			spawn.call()
			st.next = float(st.every) * (0.8 + 0.4 * rnd(st.r))
		for i in 6:
			var x = st.cells[i]
			if x == null:
				continue
			x.life = float(x.life) - dt
			if float(x.life) <= 0.0:
				st.cells[i] = null
				st.ver = int(st.ver) + 1
				if bool(x.c.get("bad", false)):
					st.missed = int(st.missed) + 1
					lose(st, "s" + str(i), 1)
					st.msg = "Missed one: %s.%s" % [plain(x.c.t), ("" if st.real else " " + str(x.c.get("why", "")))]
	var act := func(a: String) -> void:
		if not a.begins_with("s") or not a.substr(1).is_valid_int():
			return
		var i: int = int(a.substr(1))
		if i < 0 or i >= 6:
			return
		var x = st.cells[i]
		if x == null:
			return
		st.cells[i] = null
		if bool(x.c.get("bad", false)):
			st.found = int(st.found) + 1
			gain(st, a)
			st.msg = ("" if st.real else ("Good catch: " + str(x.c.get("why", ""))))
		else:
			st.oops = int(st.oops) + 1
			lose(st, a, 2)
			st.msg = "That one was fine: %s.%s" % [plain(x.c.t), ("" if st.real else " " + str(x.c.get("fine", "")))]
		st.ver = int(st.ver) + 1
	var best_i := func() -> int:
		var b := -1
		var lo := 1e9
		for i in 6:
			var x = st.cells[i]
			if x != null and bool(x.c.get("bad", false)) and float(x.life) < lo:
				lo = float(x.life)
				b = i
		return b
	var fine_i := func() -> int:
		for i in 6:
			var x = st.cells[i]
			if x != null and not bool(x.c.get("bad", false)):
				return i
		return -1
	var auto := func(how: String) -> String:
		if how == "wrong":
			var f: int = fine_i.call()
			return "s" + str(f) if f >= 0 else ""
		var b: int = best_i.call()
		if b < 0:
			return ""
		if how == "second" and not bool(st.get("made_wrong", false)):
			st.made_wrong = true
			var g: int = fine_i.call()
			if g >= 0:
				return "s" + str(g)
		return "s" + str(b)
	_run(T, st, cfg, update, act, auto)
	var st_ui := {"grid": null, "btns": []}
	var build := func(p: Dictionary, done: Callable) -> void:
		st.done = done
		var body: VBoxContainer = p.body
		if str(cfg.get("how", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(cfg.how))))
		var g := GridContainer.new()
		g.columns = 3
		g.add_theme_constant_override("h_separation", 10)
		g.add_theme_constant_override("v_separation", 10)
		for i in 6:
			var ii: int = i
			var b := Button.new()
			b.custom_minimum_size = Vector2(180, 76)
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.pressed.connect(func(): act.call("s" + str(ii)))
			g.add_child(b)
			st_ui.btns.append(b)
		body.add_child(g)
		st_ui.grid = g
		st.refresh = func() -> void:
			for i in 6:
				var x = st.cells[i]
				var b: Button = st_ui.btns[i]
				b.text = ("%s %s" % [str(x.c.get("icon", "")), str(x.c.t)]) if x != null else "·"
				b.disabled = x == null
		st.refresh.call()
		if cfg.get("leave", false):
			p.foot.add_child(T.ui.button("Leave it for now", false, func(): done.call("")))
		_start_clock(T, st)
	var solve := func(how: String) -> void:
		if st.ended:
			return
		_fast_forward(st, how, 0.05)
		st.ended = true
		st.done.call(grade(st))
	return await T.box(str(cfg.get("kind", "spotRush")), str(cfg.name), build, solve, str(cfg.get("kicker", "")), true)


# ── quickPick (v1's GAMEKIT.quickPick) ──
static func quick_pick(T, cfg: Dictionary) -> String:
	var LIM: Array = cfg.get("limit", [0, 0])
	var st := base(int(cfg.get("seed", 1)), T.mode() == "real")
	st.th = cfg.get("th", [[12, 5], [12, 5]])
	st.total = float(cfg.get("seconds", 60))
	st.lim = float(LIM[1] if st.real else LIM[0]) / 1000.0
	st.n = 0
	var next := func() -> void:
		st.q = cfg.make.call(st.r, st.real)
		st.left = st.lim
		st.n = int(st.n) + 1
		st.ver = int(st.ver) + 1
	var update := func(dt: float) -> void:
		st.t = float(st.t) + dt
		if float(st.t) >= float(st.total):
			st.over = true
			return
		if float(st.lim) > 0.0:
			st.left = float(st.left) - dt
			if float(st.left) <= 0.0:
				lose(st, "timer", 1)
				st.msg = "Time! The answer was: %s." % plain(st.q.opts[int(st.q.ans)])
				next.call()
	var act := func(a: String) -> void:
		if not a.begins_with("o") or not a.substr(1).is_valid_int():
			return
		var i: int = int(a.substr(1))
		if i < 0 or i >= (st.q.opts as Array).size():
			return
		var two: bool = (st.q.opts as Array).size() == 2
		if i == int(st.q.ans):
			gain(st, a)
			st.msg = ""
		else:
			lose(st, a, 2 if two else 1)
			st.msg = "Not quite. The answer was: %s.%s" % [plain(st.q.opts[int(st.q.ans)]), ("" if st.real else " " + str(st.q.get("why", "")))]
		next.call()
	var auto := func(how: String) -> String:
		var ans: int = int(st.q.ans)
		if how == "wrong" or (how == "second" and not bool(st.get("made_wrong", false))):
			if how == "second":
				st.made_wrong = true
			for i in (st.q.opts as Array).size():
				if i != ans:
					return "o" + str(i)
			return "o" + str(ans)
		return "o" + str(ans)
	next.call()
	_run(T, st, cfg, update, act, auto)
	var st_ui := {"q": null, "btns": []}
	var build := func(p: Dictionary, done: Callable) -> void:
		st.done = done
		var body: VBoxContainer = p.body
		if str(cfg.get("how", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(cfg.how))))
		var q: RichTextLabel = T.ui.rich("")
		q.custom_minimum_size = Vector2(0, 72)
		body.add_child(q)
		st_ui.q = q
		var col: VBoxContainer = T.ui.vbox(6)
		for i in 4:
			var ii: int = i
			var b := Button.new()
			b.custom_minimum_size = Vector2(0, 48)
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.pressed.connect(func(): act.call("o" + str(ii)))
			col.add_child(b)
			st_ui.btns.append(b)
		body.add_child(col)
		st.refresh = func() -> void:
			q.text = str(st.q.get("q", ""))
			var opts: Array = st.q.opts
			for i in 4:
				var b: Button = st_ui.btns[i]
				b.visible = i < opts.size()
				if i < opts.size():
					b.text = str(opts[i])
		st.refresh.call()
		if cfg.get("leave", false):
			p.foot.add_child(T.ui.button("Leave it for now", false, func(): done.call("")))
		_start_clock(T, st)
	var solve := func(how: String) -> void:
		if st.ended:
			return
		_fast_forward(st, how, 0.05)
		st.ended = true
		st.done.call(grade(st))
	return await T.box(str(cfg.get("kind", "quickPick")), str(cfg.name), build, solve, str(cfg.get("kicker", "")), true)


# ── The two ways to run the model: real time for a student, fast-forward for the test player ──
static func _run(_T, st: Dictionary, cfg: Dictionary, update: Callable, act: Callable, auto: Callable) -> void:
	st.update_fn = update
	st.act_fn = act
	st.auto_fn = auto


## The human's clock: real time drives update(); the panel refreshes; the game ends at the bell. (The test player skips this.)
static func _start_clock(T, st: Dictionary) -> void:
	if T.auto != "":
		return
	_clock(T, st)


static func _clock(T, st: Dictionary) -> void:
	var last := Time.get_ticks_msec()
	while not bool(st.over) and not bool(st.ended):
		await T.get_tree().process_frame
		var now := Time.get_ticks_msec()
		var dt := float(now - last) / 1000.0
		last = now
		dt = minf(dt, 0.25)
		st.update_fn.call(dt)
		if st.has("refresh"):
			st.refresh.call()
	if not bool(st.ended):
		st.ended = true
		st.done.call(grade(st))


## The test player: play the model to the bell at a fixed step, applying the strategy (right / one wrong / all wrong).
static func _fast_forward(st: Dictionary, how: String, dt: float) -> void:
	var guard := 0
	while not bool(st.over) and guard < 400000:
		guard += 1
		var a: String = str(st.auto_fn.call(how))
		if a != "":
			st.act_fn.call(a)
		st.update_fn.call(dt)
