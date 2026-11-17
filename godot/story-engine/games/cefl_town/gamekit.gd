# The kit's one-minute games for CEFL Town v2 (v1: public/materials/cefl/town/games.js), on T.box.
# Three templates a mission fills with its own content, so every mission after Payday gets a one-minute game without a new
# game engine:
#   - sort_rush:  one card at a time; tap the group it belongs in before its timer runs out (need or want, degree or trade …).
#   - spot_rush:  cards appear in a grid and fade; tap the problems (hazards, red flags) and leave the fine ones alone.
#   - quick_pick: a quick question with 2–4 answers (light money math, the best reply …).
# The model below is v1's GAMEKIT MODEL, ported 1:1 (same RNG, shuffled bags, per-card windows, scoring, thresholds). Only the
# mission's cfg differs. Each game is a T.box panel. The test player (T.auto != "") fast-forwards the model with a bot so a
# scripted run finishes at once; a person plays it in real time on a Runner node. Each returns the pay rule's grade:
# "first" (great) | "second" (ok) | "later" (poor), or "" when the game can be left for now (cfg.leave). The raw result is in
# GameKit.last = { game: "great"|"ok"|"poor", score: int, tier: "first"|"second"|"later" }.
#
#   sort_rush(T, { id, name, bins: [{id,label}], items: [{t,bin,why}], win: [gentle,real] ms, th: [[g,o],[g,o]], how,
#                 scoreWord, secs, seed, leave })
#   spot_rush(T, { id, name, cards: [{t,bad,why,fine}], every: [g,r] ms, life: [g,r] ms, pBad, th, how, scoreWord, secs, seed, leave })
#   quick_pick(T, { id, name, make: Callable(rng, real) → {q,opts,ans,why}, limit: [g,r] ms, th, how, scoreWord, secs, seed, leave })
extends RefCounted

const UI = preload("res://engine/ui/ui.gd")

static var last := {}


## A tiny node that ticks the model once a frame while the game is open (a person plays in real time).
class Runner extends Node:
	var tick: Callable

	func _process(delta: float) -> void:
		if tick.is_valid():
			tick.call(delta)


# ── The shared model helpers (v1 GAMEKIT MODEL) ──
static func _rng(seed: int) -> Dictionary:
	return {"s": (seed & 0xFFFFFFFF) if seed != 0 else 1}


static func _rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0


## A shuffled bag, so items do not repeat until all have been seen.
static func _draw(m: Dictionary, list: Array, key: String) -> Dictionary:
	var b: Array = m.get(key, [])
	if b.is_empty():
		b = range(list.size())
		for i in range(b.size() - 1, 0, -1):
			var j := int(_rnd(m.r) * (i + 1))
			var t = b[i]
			b[i] = b[j]
			b[j] = t
		m[key] = b
	return list[b.pop_back()]


static func _gain(m: Dictionary, n := 1) -> void:
	m.score = int(m.score) + n
	m.right = int(m.right) + 1
	m.ver = int(m.ver) + 1


static func _lose(m: Dictionary, n := 1) -> void:
	m.score = int(m.score) - n
	m.wrong = int(m.wrong) + 1
	m.ver = int(m.ver) + 1


static func _tier(band: Array, score: int) -> String:
	return "great" if score >= int(band[0]) else ("ok" if score >= int(band[1]) else "poor")


static func _kit(t: String) -> String:
	return {"great": "first", "ok": "second", "poor": "later", "skip": ""}.get(t, "later")


static func _band(cfg: Dictionary, real: bool) -> Array:
	var th: Array = cfg.get("th", [[15, 6], [15, 6]])
	return th[1] if real else th[0]


static func _clear(n: Node) -> void:
	for c in n.get_children():
		c.queue_free()


static func _secs(cfg: Dictionary) -> float:
	return float(cfg.get("secs", 60))


static func _leave(T, st: Dictionary) -> void:
	if not bool(st.done):
		st.done = true
		st.done_cb.call("")


# ── sortRush ──
static func _sort_make(cfg: Dictionary, seed: int, real: bool) -> Dictionary:
	var m := {"r": _rng(seed), "real": real, "t": 0.0, "score": 0, "right": 0, "wrong": 0, "ver": 0,
		"pops": [], "msg": "", "over": false, "cur": null, "gap": 300.0, "n": 0, "sorted": 0, "late": 0}
	var W: Array = cfg.get("win", [7000, 5000])
	m.win0 = float(W[1] if real else W[0])
	m.win = m.win0
	m.left = 0.0
	return m


static func _sort_next(m: Dictionary, cfg: Dictionary) -> void:
	m.cur = _draw(m, cfg.items, "bag")
	m.left = m.win
	m.n = int(m.n) + 1
	m.ver = int(m.ver) + 1


static func _sort_update(m: Dictionary, cfg: Dictionary, dt: float) -> void:
	m.t = float(m.t) + dt
	if m.cur == null:
		m.gap = float(m.gap) - dt
		if float(m.gap) <= 0.0:
			_sort_next(m, cfg)
		return
	m.left = float(m.left) - dt
	if float(m.left) <= 0.0:
		m.late = int(m.late) + 1
		_lose(m, 1)
		m.msg = "Too slow! “%s” goes in %s." % [str(m.cur.t), _label(cfg.bins, str(m.cur.bin))]
		m.cur = null
		m.gap = 500.0
		m.ver = int(m.ver) + 1


static func _label(bins: Array, id: String) -> String:
	for b in bins:
		if str(b.id) == id:
			return str(b.label)
	return id


static func _sort_act(m: Dictionary, cfg: Dictionary, bin: String) -> void:
	if m.cur == null:
		return
	var it: Dictionary = m.cur
	var two: bool = (cfg.bins as Array).size() == 2
	var pen := 2 if two else 1
	if str(it.bin) == bin:
		_gain(m, 1)
		m.sorted = int(m.sorted) + 1
		m.msg = ""
		m.win = maxf(float(m.win0) * 0.6, float(m.win) * 0.96)
	else:
		_lose(m, pen)
		m.msg = "Not quite: “%s” goes in %s.%s" % [str(it.t), _label(cfg.bins, str(it.bin)), ("" if m.real else " " + str(it.get("why", "")))]
	m.cur = null
	m.gap = 250.0
	m.ver = int(m.ver) + 1


static func _sort_fast(m: Dictionary, cfg: Dictionary, band: Array, how: String, secs: float) -> void:
	var dt := 50.0
	var target := int(band[0]) - 1
	var guard := 0
	while float(m.t) < secs * 1000.0 and guard < 200000:
		guard += 1
		_sort_update(m, cfg, dt)
		if m.cur != null:
			var b := str(m.cur.bin)
			if how == "right":
				_sort_act(m, cfg, b)
			elif how == "second":
				if int(m.score) >= target:
					break
				_sort_act(m, cfg, b)
			else:
				var wrong := str(cfg.bins[0].id)
				if wrong == b and (cfg.bins as Array).size() > 1:
					wrong = str(cfg.bins[1].id)
				_sort_act(m, cfg, wrong)
				break
		if how == "second" and int(m.score) >= target:
			break
	m.over = true


static func sort_rush(T, cfg: Dictionary) -> String:
	var real: bool = T.mode() == "real"
	var secs := _secs(cfg)
	var band := _band(cfg, real)
	var m := _sort_make(cfg, int(cfg.get("seed", 1)), real)
	var st := {"body": null, "foot": null, "done_cb": Callable(), "done": false, "timerbar": null, "last": -1, "runner": null, "draw": Callable()}
	var finish := func() -> void:
		if bool(st.done):
			return
		st.done = true
		var t := _tier(band, int(m.score))
		last = {"game": t, "score": int(m.score), "tier": _kit(t)}
		if st.runner != null and is_instance_valid(st.runner):
			st.runner.queue_free()
		st.done_cb.call(_kit(t))
	var draw := func() -> void:
		var body: VBoxContainer = st.body
		_clear(body)
		body.add_child(T.ui.rich(T.fill(str(cfg.get("how", "<b>%s.</b> A card shows up. Tap the group it belongs in before its timer runs out." % str(cfg.get("name", "Game")))))))
		body.add_child(T.ui.label((str(m.cur.t) if m.cur != null else "Next card…"), "Strong"))
		var row: HBoxContainer = T.ui.hbox(8)
		for b in cfg.bins:
			var k: String = str(b.id)
			row.add_child(T.ui.button(str(b.label), false, func():
				if m.cur != null and not bool(st.done):
					_sort_act(m, cfg, k)
					st.draw.call()))
		body.add_child(row)
		var bar := ProgressBar.new()
		bar.max_value = 1.0
		bar.value = (float(m.left) / float(m.win)) if m.cur != null else 0.0
		bar.custom_minimum_size = Vector2(0, 12)
		body.add_child(bar)
		st.timerbar = bar
		if str(m.msg) != "":
			body.add_child(T.ui.label(str(m.msg), "Muted"))
		body.add_child(T.ui.label("%s: %d" % [str(cfg.get("scoreWord", "Sorted")), int(m.sorted)], "Strong"))
		_clear(st.foot)
		if cfg.get("leave", false) and int(m.n) <= 0:
			st.foot.add_child(T.ui.button("Leave it for now", false, func(): _leave(T, st)))
	st.draw = draw
	var build := func(p: Dictionary, done: Callable) -> void:
		st.body = p.body
		st.foot = p.foot
		st.done_cb = done
		draw.call()
	var solve := func(how: String) -> void:
		if bool(st.done):
			return
		_sort_fast(m, cfg, band, how, secs)
		finish.call()
	if str(T.auto) == "":
		var runner := Runner.new()
		runner.tick = func(dt: float):
			if bool(st.done):
				return
			_sort_update(m, cfg, dt * 1000.0)
			if int(m.ver) != int(st.last):
				st.last = int(m.ver)
				st.draw.call()
			elif st.timerbar != null and is_instance_valid(st.timerbar):
				st.timerbar.value = (float(m.left) / float(m.win)) if m.cur != null else 0.0
			if float(m.t) >= secs * 1000.0:
				finish.call()
		T.add_child(runner)
		st.runner = runner
	return await T.box("sortRush", str(cfg.get("name", "Game")), build, solve, str(cfg.get("kicker", "")), true)


# ── spotRush ──
static func _spot_make(cfg: Dictionary, seed: int, real: bool) -> Dictionary:
	var m := {"r": _rng(seed), "real": real, "t": 0.0, "score": 0, "right": 0, "wrong": 0, "ver": 0,
		"pops": [], "msg": "", "over": false, "cells": [null, null, null, null, null, null],
		"next": 300.0, "uid": 0, "found": 0, "missed": 0, "oops": 0}
	var EV: Array = cfg.get("every", [1400, 1100])
	var LF: Array = cfg.get("life", [4800, 3600])
	m.every = float(EV[1] if real else EV[0])
	m.life = float(LF[1] if real else LF[0])
	return m


static func _spot_spawn(m: Dictionary, cfg: Dictionary) -> void:
	var empty := []
	for i in 6:
		if m.cells[i] == null:
			empty.append(i)
	if empty.is_empty():
		return
	var bads := (cfg.cards as Array).filter(func(c): return bool(c.get("bad", false)))
	var fines := (cfg.cards as Array).filter(func(c): return not bool(c.get("bad", false)))
	var bad: bool = _rnd(m.r) < float(cfg.get("pBad", 0.45))
	var c: Dictionary = _draw(m, bads, "bagB") if bad else _draw(m, fines, "bagF")
	var at: int = empty[int(_rnd(m.r) * empty.size())]
	m.cells[at] = {"c": c, "life": float(m.life), "max": float(m.life), "id": int(m.uid)}
	m.uid = int(m.uid) + 1
	m.ver = int(m.ver) + 1


static func _spot_update(m: Dictionary, cfg: Dictionary, dt: float) -> void:
	m.t = float(m.t) + dt
	m.next = float(m.next) - dt
	if float(m.next) <= 0.0:
		_spot_spawn(m, cfg)
		m.next = float(m.every) * (0.8 + 0.4 * _rnd(m.r))
	for i in 6:
		var x = m.cells[i]
		if x == null:
			continue
		x.life = float(x.life) - dt
		if float(x.life) <= 0.0:
			m.cells[i] = null
			m.ver = int(m.ver) + 1
			if bool(x.c.get("bad", false)):
				m.missed = int(m.missed) + 1
				_lose(m, 1)
				m.msg = "Missed one: " + str(x.c.t) + ("." if m.real else ". " + str(x.c.get("why", "")))


static func _spot_act(m: Dictionary, a: String) -> void:
	var i := int(str(a).substr(1))
	if i < 0 or i > 5:
		return
	var x = m.cells[i]
	if x == null:
		return
	m.cells[i] = null
	if bool(x.c.get("bad", false)):
		m.found = int(m.found) + 1
		_gain(m, 1)
		m.msg = ("Good catch: " + str(x.c.get("why", ""))) if not m.real else ""
	else:
		m.oops = int(m.oops) + 1
		_lose(m, 2)
		m.msg = "That one was fine: " + str(x.c.t) + (". " + str(x.c.get("fine", "")) if not m.real else ".")
	m.ver = int(m.ver) + 1


static func _spot_fast(m: Dictionary, cfg: Dictionary, band: Array, how: String, secs: float) -> void:
	var dt := 50.0
	var target := int(band[0]) - 1
	var guard := 0
	while float(m.t) < secs * 1000.0 and guard < 200000:
		guard += 1
		_spot_update(m, cfg, dt)
		var bad_i := -1
		var fine_i := -1
		for i in 6:
			var x = m.cells[i]
			if x != null:
				if bool(x.c.get("bad", false)) and bad_i < 0:
					bad_i = i
				elif not bool(x.c.get("bad", false)) and fine_i < 0:
					fine_i = i
		if how == "right":
			if bad_i >= 0:
				_spot_act(m, "s%d" % bad_i)
		elif how == "second":
			if int(m.score) >= target:
				break
			if bad_i >= 0:
				_spot_act(m, "s%d" % bad_i)
		else:
			if fine_i >= 0:
				_spot_act(m, "s%d" % fine_i)
				break
			if float(m.t) > 4000.0:
				break
		if how == "second" and int(m.score) >= target:
			break
	m.over = true


static func spot_rush(T, cfg: Dictionary) -> String:
	var real: bool = T.mode() == "real"
	var secs := _secs(cfg)
	var band := _band(cfg, real)
	var m := _spot_make(cfg, int(cfg.get("seed", 1)), real)
	var st := {"body": null, "foot": null, "done_cb": Callable(), "done": false, "last": -1, "runner": null, "draw": Callable()}
	var finish := func() -> void:
		if bool(st.done):
			return
		st.done = true
		var t := _tier(band, int(m.score))
		last = {"game": t, "score": int(m.score), "tier": _kit(t)}
		if st.runner != null and is_instance_valid(st.runner):
			st.runner.queue_free()
		st.done_cb.call(_kit(t))
	var draw := func() -> void:
		var body: VBoxContainer = st.body
		_clear(body)
		body.add_child(T.ui.rich(T.fill(str(cfg.get("how", "<b>%s.</b> Cards pop up and fade. Tap the ones that are a problem. Leave the fine ones alone." % str(cfg.get("name", "Game")))))))
		var g := GridContainer.new()
		g.columns = 3
		g.add_theme_constant_override("h_separation", 8)
		g.add_theme_constant_override("v_separation", 8)
		for i in 6:
			var x = m.cells[i]
			var b := Button.new()
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.custom_minimum_size = Vector2(180, 70)
			b.text = ("·" if x == null else str(x.c.t))
			b.disabled = x == null
			var ii := i
			b.pressed.connect(func():
				if not bool(st.done):
					_spot_act(m, "s%d" % ii)
					st.draw.call())
			g.add_child(b)
		body.add_child(g)
		if str(m.msg) != "":
			body.add_child(T.ui.label(str(m.msg), "Muted"))
		body.add_child(T.ui.label("%s: %d" % [str(cfg.get("scoreWord", "Found")), int(m.found)], "Strong"))
		_clear(st.foot)
		if cfg.get("leave", false) and float(m.t) <= 0.0:
			st.foot.add_child(T.ui.button("Leave it for now", false, func(): _leave(T, st)))
	st.draw = draw
	var build := func(p: Dictionary, done: Callable) -> void:
		st.body = p.body
		st.foot = p.foot
		st.done_cb = done
		draw.call()
	var solve := func(how: String) -> void:
		if bool(st.done):
			return
		_spot_fast(m, cfg, band, how, secs)
		finish.call()
	if str(T.auto) == "":
		var runner := Runner.new()
		runner.tick = func(dt: float):
			if bool(st.done):
				return
			_spot_update(m, cfg, dt * 1000.0)
			if int(m.ver) != int(st.last):
				st.last = int(m.ver)
				st.draw.call()
			if float(m.t) >= secs * 1000.0:
				finish.call()
		T.add_child(runner)
		st.runner = runner
	return await T.box("spotRush", str(cfg.get("name", "Game")), build, solve, str(cfg.get("kicker", "")), true)


# ── quickPick ──
static func _qp_make(cfg: Dictionary, seed: int, real: bool) -> Dictionary:
	var m := {"r": _rng(seed), "real": real, "t": 0.0, "score": 0, "right": 0, "wrong": 0, "ver": 0,
		"pops": [], "msg": "", "over": false, "lim": 0.0, "n": 0, "q": null}
	var LIM: Array = cfg.get("limit", [0, 0])
	m.lim = float(LIM[1] if real else LIM[0])
	_qp_next(m, cfg)
	return m


static func _qp_next(m: Dictionary, cfg: Dictionary) -> void:
	m.q = cfg.make.call(m.r, bool(m.real))
	m.left = float(m.lim)
	m.n = int(m.n) + 1
	m.ver = int(m.ver) + 1


static func _qp_update(m: Dictionary, cfg: Dictionary, dt: float) -> void:
	m.t = float(m.t) + dt
	if float(m.lim) > 0.0:
		m.left = float(m.left) - dt
		if float(m.left) <= 0.0:
			_lose(m, 1)
			m.msg = "Time! The answer was: " + str(m.q.opts[int(m.q.ans)])
			_qp_next(m, cfg)


static func _qp_act(m: Dictionary, cfg: Dictionary, a: String) -> void:
	var i := int(str(a).substr(1))
	if i < 0 or i >= (m.q.opts as Array).size():
		return
	var two: bool = (m.q.opts as Array).size() == 2
	if i == int(m.q.ans):
		_gain(m, 1)
		m.msg = ""
	else:
		_lose(m, 2 if two else 1)
		m.msg = "Not quite. The answer was: " + str(m.q.opts[int(m.q.ans)]) + ("" if m.real else " " + str(m.q.get("why", "")))
	_qp_next(m, cfg)


static func _qp_fast(m: Dictionary, cfg: Dictionary, band: Array, how: String, secs: float) -> void:
	var dt := 50.0
	var target := int(band[0]) - 1
	var guard := 0
	while float(m.t) < secs * 1000.0 and guard < 200000:
		guard += 1
		_qp_update(m, cfg, dt)
		if m.q != null:
			if how == "right":
				_qp_act(m, cfg, "o%d" % int(m.q.ans))
			elif how == "second":
				if int(m.score) >= target:
					break
				_qp_act(m, cfg, "o%d" % int(m.q.ans))
			else:
				var wrong := 0 if int(m.q.ans) != 0 else 1
				_qp_act(m, cfg, "o%d" % wrong)
				break
		if how == "second" and int(m.score) >= target:
			break
	m.over = true


static func quick_pick(T, cfg: Dictionary) -> String:
	var real: bool = T.mode() == "real"
	var secs := _secs(cfg)
	var band := _band(cfg, real)
	var m := _qp_make(cfg, int(cfg.get("seed", 1)), real)
	var st := {"body": null, "foot": null, "done_cb": Callable(), "done": false, "last": -1, "runner": null, "draw": Callable()}
	var finish := func() -> void:
		if bool(st.done):
			return
		st.done = true
		var t := _tier(band, int(m.score))
		last = {"game": t, "score": int(m.score), "tier": _kit(t)}
		if st.runner != null and is_instance_valid(st.runner):
			st.runner.queue_free()
		st.done_cb.call(_kit(t))
	var draw := func() -> void:
		var body: VBoxContainer = st.body
		_clear(body)
		body.add_child(T.ui.rich(T.fill(str(cfg.get("how", "<b>%s.</b> Read the question and tap the right answer." % str(cfg.get("name", "Game")))))))
		if m.q != null:
			body.add_child(T.ui.label(str(m.q.q), "Strong"))
			var row: HBoxContainer = T.ui.hbox(8)
			var opts: Array = m.q.opts
			for i in opts.size():
				var k := "o%d" % i
				row.add_child(T.ui.button(str(opts[i]), false, func():
					if not bool(st.done):
						_qp_act(m, cfg, k)
						st.draw.call()))
			body.add_child(row)
		if str(m.msg) != "":
			body.add_child(T.ui.label(str(m.msg), "Muted"))
		body.add_child(T.ui.label("%s: %d" % [str(cfg.get("scoreWord", "Right")), int(m.right)], "Strong"))
		_clear(st.foot)
		if cfg.get("leave", false) and int(m.n) <= 1:
			st.foot.add_child(T.ui.button("Leave it for now", false, func(): _leave(T, st)))
	st.draw = draw
	var build := func(p: Dictionary, done: Callable) -> void:
		st.body = p.body
		st.foot = p.foot
		st.done_cb = done
		draw.call()
	var solve := func(how: String) -> void:
		if bool(st.done):
			return
		_qp_fast(m, cfg, band, how, secs)
		finish.call()
	if str(T.auto) == "":
		var runner := Runner.new()
		runner.tick = func(dt: float):
			if bool(st.done):
				return
			_qp_update(m, cfg, dt * 1000.0)
			if int(m.ver) != int(st.last):
				st.last = int(m.ver)
				st.draw.call()
			if float(m.t) >= secs * 1000.0:
				finish.call()
		T.add_child(runner)
		st.runner = runner
	return await T.box("quickPick", str(cfg.get("name", "Game")), build, solve, str(cfg.get("kicker", "")), true)
