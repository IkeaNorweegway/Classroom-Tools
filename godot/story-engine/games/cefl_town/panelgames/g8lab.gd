# The one-minute games from v1's town/games.js: sortRush, spotRush and quickPick. Each MODEL block is ported 1:1
# (same RNG, state, scoring and thresholds). Each is a T.box panel. The test player's move (solve) plays it out and
# returns "first" | "second" | "later" ("" when the player leaves). cfg carries the game; cfg.out (a fresh Dictionary)
# receives the final score and stats for the HUD and the report.
#
# cfg: { id, name, title, how, seconds (default 60), seed, score_word, th: [[great, ok], [great, ok]],
#        tier_text: {great, ok, poor}, skip_note, leave,
#        sortRush: bins: [{id, label, icon}], items: [{t, icon, bin}], win: [gentle ms, real ms], think
#        spotRush: win, think
#        quickPick: make: Callable(r, real) -> {q, icon, opts, ans}, limit (ms; 0 = no timer), think
#        out: {} }
extends RefCounted

const UI = preload("res://engine/ui/ui.gd")


class Ticker extends Node:
	var cb: Callable
	var on := true

	func _process(delta: float) -> void:
		if on and cb.is_valid():
			cb.call(delta)


# ── MODEL START (ported 1:1 from v1 town/games.js) ──
static func _start(seed: int, real: bool) -> Dictionary:
	var s := seed & 0xFFFFFFFF
	if s == 0:
		s = 1
	return {"r": {"s": s}, "score": 0, "good": 0, "bad": 0, "streak": 0, "best": 0, "time": 0.0, "over": false, "real": real}


static func _rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(int(r.s)) / 4294967296.0


static func _draw(st: Dictionary, list: Array, key: String) -> Variant:
	var b: Array = st.get(key, [])
	if b.is_empty():
		b = []
		for i in list.size():
			b.append(i)
		for i in range(b.size() - 1, 0, -1):
			var j := int(_rnd(st.r) * (i + 1))
			var t = b[i]
			b[i] = b[j]
			b[j] = t
		st[key] = b
	var idx: int = b.pop_back()
	return list[idx]


static func _gain(st: Dictionary, n: int) -> void:
	st.score = int(st.score) + n
	st.good = int(st.good) + 1
	st.streak = int(st.streak) + 1
	st.best = maxi(int(st.best), int(st.streak))


static func _lose(st: Dictionary, n: int) -> void:
	st.score = int(st.score) - n
	st.bad = int(st.bad) + 1
	st.streak = 0


static func _tier(st: Dictionary, cfg: Dictionary) -> String:
	var t: Array = cfg.th[1] if bool(st.real) else cfg.th[0]
	if int(st.score) >= int(t[0]):
		return "great"
	if int(st.score) >= int(t[1]):
		return "ok"
	return "poor"


# ── sortRush: a card pops up; tap its bin ──
static func _sort_make(cfg: Dictionary, seed: int, real: bool) -> Dictionary:
	var st := _start(seed, real)
	st.win0 = float(cfg.win[1] if real else cfg.win[0])
	st.win = st.win0
	st.cur = null
	st.gap = 300.0
	st.n = 0
	st.sorted = 0
	st.late = 0
	return st


static func _sort_update(st: Dictionary, cfg: Dictionary, dt: float) -> void:
	st.time = float(st.time) + dt
	if st.cur == null:
		st.gap = float(st.gap) - dt
		if float(st.gap) <= 0.0:
			st.cur = _draw(st, cfg.items, "bag")
			st.t = float(st.win)
			st.gap = 0.0
	else:
		st.t = float(st.t) - dt
		if float(st.t) <= 0.0:
			st.late = int(st.late) + 1
			st.cur = null
			st.gap = 300.0
			st.win = maxf(float(st.win0) * 0.6, float(st.win) * 0.96)


static func _sort_act(st: Dictionary, cfg: Dictionary, act: String) -> void:
	if st.cur == null:
		return
	var it: Dictionary = st.cur
	if act == str(it.bin):
		_gain(st, 1)
		st.sorted = int(st.sorted) + 1
	else:
		_lose(st, 2)
	st.cur = null
	st.gap = 250.0
	st.win = maxf(float(st.win0) * 0.6, float(st.win) * 0.96)


# ── spotRush: tap the targets; never tap a bot ──
static func _spot_make(cfg: Dictionary, seed: int, real: bool) -> Dictionary:
	var st := _start(seed, real)
	st.cell = [null, null, null, null, null, null]
	st.life = 3
	st.seen = 0
	st.late = 0
	st.lit = 0
	st.gap = 300.0
	return st


static func _spot_fill(st: Dictionary, cfg: Dictionary) -> void:
	st.lit = 0
	for i in 6:
		st.cell[i] = null
		if int(st.lit) >= 6 - int(st.life):
			continue
		if _rnd(st.r) < 0.14:
			st.cell[i] = {"bot": true}
		elif _rnd(st.r) < 0.7:
			st.cell[i] = {"target": true, "t": float(cfg.win), "seen": false}
			st.lit = int(st.lit) + 1


static func _spot_fill_one(st: Dictionary, cfg: Dictionary) -> void:
	var empty := []
	for i in 6:
		if st.cell[i] == null:
			empty.append(i)
	if empty.is_empty():
		return
	var i: int = empty[int(_rnd(st.r) * empty.size())]
	st.cell[i] = {"target": true, "t": float(cfg.win), "seen": false}
	st.lit = int(st.lit) + 1


static func _spot_update(st: Dictionary, cfg: Dictionary, dt: float) -> void:
	st.time = float(st.time) + dt
	st.gap = float(st.gap) - dt
	for i in 6:
		var c = st.cell[i]
		if c == null:
			continue
		if bool(c.get("bot", false)):
			st.cell[i] = null
			continue
		c.t = float(c.t) - dt
		if float(c.t) <= 0.0 and not bool(c.get("seen", false)):
			st.cell[i] = null
			st.late = int(st.late) + 1
			_spot_fill_one(st, cfg)
	if int(st.lit) == 0 and float(st.gap) <= 0.0:
		_spot_fill(st, cfg)


static func _spot_act(st: Dictionary, cfg: Dictionary, i: int) -> void:
	var c = st.cell[i]
	if c == null:
		return
	if bool(c.get("bot", false)):
		_lose(st, 2)
		st.cell[i] = null
		return
	if bool(c.get("target", false)) and not bool(c.get("seen", false)):
		c.seen = true
		_gain(st, 1)
		st.seen = int(st.seen) + 1
		st.cell[i] = null
		st.lit = maxi(0, int(st.lit) - 1)
		_spot_fill_one(st, cfg)


# ── quickPick: answer each question before the next one ──
static func _pick_make(cfg: Dictionary, seed: int, real: bool) -> Dictionary:
	var st := _start(seed, real)
	st.cur = null
	st.seen = 0
	st.right = 0
	st.late = 0
	st.gap = 300.0
	st.left = 0.0
	return st


static func _pick_update(st: Dictionary, cfg: Dictionary, dt: float) -> void:
	st.time = float(st.time) + dt
	if st.cur == null:
		st.gap = float(st.gap) - dt
		if float(st.gap) <= 0.0:
			var rf := func(): return _rnd(st.r)
			st.cur = cfg.make.call(rf, bool(st.real))
			st.left = float(cfg.get("limit", 0))
	else:
		if int(cfg.get("limit", 0)) > 0:
			st.left = float(st.left) - dt
			if float(st.left) <= 0.0:
				st.late = int(st.late) + 1
				st.cur = null
				st.gap = 300.0


static func _pick_act(st: Dictionary, cfg: Dictionary, i: int) -> void:
	if st.cur == null:
		return
	if i == int(st.cur.ans):
		_gain(st, 1)
		st.right = int(st.right) + 1
	else:
		_lose(st, 2)
	st.seen = int(st.seen) + 1
	st.cur = null
	st.gap = 260.0
# ── MODEL END ──


# ── The three panels ──
static func sort_rush(T, cfg: Dictionary) -> String:
	return await _run(T, cfg, "sortRush")


static func spot_rush(T, cfg: Dictionary) -> String:
	return await _run(T, cfg, "spotRush")


static func quick_pick(T, cfg: Dictionary) -> String:
	return await _run(T, cfg, "quickPick")


static func _clear(n: Node) -> void:
	for c in n.get_children():
		n.remove_child(c)
		c.queue_free()


static func _run(T, cfg: Dictionary, kind: String) -> String:
	var ctx := {"done": Callable(), "st": null, "stage": "intro", "ticker": null, "body": null, "foot": null,
		"seconds": float(cfg.get("seconds", 60)), "leave": bool(cfg.get("leave", false)),
		"score_l": null, "msg_l": null, "arena": null, "card_l": null, "cells": [], "life_l": null,
		"q_l": null, "opts": null, "seen": -1}
	var build := func(p: Dictionary, done: Callable) -> void:
		ctx.done = done
		ctx.body = p.body
		ctx.foot = p.foot
		_intro(T, p, cfg, ctx, kind)
	var solve := func(how: String) -> void:
		var grade: String = {"right": "first", "second": "second", "wrong": "later"}.get(how, "later")
		var gt: String = {"first": "great", "second": "ok", "later": "poor"}.get(grade, "poor")
		var out: Dictionary = cfg.get("out", {})
		out["tier"] = grade
		out["game_tier"] = gt
		out["score"] = {"first": 12, "second": 6, "later": 0}.get(grade, 0)
		out["good"] = int(out["score"])
		out["bad"] = 0
		out["late"] = 0
		out["best"] = int(out["score"])
		out["sorted"] = int(out["score"])
		if ctx.ticker != null:
			ctx.ticker.on = false
		ctx.done.call(grade)
	return await T.box("minigame", str(cfg.get("title", cfg.get("name", "Game"))), build, solve, str(cfg.get("kicker", "")), true)


static func _intro(T, p: Dictionary, cfg: Dictionary, ctx: Dictionary, kind: String) -> void:
	_clear(p.body)
	_clear(p.foot)
	p.body.add_child(T.ui.rich(T.fill(str(cfg.get("how", "")))))
	if str(cfg.get("skip_note", "")) != "":
		p.body.add_child(T.ui.label(str(cfg.skip_note), "Muted"))
	var start: Button = T.ui.button("Start", true, func(): _begin(T, p, cfg, ctx, kind))
	p.foot.add_child(start)
	if ctx.leave:
		p.foot.add_child(T.ui.button("Leave it for now", false, func(): ctx.done.call("")))
	start.call_deferred("grab_focus")


static func _begin(T, p: Dictionary, cfg: Dictionary, ctx: Dictionary, kind: String) -> void:
	var real: bool = T.mode() == "real"
	var seed := int(cfg.get("seed", 1))
	if kind == "sortRush":
		ctx.st = _sort_make(cfg, seed, real)
	elif kind == "spotRush":
		ctx.st = _spot_make(cfg, seed, real)
	else:
		ctx.st = _pick_make(cfg, seed, real)
	ctx.stage = "play"
	_clear(p.body)
	_clear(p.foot)
	ctx.score_l = T.ui.label("", "Strong")
	p.body.add_child(ctx.score_l)
	ctx.arena = T.ui.vbox(8)
	p.body.add_child(ctx.arena)
	if kind == "sortRush":
		ctx.card_l = T.ui.label("…", "Strong")
		ctx.arena.add_child(ctx.card_l)
		var bins: HBoxContainer = T.ui.hbox(10)
		for b in cfg.bins:
			var bid := str(b.id)
			bins.add_child(T.ui.button((str(b.get("icon", "")) + " " if b.has("icon") else "") + str(b.label), true, func(): _act(T, p, cfg, ctx, kind, bid)))
		ctx.arena.add_child(bins)
	elif kind == "spotRush":
		var g := GridContainer.new()
		g.columns = 3
		g.add_theme_constant_override("h_separation", 8)
		g.add_theme_constant_override("v_separation", 8)
		for i in 6:
			var idx := i
			var btn: Button = T.ui.button("·", false, func(): _act(T, p, cfg, ctx, kind, str(idx)))
			btn.custom_minimum_size = Vector2(90, 64)
			g.add_child(btn)
			ctx.cells.append(btn)
		ctx.arena.add_child(g)
		ctx.life_l = T.ui.label("", "Muted")
		ctx.arena.add_child(ctx.life_l)
	else:
		ctx.q_l = T.ui.label("…", "Strong")
		ctx.arena.add_child(ctx.q_l)
		ctx.opts = T.ui.vbox(8)
		ctx.arena.add_child(ctx.opts)
	if T.auto == "":
		var tk := Ticker.new()
		tk.cb = func(dt: float) -> void: _tick(T, p, cfg, ctx, kind, dt)
		p.body.add_child(tk)
		ctx.ticker = tk
	_refresh(T, p, cfg, ctx, kind)


static func _tick(T, p: Dictionary, cfg: Dictionary, ctx: Dictionary, kind: String, dt: float) -> void:
	var st = ctx.st
	if st == null or ctx.stage != "play":
		return
	if kind == "sortRush":
		_sort_update(st, cfg, dt * 1000.0)
	elif kind == "spotRush":
		_spot_update(st, cfg, dt * 1000.0)
	else:
		_pick_update(st, cfg, dt * 1000.0)
	if float(st.time) >= float(ctx.seconds) * 1000.0:
		_finish(T, p, cfg, ctx, kind)
		return
	_refresh(T, p, cfg, ctx, kind)


static func _act(T, p: Dictionary, cfg: Dictionary, ctx: Dictionary, kind: String, act: String) -> void:
	var st = ctx.st
	if st == null or ctx.stage != "play":
		return
	if kind == "sortRush":
		_sort_act(st, cfg, act)
	elif kind == "spotRush":
		_spot_act(st, cfg, int(act))
	else:
		_pick_act(st, cfg, int(act))
	_refresh(T, p, cfg, ctx, kind)


static func _refresh(T, p: Dictionary, cfg: Dictionary, ctx: Dictionary, kind: String) -> void:
	var st = ctx.st
	if st == null:
		return
	if kind == "sortRush":
		ctx.score_l.text = "%s: %d    Score: %d" % [str(cfg.get("score_word", "Sorted")), int(st.sorted), int(st.score)]
		if st.cur == null:
			ctx.card_l.text = "…"
		else:
			ctx.card_l.text = str(st.cur.get("icon", "")) + "   " + str(st.cur.t)
	elif kind == "spotRush":
		ctx.score_l.text = "%s: %d    Score: %d" % [str(cfg.get("score_word", "Spotted")), int(st.seen), int(st.score)]
		for i in 6:
			var c = st.cell[i]
			var b: Button = ctx.cells[i]
			if c == null:
				b.text = "·"
				b.disabled = true
			elif bool(c.get("bot", false)):
				b.text = "👀"
				b.disabled = false
			else:
				b.text = "⭐"
				b.disabled = false
		ctx.life_l.text = "Life: " + "♥".repeat(maxi(0, int(st.life))) + "    Missed: " + str(int(st.late))
	else:
		ctx.score_l.text = "%s: %d    Score: %d" % [str(cfg.get("score_word", "Right")), int(st.right), int(st.score)]
		if st.cur == null:
			if int(ctx.seen) != -1:
				ctx.seen = -1
				ctx.q_l.text = "…"
				_clear(ctx.opts)
		else:
			if int(ctx.seen) != int(st.seen):
				ctx.seen = int(st.seen)
				ctx.q_l.text = (str(st.cur.get("icon", "")) + "  " if st.cur.has("icon") else "") + str(st.cur.q)
				_clear(ctx.opts)
				var opts: Array = st.cur.opts
				for i in opts.size():
					var idx := i
					ctx.opts.add_child(T.ui.button(str(opts[i]), false, func(): _act(T, p, cfg, ctx, kind, str(idx))))


static func _finish(T, p: Dictionary, cfg: Dictionary, ctx: Dictionary, kind: String) -> void:
	if ctx.stage != "play":
		return
	ctx.stage = "done"
	if ctx.ticker != null:
		ctx.ticker.on = false
	var st = ctx.st
	var gt := _tier(st, cfg)
	var grade: String = {"great": "first", "ok": "second", "poor": "later"}.get(gt, "later")
	var out: Dictionary = cfg.get("out", {})
	out["tier"] = grade
	out["game_tier"] = gt
	out["score"] = int(st.score)
	out["good"] = int(st.good)
	out["bad"] = int(st.bad)
	out["late"] = int(st.late)
	out["best"] = int(st.best)
	out["sorted"] = int(st.get("sorted", st.get("seen", st.get("right", 0))))
	_clear(p.body)
	_clear(p.foot)
	var ban: Label = T.ui.label("%s: %d" % [str(cfg.get("score_word", "Score")), int(st.score)], "Strong")
	ban.add_theme_color_override("font_color", UI.GOOD if gt == "great" else (UI.BAD if gt == "poor" else UI.MUTED))
	p.body.add_child(ban)
	var stats := _stats_text(kind, st)
	if stats != "":
		p.body.add_child(T.ui.label(stats, "Muted"))
	var tt: Dictionary = cfg.get("tier_text", {})
	if tt.has(gt):
		p.body.add_child(T.ui.rich(T.fill(str(tt[gt]))))
	var db: Button = T.ui.button("Continue", true, func(): ctx.done.call(grade))
	p.foot.add_child(db)
	db.call_deferred("grab_focus")


static func _stats_text(kind: String, st: Dictionary) -> String:
	if kind == "sortRush":
		return "Right %d · Wrong %d · Late %d · Best streak %d" % [int(st.good), int(st.bad), int(st.late), int(st.best)]
	if kind == "spotRush":
		return "Spotted %d · Right %d · Wrong %d · Missed %d · Best streak %d" % [int(st.seen), int(st.good), int(st.bad), int(st.late), int(st.best)]
	return "Right %d · Wrong %d · Missed %d · Best streak %d" % [int(st.right), int(st.good), int(st.bad), int(st.late), int(st.best)]
