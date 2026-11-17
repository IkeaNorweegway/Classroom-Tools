# The one-minute games of v1's town/games.js (sortRush, spotRush, quickPick), as T.box panels on the CEFL Town v2 engine.
# Each returns the pay rule's grade: "first" | "second" | "later", or "" when a help request is left for now.
# Model (ported 1:1 from GAMEKIT): a right card is +1; a wrong pick is −2 with two bins and −1 with three or more; a problem missed
# in spotRush is −1; tapping a fine card is −2. The tier is great / ok / poor by the mission's cfg.th for the mode, then great →
# "first", ok → "second", poor → "later".
#
# v1's games run in real time for a minute, drawing from a shuffled bag until the clock runs out. v2 panels are turn-based (the
# engine's T.box has no per-frame hook), so a game plays a fixed number of cards (cfg.rounds, at least two passes over the items) and
# the "ran out of time" penalty is not applied. Every card, bin, answer and why line is the same; the thresholds are kept.
#
#   GameKit.sort_rush(T, cfg)   cfg = { id, name, bins: [{ id, label }], items: [{ t, bin, why }], th, rounds, seed, how, leave, out }
#   GameKit.spot_rush(T, cfg)   cfg = { id, name, cards: [{ t, bad, why, fine }], th, cols, seed, how, leave, out }
#   GameKit.quick_pick(T, cfg)  cfg = { id, name, make: Callable(r, real) → { q, opts, ans, why }, th, rounds, seed, how, leave, out }
# cfg.out (a Dictionary) is filled with the game's result: tier ("great"/"ok"/"poor"), score, and the counts.
extends RefCounted

const UI = preload("res://engine/ui/ui.gd")


static func _rng(seed: int) -> Dictionary:
	return {"s": (seed & 0xFFFFFFFF) if seed != 0 else 1}


static func _rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0


static func _shuffle(a: Array, r: Dictionary) -> void:
	var i := a.size() - 1
	while i > 0:
		var j := int(_rnd(r) * (i + 1))
		var t = a[i]
		a[i] = a[j]
		a[j] = t
		i -= 1


static func _game_tier(score: int, th: Array, mode: String) -> String:
	var t: Array = th[1 if mode == "real" else 0]
	return "great" if score >= int(t[0]) else ("ok" if score >= int(t[1]) else "poor")


static func _pay(tier: String) -> String:
	return {"great": "first", "ok": "second", "poor": "later"}.get(tier, "later")


static func _col(l: Control, c: Color) -> void:
	l.add_theme_color_override("font_color", c)
	l.add_theme_color_override("default_color", c)


static func _wrong_bin(bins: Array, ans: String) -> String:
	for b in bins:
		if str(b.id) != ans:
			return str(b.id)
	return ans


static func _bin_label(bins: Array, id: String) -> String:
	for b in bins:
		if str(b.id) == id:
			return str(b.label)
	return id


static func _put_out(cfg: Dictionary, vals: Dictionary) -> void:
	if cfg.get("out") is Dictionary:
		var out: Dictionary = cfg.out
		for k in vals:
			out[k] = vals[k]


# ── sortRush: one card at a time; tap the group it belongs in ──
static func sort_rush(T, cfg: Dictionary) -> String:
	var items: Array = cfg.items
	var bins: Array = cfg.bins
	var pen := 2 if bins.size() == 2 else 1
	var th: Array = cfg.get("th", [[15, 6], [15, 6]])
	var rounds: int = int(cfg.get("rounds", maxi(24, items.size() * 2)))
	var st := {"score": 0, "right": 0, "wrong": 0, "late": 0, "sorted": 0, "shown": 0, "cur": null, "bag": [],
		"done": false, "card": null, "prog": null, "fb": null, "score_label": null, "done_cb": Callable(),
		"r": _rng(int(cfg.get("seed", 1)))}
	var draw_card := func():
		if int(st.shown) >= rounds:
			st.finish.call()
			return
		if (st.bag as Array).is_empty():
			for i in items.size():
				st.bag.append(i)
			_shuffle(st.bag, st.r)
		st.cur = items[int(st.bag.pop_back())]
		st.shown = int(st.shown) + 1
		if st.card != null:
			st.card.text = str(st.cur.t)
		if st.prog != null:
			st.prog.text = "Card %d of %d   ·   Score %d" % [int(st.shown), rounds, int(st.score)]
	var answer := func(bin_id: String):
		if st.done or st.cur == null:
			return
		var it: Dictionary = st.cur
		if str(it.bin) == bin_id:
			st.score = int(st.score) + 1
			st.right = int(st.right) + 1
			st.sorted = int(st.sorted) + 1
			st.fb.text = ""
		else:
			st.score = int(st.score) - pen
			st.wrong = int(st.wrong) + 1
			st.fb.text = "Not quite: “%s” goes in %s.%s" % [str(it.t), _bin_label(bins, str(it.bin)), (" " + str(it.get("why", ""))) if str(it.get("why", "")) != "" else ""]
			_col(st.fb, UI.BAD)
		if st.score_label != null:
			st.score_label.text = "Score: %d" % int(st.score)
		draw_card.call()
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(cfg.get("how", "A card shows up. Tap the group it belongs in.")))))
		st.prog = T.ui.label("", "Muted")
		body.add_child(st.prog)
		st.card = T.ui.label("", "Strong")
		body.add_child(st.card)
		var flow := HFlowContainer.new()
		flow.add_theme_constant_override("h_separation", 10)
		flow.add_theme_constant_override("v_separation", 10)
		for b in bins:
			var btn: Button = T.ui.button(str(b.label))
			btn.custom_minimum_size = Vector2(150, 52)
			var bid: String = str(b.id)
			btn.pressed.connect(func(): answer.call(bid))
			flow.add_child(btn)
		body.add_child(flow)
		st.fb = T.ui.label("", "Strong")
		body.add_child(st.fb)
		st.score_label = T.ui.label("", "Strong")
		body.add_child(st.score_label)
		st.done_cb = done
		if cfg.get("leave", false):
			p.foot.add_child(T.ui.button("Leave it for now", false, func(): done.call("")))
		st.finish = func():
			if st.done:
				return
			st.done = true
			var gt := _game_tier(int(st.score), th, T.mode())
			_put_out(cfg, {"tier": gt, "score": int(st.score), "right": int(st.right), "wrong": int(st.wrong), "late": int(st.late), "sorted": int(st.sorted)})
			st.done_cb.call(_pay(gt))
		draw_card.call()
	var solve := func(how: String) -> void:
		if st.done:
			return
		var guard := 0
		while not st.done and int(st.shown) < rounds and guard < rounds + 5:
			guard += 1
			if st.cur == null:
				draw_card.call()
				if st.done:
					break
			var it: Dictionary = st.cur
			if how == "right":
				answer.call(str(it.bin))
			elif how == "second":
				if int(st.score) >= int(th[1 if T.mode() == "real" else 0][1]) + 2:
					st.finish.call()
					break
				answer.call(str(it.bin))
			else:
				answer.call(_wrong_bin(bins, str(it.bin)))
		if not st.done:
			st.finish.call()
	return await T.box(str(cfg.get("kind", "sortRush")), str(cfg.name), build, solve, str(cfg.get("kicker", "")), true)


# ── spotRush: tap the problems, leave the fine cards alone ──
static func spot_rush(T, cfg: Dictionary) -> String:
	var cards: Array = cfg.cards
	var th: Array = cfg.get("th", [[12, 5], [12, 5]])
	var st := {"found": 0, "missed": 0, "oops": 0, "score": 0, "done": false, "on": {}, "btn": {},
		"done_cb": Callable(), "r": _rng(int(cfg.get("seed", 1))), "fb": null}
	var order := []
	for i in cards.size():
		order.append(i)
	_shuffle(order, st.r)
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(cfg.get("how", "Tap the cards that are a problem. Leave the fine ones alone.")))))
		body.add_child(T.ui.label(str(cfg.get("find", "Tap the problems.")), "Strong"))
		var g := GridContainer.new()
		g.columns = int(cfg.get("cols", 3))
		g.add_theme_constant_override("h_separation", 8)
		g.add_theme_constant_override("v_separation", 8)
		for i in order:
			var c: Dictionary = cards[int(i)]
			var b := Button.new()
			b.toggle_mode = true
			b.text = str(c.t)
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.custom_minimum_size = Vector2(180, 64)
			var key := int(i)
			b.toggled.connect(func(on): st.on[key] = on)
			g.add_child(b)
			st.btn[key] = b
		body.add_child(g)
		st.fb = T.ui.label("", "Strong")
		body.add_child(st.fb)
		st.done_cb = done
		var check: Button = T.ui.button("Check", true)
		p.foot.add_child(check)
		st.finish = func():
			if st.done:
				return
			st.done = true
			for i in order:
				var c: Dictionary = cards[int(i)]
				var on := bool(st.on.get(int(i), false))
				if bool(c.get("bad", false)) and on:
					st.found = int(st.found) + 1
				elif bool(c.get("bad", false)) and not on:
					st.missed = int(st.missed) + 1
				elif not bool(c.get("bad", false)) and on:
					st.oops = int(st.oops) + 1
			st.score = int(st.found) - 2 * int(st.oops) - int(st.missed)
			var gt := _game_tier(int(st.score), th, T.mode())
			_put_out(cfg, {"tier": gt, "score": int(st.score), "found": int(st.found), "missed": int(st.missed), "oops": int(st.oops)})
			st.done_cb.call(_pay(gt))
		check.pressed.connect(func(): st.finish.call())
	var solve := func(how: String) -> void:
		if st.done:
			return
		var skipped := false
		for i in order:
			var c: Dictionary = cards[int(i)]
			var bad := bool(c.get("bad", false))
			var want := bad if how != "wrong" else not bad
			if how == "second" and bad and not skipped:
				want = false
				skipped = true
			st.btn[int(i)].button_pressed = want
		st.finish.call()
	return await T.box(str(cfg.get("kind", "spotRush")), str(cfg.name), build, solve, str(cfg.get("kicker", "")), true)


# ── quickPick: a quick question with 2–4 answers ──
static func quick_pick(T, cfg: Dictionary) -> String:
	var th: Array = cfg.get("th", [[12, 5], [12, 5]])
	var rounds: int = int(cfg.get("rounds", 12))
	var st := {"score": 0, "right": 0, "wrong": 0, "n": 0, "cur": null, "done": false,
		"done_cb": Callable(), "r": _rng(int(cfg.get("seed", 1))), "q": null, "fb": null, "score_label": null, "btns": []}
	var next := func():
		if int(st.n) >= rounds:
			st.finish.call()
			return
		st.n = int(st.n) + 1
		st.cur = cfg.make.call(st.r, T.mode() == "real")
		if st.q != null:
			st.q.text = str(st.cur.q)
		for i in (st.btns as Array).size():
			var b: Button = st.btns[i]
			b.visible = i < (st.cur.opts as Array).size()
			if b.visible:
				b.text = str(st.cur.opts[i])
	var answer := func(idx: int):
		if st.done or st.cur == null:
			return
		var two := (st.cur.opts as Array).size() == 2
		if idx == int(st.cur.ans):
			st.score = int(st.score) + 1
			st.right = int(st.right) + 1
			st.fb.text = ""
		else:
			st.score = int(st.score) - (2 if two else 1)
			st.wrong = int(st.wrong) + 1
			st.fb.text = "Not quite. The answer was: %s.%s" % [str(st.cur.opts[int(st.cur.ans)]), (" " + str(st.cur.get("why", ""))) if str(st.cur.get("why", "")) != "" else ""]
			_col(st.fb, UI.BAD)
		if st.score_label != null:
			st.score_label.text = "Score: %d" % int(st.score)
		next.call()
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(cfg.get("how", "Read the question and tap the right answer.")))))
		st.q = T.ui.label("", "Strong")
		body.add_child(st.q)
		var v: VBoxContainer = T.ui.vbox(6)
		body.add_child(v)
		for i in 4:
			var b: Button = T.ui.button("")
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.custom_minimum_size = Vector2(0, 48)
			var idx := i
			b.pressed.connect(func(): answer.call(idx))
			v.add_child(b)
			st.btns.append(b)
		st.fb = T.ui.label("", "Strong")
		body.add_child(st.fb)
		st.score_label = T.ui.label("", "Strong")
		body.add_child(st.score_label)
		st.done_cb = done
		if cfg.get("leave", false):
			p.foot.add_child(T.ui.button("Leave it for now", false, func(): done.call("")))
		st.finish = func():
			if st.done:
				return
			st.done = true
			var gt := _game_tier(int(st.score), th, T.mode())
			_put_out(cfg, {"tier": gt, "score": int(st.score), "right": int(st.right), "wrong": int(st.wrong)})
			st.done_cb.call(_pay(gt))
		next.call()
	var solve := func(how: String) -> void:
		if st.done:
			return
		var guard := 0
		while not st.done and int(st.n) < rounds and guard < rounds + 5:
			guard += 1
			if st.cur == null:
				next.call()
				if st.done:
					break
			if how == "right":
				answer.call(int(st.cur.ans))
			elif how == "second":
				if int(st.score) >= int(th[1 if T.mode() == "real" else 0][1]) + 2:
					st.finish.call()
					break
				answer.call(int(st.cur.ans))
			else:
				var wrong := 0
				for i in (st.cur.opts as Array).size():
					if i != int(st.cur.ans):
						wrong = i
						break
				answer.call(wrong)
		if not st.done:
			st.finish.call()
	return await T.box(str(cfg.get("kind", "quickPick")), str(cfg.name), build, solve, str(cfg.get("kicker", "")), true)
