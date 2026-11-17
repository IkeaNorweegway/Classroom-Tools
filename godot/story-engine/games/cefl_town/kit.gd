# The mission kit for CEFL Town v2: the shared work panels of v1's town/kit.js, on T.box, for every mission after Payday.
# Graded panels resolve "first" | "second" | "later" (the pay rule), or "" when a help request is left for now. Tries: 3 in
# Gentle with a hint after a wrong try, 2 in Real; after the last try the answer shows. Every panel has a test-player move
# (solve: "right" | "second" | "wrong"), so the scripted player can finish any mission.
#
#   sort(T, o)     items into 2–4 bins: o = { title, intro, bins: [{ id, label }], items: [{ id, text, bin, why }], key, label, leave }
#   inspect(T, o)  tap every problem in a scene: o = { title, intro, find, spots: [{ id, label, bad, why, fine, hint }], key, label }
#   chips(T, o)    pick tags in groups, plus short texts (not graded): o = { id, title, intro, groups: [{ k, label, min, max,
#                  opts: [{ k, label }] }], texts: [{ k, label, min }], save } → { k: [picks] or text }
#   order(T, o)    put items in order (not graded): o = { id, title, intro, items: [{ id, text }], top, bottom } → [ids]
#   pick(T, o)     one option card plus a reason: o = { id, title, intro, options: [{ k, title, lines: [[a, b]] }], reason,
#                  tradeoff, foot } → { pick, reason, tradeoff }
#   order(T, o)    put items in order; graded when o.answer is given (o = { id, title, intro, items, top, bottom, start, answer,
#                  hint, key, label }) → tier (graded) or [ids] (a ranking)
#   calc2(T, o)    two or more typed amounts in a row: o = { title, intro, show, fields: [{ name, sub, ans, alts, hint, unit, fmt }],
#                  key, label } → worst tier. ans is cents for money fields; with unit or fmt (a Callable that shows hundredths), ans is hundredths.
#   timeline(T, o) "run it": rows pop in and a total counts, nothing to answer: o = { title, intro, rows: [{ label, html, tone }],
#                  total: { label, from, to, fmt }, outro, wide } → null
#   check(T, o)    sign or dispute a document with at most one root mistake (v1's sign/dispute verb)
#   proof(T, o)    for each item, choose what went wrong (v1's proof verb)
#   fix(T, o)      set each setting to the right option (v1's fix verb)
#   hero(T, o)     the hero beat: lines, the title card, confetti, the medal and the crowd's reply
# Plumbing (v1's kit): fmt, fmtW, step, gossip, gameGrade, payTiers, TIER_WORD, planLine.
# Ungraded panels also write a readable { prompt, text } into S.typed[id], so the engine's report shows them.
extends RefCounted

const UI = preload("res://engine/ui/ui.gd")
const Money = preload("res://engine/core/money.gd")

## A game result in the report (v1's TIER_WORD).
const TIER_WORD := {"great": "great ✓", "ok": "steady", "poor": "rough", "skip": "skipped"}


# ── Plumbing every kit mission needs (v1's K.fmt, K.fmtW, K.step, K.gossip, K.gameGrade, K.payTiers, K.planLine) ──
static func fmt(c) -> String: return Money.fmt(c)                 # cents → "$1,234.56"
static func fmtW(c) -> String: return Money.fmt_w(c)             # whole dollars drop ".00"
static func step(id: String, run: Callable) -> Dictionary: return {"id": id, "run": run}


## A mission's news lines with {name} filled in (v1's K.gossip). T.say fills {name} too; this is for lines read elsewhere.
static func gossip(list: Array, nm: String) -> Array:
	var out := []
	for g in list:
		var c: Dictionary = (g as Dictionary).duplicate(true)
		c.lines = (g.lines as Array).map(func(l): return str(l).replace("{name}", nm))
		out.append(c)
	return out


## A one-minute game's result → the pay rule's grade (v1's K.gameGrade). Accepts a { tier } dictionary or a tier string.
static func gameGrade(r) -> String:
	if r is String:
		return r
	if r is Dictionary:
		var t := str(r.get("tier", ""))
		return "first" if t == "great" else ("second" if t == "ok" else ("" if t == "" or t == "skip" else "later"))
	return ""


static func payTiers(pay: int) -> Dictionary:
	return {"great": "Full pay: %s." % fmt(pay), "ok": "Half pay: %s." % fmt(pay / 2), "poor": "No pay this time. Try again tomorrow."}


## The My Plan wall, as one line (v1's K.planLine): reads the shared profile.
static func planLine(T) -> String:
	var pages: Dictionary = T.P.get("plan", {}) if T.P.get("plan") is Dictionary else {}
	if pages.is_empty():
		return "My Plan wall. Finish a mission to pin a page here."
	var bits := []
	for k in pages:
		bits.append("%s: %s" % [pages[k].title, pages[k].text])
	return "My Plan wall: " + " ".join(bits)


static func worst(tiers: Array) -> String:
	if tiers.has(""):
		return ""
	if tiers.has("later"):
		return "later"
	return "second" if tiers.has("second") else "first"


static func tier_of(tries: int) -> String:
	return ["first", "second", "later"][mini(tries - 1, 2)]


static func max_tries(T) -> int:
	return 3 if T.mode() == "gentle" else 2


static func col(l: Control, c: Color) -> void:
	l.add_theme_color_override("font_color", c)
	l.add_theme_color_override("default_color", c)


## The "Leave it for now" button of a help request (only before the first check).
static func _leave_btn(T, p: Dictionary, o: Dictionary, done: Callable) -> Button:
	if not o.get("leave", false):
		return null
	var b: Button = T.ui.button("Leave it for now", false, func(): done.call(""))
	p.foot.add_child(b)
	return b


# ── Sort into bins ──
static func sort(T, o: Dictionary) -> String:
	var st := {"u": {}, "check": null, "go": null, "leave": null}
	var maxt := max_tries(T)
	var bins: Array = o.bins
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.intro))))
		if o.has("show"):
			o.show.call(body)
		var head: Label = T.ui.label("Bins: " + " · ".join(bins.map(func(b): return str(b.label))), "Muted")
		body.add_child(head)
		for it in o.items:
			var row: HBoxContainer = T.ui.hbox(10)
			var l: Label = T.ui.label(str(it.text))
			l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(l)
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(210, 44)
			ob.fit_to_longest_item = false
			ob.add_item("Choose…")
			for b in bins:
				ob.add_item(str(b.label))
			ob.select(0)
			row.add_child(ob)
			body.add_child(row)
			var note: Label = T.ui.label("", "Muted")
			note.visible = false
			body.add_child(note)
			var ans := -1
			for i in bins.size():
				if str(bins[i].id) == str(it.bin):
					ans = i
			st.u[it.id] = {"ob": ob, "note": note, "tries": 0, "tier": "", "ans": ans, "it": it}
		var fb: Label = T.ui.label("", "Strong")
		body.add_child(fb)
		st.leave = _leave_btn(T, p, o, done)
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		p.foot.add_child(check)
		p.foot.add_child(go)
		st.check = check
		st.go = go
		check.pressed.connect(func():
			var missing := false
			for it in o.items:
				var u: Dictionary = st.u[it.id]
				if u.tier == "" and u.ob.selected <= 0:
					missing = true
			if missing:
				fb.text = "Put every one in a bin first."
				col(fb, UI.BAD)
				return
			if st.leave != null:
				st.leave.visible = false
			var wrong := 0
			for it in o.items:
				var u: Dictionary = st.u[it.id]
				if u.tier != "":
					continue
				u.tries += 1
				var right: bool = u.ob.selected - 1 == int(u.ans)
				if right or u.tries >= maxt:
					u.tier = tier_of(u.tries) if right else "later"
					u.ob.select(int(u.ans) + 1)
					u.ob.disabled = true
					u.note.visible = true
					u.note.text = ("✓ " if right else "It goes in " + str(bins[u.ans].label) + ". ") + str(it.get("why", ""))
					col(u.note, UI.GOOD if right else UI.MUTED)
				else:
					wrong += 1
					u.note.visible = T.mode() == "gentle"
					u.note.text = "Not that bin. " + str(it.get("why_hint", "Think about what it really is."))
					col(u.note, UI.BAD)
			if wrong > 0:
				fb.text = "%d not right yet. Look again and check." % wrong
				col(fb, UI.BAD)
				return
			fb.text = str(o.get("fin", "All sorted."))
			col(fb, UI.GOOD)
			check.visible = false
			go.visible = true
			go.call_deferred("grab_focus"))
		go.pressed.connect(func():
			var tiers := []
			for it in o.items:
				tiers.append(st.u[it.id].tier)
			var t := worst(tiers)
			if o.has("key"):
				T.record(str(o.key), str(o.get("label", o.title)), t)
			done.call(t))
	var solve := func(how: String) -> void:
		if st.go.visible:
			st.go.pressed.emit()
			return
		for it in o.items:
			var u: Dictionary = st.u[it.id]
			if u.tier == "":
				var good: bool = how == "right" or (how == "second" and u.tries >= 1)
				u.ob.select(int(u.ans) + 1 if good else (int(u.ans) + 1) % bins.size() + 1)
		st.check.pressed.emit()
	return await T.box(str(o.get("kind", "sort")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Inspect a scene: tap the problems, leave the fine parts ──
static func inspect(T, o: Dictionary) -> String:
	var st := {"on": {}, "tries": 0, "tier": "", "check": null, "go": null, "btn": {}, "leave": null}
	var maxt := max_tries(T)
	var spots: Array = o.spots
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.intro))))
		if o.get("ref") is Callable or (o.get("ref") is String and str(o.get("ref", "")) != ""):
			body.add_child(T.ui.label(str(o.get("refLabel", "Reference")), "Kicker"))
			if o.get("ref") is Callable:
				var rv: VBoxContainer = T.ui.vbox(4)
				o.ref.call(rv)
				body.add_child(rv)
			else:
				body.add_child(T.ui.rich(T.fill(str(o.ref))))
		body.add_child(T.ui.label(str(o.get("find", "Tap every problem.")), "Strong"))
		var g := GridContainer.new()
		g.columns = int(o.get("cols", 2))
		g.add_theme_constant_override("h_separation", 10)
		g.add_theme_constant_override("v_separation", 10)
		for s in spots:
			var b := Button.new()
			b.toggle_mode = true
			b.text = str(s.label)
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.custom_minimum_size = Vector2(260, 64)
			b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			b.toggled.connect(func(on): st.on[s.id] = on)
			g.add_child(b)
			st.btn[s.id] = b
		body.add_child(g)
		var fb: Label = T.ui.label("", "Strong")
		body.add_child(fb)
		var why: VBoxContainer = T.ui.vbox(4)
		body.add_child(why)
		st.leave = _leave_btn(T, p, o, done)
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		p.foot.add_child(check)
		p.foot.add_child(go)
		st.check = check
		st.go = go
		check.pressed.connect(func():
			if st.leave != null:
				st.leave.visible = false
			st.tries += 1
			var missed := []
			var extra := []
			for s in spots:
				var on: bool = st.on.get(s.id, false)
				if s.get("bad", false) and not on:
					missed.append(s)
				if not s.get("bad", false) and on:
					extra.append(s)
			var right: bool = missed.is_empty() and extra.is_empty()
			if right or st.tries >= maxt:
				st.tier = tier_of(st.tries) if right else "later"
				fb.text = "You found them all." if right else "Here they are."
				col(fb, UI.GOOD if right else UI.MUTED)
				for c in why.get_children():
					c.queue_free()
				for s in spots:
					var b: Button = st.btn[s.id]
					b.set_pressed_no_signal(s.get("bad", false))
					b.disabled = true
					var l: Label = T.ui.label(("✗ " + str(s.label) + ": " + str(s.why)) if s.get("bad", false) else ("✓ " + str(s.label) + ": " + str(s.get("fine", "That part is fine."))), "Muted")
					why.add_child(l)
				check.visible = false
				go.visible = true
				go.call_deferred("grab_focus")
				return
			var bits := []
			if missed.size():
				bits.append("%d still to find" % missed.size())
			if extra.size():
				bits.append("%d you tapped %s fine" % [extra.size(), "is" if extra.size() == 1 else "are"])
			fb.text = "Not yet: " + ", ".join(bits) + "." + ((" " + str(missed[0].get("hint", ""))) if T.mode() == "gentle" and missed.size() else "")
			col(fb, UI.BAD))
		go.pressed.connect(func():
			if o.has("key"):
				T.record(str(o.key), str(o.get("label", o.title)), st.tier)
			done.call(st.tier))
	var solve := func(how: String) -> void:
		if st.go.visible:
			st.go.pressed.emit()
			return
		var good: bool = how == "right" or (how == "second" and st.tries >= 1)
		for s in spots:
			var want: bool = s.get("bad", false) if good else not s.get("bad", false)
			st.btn[s.id].button_pressed = want
		st.check.pressed.emit()
	return await T.box(str(o.get("kind", "inspect")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Chips: pick tags in groups, plus short texts ──
static func chips(T, o: Dictionary) -> Dictionary:
	var st := {"sel": {}, "txt": {}, "save": null, "btn": {}}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.intro))))
		var note: Label = T.ui.label("", "Muted")
		var save: Button = T.ui.button(str(o.get("save", "Save")), true)
		var upd := func() -> void:
			var ok := true
			for g in o.groups:
				var n: int = st.sel[g.k].size()
				ok = ok and n >= int(g.min) and n <= int(g.max)
			for t in o.get("texts", []):
				ok = ok and st.txt[t.k].text.strip_edges().length() >= int(t.get("min", 3))
			save.disabled = not ok
			note.text = "" if ok else "Pick the number asked for in each group, and fill in each line."
		for g in o.groups:
			st.sel[g.k] = []
			body.add_child(T.ui.label("%s (pick %s)" % [g.label, str(g.min) if int(g.min) == int(g.max) else "%d to %d" % [int(g.min), int(g.max)]], "Strong"))
			var flow := HFlowContainer.new()
			flow.add_theme_constant_override("h_separation", 8)
			flow.add_theme_constant_override("v_separation", 8)
			for op in g.opts:
				var b := Button.new()
				b.toggle_mode = true
				b.text = str(op.label)
				b.custom_minimum_size = Vector2(0, 44)
				var gk: String = g.k
				var ok_: String = op.k
				b.toggled.connect(func(on):
					var arr: Array = st.sel[gk]
					if on and not arr.has(ok_):
						if arr.size() >= int(g.max):
							b.set_pressed_no_signal(false)
							return
						arr.append(ok_)
					elif not on:
						arr.erase(ok_)
					upd.call())
				flow.add_child(b)
				st.btn["%s/%s" % [gk, ok_]] = b
			body.add_child(flow)
		for t in o.get("texts", []):
			body.add_child(T.ui.label(str(t.label), "Strong"))
			var f := LineEdit.new()
			f.custom_minimum_size = Vector2(0, 44)
			f.text_changed.connect(func(_s): upd.call())
			body.add_child(f)
			st.txt[t.k] = f
		body.add_child(note)
		p.foot.add_child(save)
		st.save = save
		save.pressed.connect(func():
			var out := {}
			for g in o.groups:
				out[g.k] = (st.sel[g.k] as Array).duplicate()
			for t in o.get("texts", []):
				out[t.k] = st.txt[t.k].text.strip_edges()
			done.call(out))
		upd.call()
	var solve := func(_how: String) -> void:
		for g in o.groups:
			if (st.sel[g.k] as Array).size() < int(g.min):
				for i in int(g.min):
					st.btn["%s/%s" % [g.k, g.opts[i].k]].button_pressed = true
		for t in o.get("texts", []):
			if st.txt[t.k].text == "":
				st.txt[t.k].text = "Test player's answer"
				st.txt[t.k].text_changed.emit(st.txt[t.k].text)
		if not st.save.disabled:
			st.save.pressed.emit()
	var res: Dictionary = await T.box(str(o.get("kind", "chips")), str(o.title), build, solve, str(o.get("kicker", "")), true)
	var lines := []
	for g in o.groups:
		var names: Array = (res[g.k] as Array).map(func(k):
			for op in g.opts:
				if op.k == k:
					return op.label
			return k)
		lines.append("%s: %s" % [g.label, ", ".join(names)])
	for t in o.get("texts", []):
		lines.append("%s: %s" % [t.label, res[t.k]])
	T.S.typed[str(o.id)] = {"prompt": str(o.title), "text": "\n".join(lines)}
	return res


# ── Order: put items in order. A ranking is not graded; with o.answer it is (v1's STAR order). ──
static func order(T, o: Dictionary) -> Variant:
	var graded: bool = o.has("answer")
	var start: Array = (o.start if o.has("start") else o.items.map(func(i): return i.id)).duplicate()
	var st := {"ids": start, "list": null, "save": null, "go": null, "fb": null, "tries": 0, "tier": "", "fin": false}
	var maxt := max_tries(T)
	var by := {}
	for it in o.items:
		by[it.id] = it
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.intro))))
		body.add_child(T.ui.label("↑ " + str(o.get("top", "First")), "Muted"))
		var list: VBoxContainer = T.ui.vbox(6)
		body.add_child(list)
		body.add_child(T.ui.label("↓ " + str(o.get("bottom", "Last")), "Muted"))
		st.list = list
		var fb: Label = T.ui.label("", "Strong")
		body.add_child(fb)
		st.fb = fb
		var redraw := func(me: Callable) -> void:
			for c in list.get_children():
				c.queue_free()
			for i in st.ids.size():
				var row: HBoxContainer = T.ui.hbox(8)
				var l: Label = T.ui.label("%d. %s" % [i + 1, by[st.ids[i]].text], "Strong")
				l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				row.add_child(l)
				var ii: int = i
				var up: Button = T.ui.button("Up", false, func():
					if ii > 0:
						var t = st.ids[ii - 1]
						st.ids[ii - 1] = st.ids[ii]
						st.ids[ii] = t
						me.call(me))
				up.disabled = i == 0
				up.tooltip_text = "Move up"
				var dn: Button = T.ui.button("Down", false, func():
					if ii < st.ids.size() - 1:
						var t = st.ids[ii + 1]
						st.ids[ii + 1] = st.ids[ii]
						st.ids[ii] = t
						me.call(me))
				dn.disabled = i == st.ids.size() - 1
				row.add_child(up)
				row.add_child(dn)
				list.add_child(row)
		redraw.call(redraw)
		var save: Button = T.ui.button(str(o.get("save", "Save my order")), true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		st.save = save
		st.go = go
		var finish := func(tier: String) -> void:
			if graded and o.has("key"):
				T.record(str(o.key), str(o.get("label", o.title)), tier)
			done.call(tier if graded else st.ids.duplicate())
		var check := func() -> void:
			st.tries += 1
			var ans: Array = o.answer
			var right := true
			var n := 0
			for i in st.ids.size():
				if str(st.ids[i]) == str(ans[i]):
					n += 1
				else:
					right = false
			if right or st.tries >= maxt:
				st.tier = tier_of(st.tries) if right else "later"
				st.fin = true
				fb.text = str(o.get("fin", "That’s the order.")) if right else "Here is the right order: " + ", ".join(ans.map(func(k): return str(by[k].text)))
				col(fb, UI.GOOD if right else UI.MUTED)
				save.visible = false
				go.visible = true
				go.call_deferred("grab_focus")
			else:
				fb.text = "Not yet. " + str(o.get("hint", "Look at the order again.")) if T.mode() == "gentle" else "Not yet. " + str(n) + " of " + str(st.ids.size()) + " are in the right place."
				col(fb, UI.BAD)
		save.pressed.connect(func(): if graded: check.call() else: done.call(st.ids.duplicate()))
		go.pressed.connect(func(): finish.call(st.tier))
		p.foot.add_child(save)
		p.foot.add_child(go)
	var solve := func(how: String) -> void:
		if st.go != null and st.go.visible:
			st.go.pressed.emit()
			return
		if not graded:
			st.save.pressed.emit()
			return
		if how == "right":
			st.ids = o.answer.duplicate()
			st.save.pressed.emit()
		elif how == "second":
			st.ids = o.answer.duplicate()
			var t = st.ids[0]
			st.ids[0] = st.ids[st.ids.size() - 1]
			st.ids[st.ids.size() - 1] = t
			st.save.pressed.emit()
			if not st.fin:
				st.ids = o.answer.duplicate()
				st.save.pressed.emit()
		else:
			for _r in max_tries(T):
				if st.fin:
					break
				st.ids = o.answer.duplicate()
				st.ids.reverse()
				st.save.pressed.emit()
	var res = await T.box(str(o.get("kind", "order")), str(o.title), build, solve, str(o.get("kicker", "")), true)
	if graded:
		return res
	T.S.typed[str(o.id)] = {"prompt": str(o.title), "text": ", ".join(res.map(func(k): return str(by[k].text)))}
	return res


# ── Pick one option card, and give a reason ──
static func pick(T, o: Dictionary) -> Dictionary:
	var no_reason: bool = bool(o.get("noReason", o.get("no_reason", false)))
	var minlen := int(o.get("min", 8))
	var st := {"pick": "", "save": null, "btn": {}, "reason": null, "trade": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		var g := GridContainer.new()
		g.columns = int(o.get("cols", 2))
		g.add_theme_constant_override("h_separation", 10)
		g.add_theme_constant_override("v_separation", 10)
		var save: Button = T.ui.button(str(o.get("save", o.get("saveText", "Save my pick"))), true)
		var upd := func() -> void:
			var ok: bool = st.pick != ""
			if not no_reason:
				ok = ok and st.reason.text.strip_edges().length() >= minlen
			if st.trade != null:
				ok = ok and st.trade.text.strip_edges().length() >= minlen
			save.disabled = not ok
		for op in o.options:
			var b := Button.new()
			b.toggle_mode = true
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			var txt := (str(op.get("icon", "")) + "  " if op.has("icon") else "") + str(op.title)
			var lines: Array = op.get("lines", [])
			if lines.size():
				txt += "\n" + "\n".join(lines.map(func(l): return "%s: %s" % [l[0], l[1]]))
			if op.has("note"):
				txt += "\n" + str(op.note)
			b.text = txt
			b.custom_minimum_size = Vector2(300, 96)
			b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			var k: String = op.k
			b.pressed.connect(func():
				st.pick = k
				for kk in st.btn:
					st.btn[kk].set_pressed_no_signal(kk == k)
				upd.call())
			g.add_child(b)
			st.btn[k] = b
		body.add_child(g)
		if not no_reason:
			body.add_child(T.ui.label(str(o.get("reason", o.get("reasonPrompt", "Why?"))), "Strong"))
			var r := LineEdit.new()
			r.custom_minimum_size = Vector2(0, 44)
			r.text_changed.connect(func(_s): upd.call())
			body.add_child(r)
			st.reason = r
		if o.has("tradeoff"):
			body.add_child(T.ui.label(str(o.tradeoff), "Strong"))
			var t := LineEdit.new()
			t.custom_minimum_size = Vector2(0, 44)
			t.text_changed.connect(func(_s): upd.call())
			body.add_child(t)
			st.trade = t
		var foot := str(o.get("foot", o.get("footNote", "")))
		if foot != "":
			body.add_child(T.ui.label(foot, "Muted"))
		p.foot.add_child(save)
		st.save = save
		save.pressed.connect(func(): done.call({"pick": st.pick, "reason": st.reason.text.strip_edges() if st.reason != null else "", "tradeoff": st.trade.text.strip_edges() if st.trade != null else ""}))
		upd.call()
	var solve := func(how: String) -> void:
		if st.pick == "":   # the test player: o.bot (or the first option); with auto=wrong, o.botWrong when the pick decides an outcome
			var first_k := str(o.get("botWrong", o.get("bot", o.options[0].k)) if how == "wrong" else o.get("bot", o.options[0].k))
			st.btn[first_k].pressed.emit()
		if st.reason != null and st.reason.text == "":
			st.reason.text = "Test player's reason"
			st.reason.text_changed.emit(st.reason.text)
		if st.trade != null and st.trade.text == "":
			st.trade.text = "Test player's trade-off"
			st.trade.text_changed.emit(st.trade.text)
		if not st.save.disabled:
			st.save.pressed.emit()
	var res: Dictionary = await T.box(str(o.get("kind", "pick")), str(o.title), build, solve, str(o.get("kicker", "")), true)
	var title := ""
	for op in o.options:
		if op.k == res.pick:
			title = str(op.title)
	T.S.typed[str(o.id)] = {"prompt": str(o.title), "text": "%s%s%s" % [title, (". Why: " + str(res.reason)) if str(res.get("reason", "")) != "" else "", (" Trade-off: " + str(res.tradeoff)) if str(res.get("tradeoff", "")) != "" else ""]}
	return res


# ── Two or more typed amounts in one panel (v1's api.calc). A field with "unit" is not money: ans is hundredths of that unit. ──
static func _parse_unit(t) -> Variant:
	var s := str(t).strip_edges().replace("$", "").replace(",", "").replace(" ", "").replace("−", "-").replace("–", "-")
	if s == "" or s == "." or s == "-" or not s.is_valid_float():
		return null
	return roundi(s.to_float() * 100.0)


static func _unit_text(c: int, unit: String) -> String:
	var v := float(c) / 100.0
	var s: String
	var r := roundf(v)
	if absf(v - r) < 0.0001:
		s = str(int(r))
	else:
		s = String.num(v, 2)
		while s.ends_with("0"):
			s = s.substr(0, s.length() - 1)
		if s.ends_with("."):
			s = s.substr(0, s.length() - 1)
	return "%s %s%s" % [s, unit, "" if is_equal_approx(v, 1.0) else "s"]


static func calc2(T, o: Dictionary) -> String:
	var fields: Array = o.fields
	var st := {"u": {}, "tries": {}, "tier": {}, "check": null, "go": null, "fb": null}
	var maxt := max_tries(T)
	var show_ans := func(f: Dictionary) -> String:
		if f.has("fmt"):
			return str(f.fmt.call(int(f.ans)))
		return _unit_text(int(f.ans), str(f.unit)) if f.has("unit") else Money.fmt(int(f.ans))
	var is_right := func(f: Dictionary, v: int) -> bool:
		if absi(v - int(f.ans)) <= 2:
			return true
		for a in f.get("alts", []):
			if absi(v - int(a)) <= 2:
				return true
		return false
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		if o.has("show"):
			o.show.call(body)
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		for i in fields.size():
			var f: Dictionary = fields[i]
			var row: HBoxContainer = T.ui.hbox(10)
			var col: VBoxContainer = T.ui.vbox(0)
			col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			col.add_child(T.ui.label(str(f.name), "Strong"))
			if f.has("sub"):
				col.add_child(T.ui.label(str(f.sub), "Muted"))
			row.add_child(col)
			var inp := LineEdit.new()
			inp.custom_minimum_size = Vector2(160, 44)
			inp.placeholder_text = ("0" if (f.has("unit") or f.has("fmt")) else "$0.00")
			row.add_child(inp)
			body.add_child(row)
			var fb: Label = T.ui.label("", "Muted")
			body.add_child(fb)
			st.u[i] = {"inp": inp, "fb": fb}
			st.tries[i] = 0
			st.tier[i] = ""
		var banner: Label = T.ui.label("", "Strong")
		body.add_child(banner)
		st.fb = banner
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		p.foot.add_child(check)
		p.foot.add_child(go)
		st.check = check
		st.go = go
		var all_done := func() -> bool:
			for i in fields.size():
				if str(st.tier[i]) == "":
					return false
			return true
		check.pressed.connect(func():
			for i in fields.size():
				if str(st.tier[i]) != "":
					continue
				var f: Dictionary = fields[i]
				var u: Dictionary = st.u[i]
				var v = _parse_unit(u.inp.text) if (f.has("unit") or f.has("fmt")) else Money.parse(u.inp.text)
				if v == null:
					u.fb.text = "Type a number%s." % (" like 4.5" if (f.has("unit") or f.has("fmt")) else " like 12.50")
					col(u.fb, UI.BAD)
					continue
				st.tries[i] = int(st.tries[i]) + 1
				var right: bool = is_right.call(f, int(v))
				if right or int(st.tries[i]) >= maxt:
					st.tier[i] = tier_of(int(st.tries[i])) if right else "later"
					u.fb.text = ("✓ " if right else "It is " + show_ans.call(f) + ". ") + str(f.get("why", ""))
					col(u.fb, UI.GOOD if right else UI.MUTED)
					u.inp.editable = false
					if o.has("key"):
						T.record("%s-%d" % [str(o.key), i], "%s: %s" % [str(o.get("label", o.title)), str(f.name)], str(st.tier[i]))
				elif T.mode() == "gentle" and f.has("hint"):
					u.fb.text = "Not yet. " + str(f.hint)
					col(u.fb, UI.BAD)
				else:
					u.fb.text = "Not yet. Try again."
					col(u.fb, UI.BAD)
			if all_done.call():
				var tiers := []
				for i in fields.size():
					tiers.append(st.tier[i])
				var t: String = worst(tiers)
				banner.text = "All right on the first try!" if t == "first" else ("All right by the second try." if t == "second" else "Done. Some answers were shown.")
				col(banner, UI.GOOD if t != "later" else UI.MUTED)
				check.visible = false
				go.visible = true
				go.call_deferred("grab_focus"))
		go.pressed.connect(func():
			var tiers := []
			for i in fields.size():
				tiers.append(st.tier[i])
			done.call(worst(tiers)))
	var solve := func(how: String) -> void:
		if st.go != null and st.go.visible:
			st.go.pressed.emit()
			return
		var fill := func(right: bool) -> void:
			for i in fields.size():
				if str(st.tier[i]) != "":
					continue
				var f: Dictionary = fields[i]
				var ans: int = int(f.ans)
				var bad: int = ans + (300 if (f.has("unit") or f.has("fmt")) else 1000)
				var show_c: int = ans if right else bad
				if (f.has("unit") or f.has("fmt")):
					st.u[i].inp.text = str(float(show_c) / 100.0)
				else:
					st.u[i].inp.text = Money.fmt(show_c)
		if how == "right":
			fill.call(true)
			st.check.pressed.emit()
		elif how == "second":
			fill.call(false)
			st.check.pressed.emit()
			if not st.go.visible:
				fill.call(true)
				st.check.pressed.emit()
		else:
			for _r in maxt:
				if st.go.visible:
					break
				fill.call(false)
				st.check.pressed.emit()
	return await T.box(str(o.get("kind", "calc")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Timeline: "run it": rows and a total, nothing to answer (v1's timeline) ──
static func timeline(T, o: Dictionary) -> void:
	var st := {"go": null}
	var fmtf: Callable = o.get("total", {}).get("fmt", func(c): return Money.fmt(c))
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		for r in o.rows:
			var row: HBoxContainer = T.ui.hbox(10)
			var lab: Label = T.ui.label(str(r.label), "Strong")
			lab.custom_minimum_size = Vector2(150, 0)
			row.add_child(lab)
			var val: RichTextLabel = T.ui.rich(str(r.get("html", "")))
			val.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(val)
			body.add_child(row)
		if o.has("total"):
			var tot: Dictionary = o.total
			body.add_child(T.ui.label(str(tot.label) + " " + str(fmtf.call(tot.to)), "Strong"))
		if str(o.get("outro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.outro))))
		var go: Button = T.ui.button(str(o.get("doneText", "OK")), true, func(): done.call(null))
		p.foot.add_child(go)
		st.go = go
	var solve := func(_how: String) -> void:
		if st.go != null:
			st.go.pressed.emit()
	await T.box("timeline", str(o.title), build, solve, str(o.get("kicker", "")), bool(o.get("wide", false)))


# ── Check: sign or dispute a document with at most one root mistake (v1's check) ──
static func check(T, o: Dictionary) -> String:
	var rows: Array = o.rows
	var root := str(o.get("root", ""))
	var follows: Dictionary = o.get("follows", {})
	var st := {"flag": "", "misses": 0, "warned": false, "fin": false, "tier": "", "go": null, "dispute": null, "sign": null}
	var name_of := func(k: String) -> String:
		for r in rows:
			if str(r.k) == k:
				return str(r.name)
		return k
	var explain := func(k: String) -> String:
		var e = o.get("explain", {})
		if e is Callable:
			return str(e.call(k))
		return str((e as Dictionary).get(k, "That line checks out."))
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro) + " " + str(o.get("tapLine", "Is a line wrong? Tap it, then dispute it.")))))
		if o.has("facts"):
			body.add_child(T.ui.rich(T.fill(str(o.facts))))
		if o.has("show"):
			o.show.call(body)
		if o.has("head"):
			body.add_child(T.ui.label(str(o.head), "Strong"))
		var list: VBoxContainer = T.ui.vbox(6)
		var fb: Label = T.ui.label("", "Strong")
		var go: Button = T.ui.button(str(o.get("doneText", "Done")), true)
		go.visible = false
		var dispute: Button = T.ui.button(str(o.get("disputeLabel", "Dispute the flagged line")), true)
		var sign: Button = T.ui.button(str(o.get("signLabel", "Sign it")))
		var leave: Button = T.ui.button("Leave it for now")
		dispute.disabled = true
		p.foot.add_child(dispute)
		p.foot.add_child(sign)
		p.foot.add_child(leave)
		p.foot.add_child(go)
		st.go = go
		var finish := func(ok: bool, result: String, line: String) -> void:
			st.fin = true
			st.tier = "later" if not ok else ("first" if int(st.misses) == 0 else ("second" if int(st.misses) == 1 else "later"))
			o.out = {"result": result, "misses": int(st.misses)}
			fb.text = line
			col(fb, UI.GOOD if ok else UI.BAD)
			dispute.visible = false
			sign.visible = false
			leave.visible = false
			go.visible = true
			if o.has("key"):
				T.record(str(o.key), str(o.get("label", o.title)), st.tier)
			go.call_deferred("grab_focus")
		var btns := {}
		for r in rows:
			var b := Button.new()
			b.toggle_mode = true
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.text = str(r.name) + (("    " + str(r.val)) if str(r.get("val", "")) != "" else "") + ("\n" + str(r.sub) if str(r.get("sub", "")) != "" else "")
			b.custom_minimum_size = Vector2(0, 52)
			var k: String = str(r.k)
			b.toggled.connect(func(on):
				st.flag = k if on else ""
				if on:
					for kk in btns:
						if kk != k:
							btns[kk].set_pressed_no_signal(false)
				dispute.disabled = str(st.flag) == "")
			list.add_child(b)
			btns[k] = b
		body.add_child(list)
		body.add_child(fb)
		var do_dispute := func() -> void:
			if str(st.flag) == "":
				return
			if root != "" and str(st.flag) == root:
				finish.call(true, "caught", str(o.get("rightLine", "Caught it! The " + name_of.call(root) + " line was wrong.")))
				return
			st.misses = int(st.misses) + 1
			fb.text = str(o.get("followLine", "That line is wrong because a line above it is wrong. Where does the mistake start.")) if follows.has(str(st.flag)) else explain.call(str(st.flag))
			col(fb, UI.BAD)
			if btns.has(str(st.flag)):
				btns[str(st.flag)].set_pressed_no_signal(false)
			st.flag = ""
			dispute.disabled = true
		var do_sign := func() -> void:
			if root == "":
				finish.call(true, "ok", str(o.get("okLine", "Every line checks out.")))
				return
			if T.mode() == "gentle" and not st.warned:
				st.warned = true
				st.misses = int(st.misses) + 1
				fb.text = str(o.get("warnLine", "Wait! One line does not match the facts. Check again, or sign anyway."))
				col(fb, UI.BAD)
				return
			st.misses = 9
			finish.call(false, "signed", str(o.get("badLine", "Signed with a mistake. The " + name_of.call(root) + " line was wrong.")))
		st.dispute = do_dispute
		st.sign = do_sign
		dispute.pressed.connect(do_dispute)
		sign.pressed.connect(do_sign)
		leave.pressed.connect(func(): done.call(""))
		go.pressed.connect(func(): done.call(st.tier))
	var solve := func(how: String) -> void:
		if st.go != null and st.go.visible:
			st.go.pressed.emit()
			return
		if st.fin:
			return
		var other := ""
		for r in rows:
			if str(r.k) != root and not follows.has(str(r.k)):
				other = str(r.k)
				break
		if root == "":
			st.sign.call()
		elif how == "right":
			st.flag = root
			st.dispute.call()
		elif how == "second":
			if other != "":
				st.flag = other
				st.dispute.call()
			if not st.fin:
				st.flag = root
				st.dispute.call()
		else:
			st.sign.call()
			if not st.fin:
				st.sign.call()
			if not st.fin:
				st.sign.call()
	return await T.box(str(o.get("kind", "check")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Proof: for each item, choose what went wrong (v1's proof) ──
static func proof(T, o: Dictionary) -> String:
	var items: Array = o.items
	var choices: Array = o.choices
	var maxt := max_tries(T)
	var st := {"u": {}, "check": null, "go": null, "fb": null}
	for it in items:
		st.u[it.id] = {"ob": null, "fb": null, "tries": 0, "tier": ""}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		for it in items:
			body.add_child(T.ui.label(str(it.title), "Strong"))
			if it.has("facts"):
				body.add_child(T.ui.label(str(it.facts), "Muted"))
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(0, 44)
			ob.add_item(str(o.get("ask", "What went wrong?")) + " …")
			for c in choices:
				ob.add_item(str(c.label))
			ob.select(0)
			body.add_child(ob)
			var fb: Label = T.ui.label("", "Muted")
			body.add_child(fb)
			st.u[it.id].ob = ob
			st.u[it.id].fb = fb
		var banner: Label = T.ui.label("", "Strong")
		body.add_child(banner)
		st.fb = banner
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button(str(o.get("doneText", "Done")), true)
		go.visible = false
		p.foot.add_child(check)
		p.foot.add_child(go)
		st.check = check
		st.go = go
		var all_done := func() -> bool:
			for it in items:
				if str(st.u[it.id].tier) == "":
					return false
			return true
		check.pressed.connect(func():
			for it in items:
				var u: Dictionary = st.u[it.id]
				if str(u.tier) != "":
					continue
				if int(u.ob.selected) <= 0:
					u.fb.text = "Choose one."
					col(u.fb, UI.BAD)
					continue
				u.tries = int(u.tries) + 1
				var k: String = str(choices[int(u.ob.selected) - 1].k)
				var right: bool = k == str(it.ans)
				if right or int(u.tries) >= maxt:
					u.tier = tier_of(int(u.tries)) if right else "later"
					u.ob.disabled = true
					u.fb.text = "✓ Proved." if right else "It was: " + str(_label_of(choices, str(it.ans))) + "."
					col(u.fb, UI.GOOD if right else UI.MUTED)
					if o.has("keyPrefix"):
						T.record(str(o.keyPrefix) + str(it.id), str(o.get("labelPrefix", "")) + str(it.title), str(u.tier))
				else:
					u.fb.text = "Not that one. Look again."
					col(u.fb, UI.BAD)
			if all_done.call():
				var tiers := []
				for it in items:
					tiers.append(st.u[it.id].tier)
				var t: String = worst(tiers)
				banner.text = str(o.get("doneLine", "All proved."))
				col(banner, UI.GOOD)
				check.visible = false
				go.visible = true
				go.call_deferred("grab_focus"))
		go.pressed.connect(func():
			var tiers := []
			for it in items:
				tiers.append(st.u[it.id].tier)
			done.call(worst(tiers)))
	var solve := func(how: String) -> void:
		if st.go != null and st.go.visible:
			st.go.pressed.emit()
			return
		var fill := func(right: bool) -> void:
			for it in items:
				var u: Dictionary = st.u[it.id]
				if str(u.tier) != "":
					continue
				var want := str(it.ans)
				if not right:
					for c in choices:
						if str(c.k) != str(it.ans):
							want = str(c.k)
							break
				for i in choices.size():
					if str(choices[i].k) == want:
						u.ob.select(i + 1)
		if how == "right":
			fill.call(true)
			st.check.pressed.emit()
		elif how == "second":
			fill.call(false)
			st.check.pressed.emit()
			if not st.go.visible:
				fill.call(true)
				st.check.pressed.emit()
		else:
			for _r in maxt:
				if st.go.visible:
					break
				fill.call(false)
				st.check.pressed.emit()
	return await T.box(str(o.get("kind", "proof")), str(o.title), build, solve, str(o.get("kicker", "")), true)


static func _label_of(choices: Array, k: String) -> String:
	for c in choices:
		if str(c.k) == k:
			return str(c.label)
	return k


# ── Fix: set each setting to the right option (v1's fix) ──
static func fix(T, o: Dictionary) -> String:
	var settings: Array = o.settings
	var maxt := max_tries(T)
	var st := {"u": {}, "check": null, "go": null, "fb": null}
	for s in settings:
		st.u[s.k] = {"ob": null, "fb": null, "tries": 0, "tier": ""}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		for s in settings:
			var row: HBoxContainer = T.ui.hbox(10)
			var lab: Label = T.ui.label(str(s.name), "Strong")
			lab.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(lab)
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(220, 44)
			ob.add_item("Choose…")
			for op in s.opts:
				ob.add_item(str(op))
			ob.select(0)
			row.add_child(ob)
			body.add_child(row)
			var fb: Label = T.ui.label("", "Muted")
			body.add_child(fb)
			st.u[s.k].ob = ob
			st.u[s.k].fb = fb
		var banner: Label = T.ui.label("", "Strong")
		body.add_child(banner)
		st.fb = banner
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button(str(o.get("doneText", "Done")), true)
		go.visible = false
		p.foot.add_child(check)
		p.foot.add_child(go)
		st.check = check
		st.go = go
		var all_done := func() -> bool:
			for s in settings:
				if str(st.u[s.k].tier) == "":
					return false
			return true
		check.pressed.connect(func():
			for s in settings:
				var u: Dictionary = st.u[s.k]
				if str(u.tier) != "":
					continue
				if int(u.ob.selected) <= 0:
					u.fb.text = "Choose one."
					col(u.fb, UI.BAD)
					continue
				u.tries = int(u.tries) + 1
				var right: bool = int(u.ob.selected) - 1 == int(s.right)
				if right or int(u.tries) >= maxt:
					u.tier = tier_of(int(u.tries)) if right else "later"
					u.ob.select(int(s.right) + 1)
					u.ob.disabled = true
					u.fb.text = "✓" if right else "It is: " + str(s.opts[int(s.right)]) + "."
					col(u.fb, UI.GOOD if right else UI.MUTED)
					if o.has("keyPrefix"):
						T.record(str(o.keyPrefix) + str(s.k), str(o.get("labelPrefix", "")) + str(s.name), str(u.tier))
				else:
					u.fb.text = str(s.get("hint", "Not yet.")) if T.mode() == "gentle" else "Not yet."
					col(u.fb, UI.BAD)
			if all_done.call():
				var tiers := []
				for s in settings:
					tiers.append(st.u[s.k].tier)
				var t: String = worst(tiers)
				banner.text = str(o.get("doneLine", "Fixed."))
				col(banner, UI.GOOD if t != "later" else UI.MUTED)
				check.visible = false
				go.visible = true
				go.call_deferred("grab_focus"))
		go.pressed.connect(func():
			var tiers := []
			for s in settings:
				tiers.append(st.u[s.k].tier)
			done.call(worst(tiers)))
	var solve := func(how: String) -> void:
		if st.go != null and st.go.visible:
			st.go.pressed.emit()
			return
		var fill := func(right: bool) -> void:
			for s in settings:
				var u: Dictionary = st.u[s.k]
				if str(u.tier) != "":
					continue
				var idx: int = int(s.right) if right else (int(s.right) + 1) % (s.opts as Array).size()
				u.ob.select(idx + 1)
		if how == "right":
			fill.call(true)
			st.check.pressed.emit()
		elif how == "second":
			fill.call(false)
			st.check.pressed.emit()
			if not st.go.visible:
				fill.call(true)
				st.check.pressed.emit()
		else:
			for _r in maxt:
				if st.go.visible:
					break
				fill.call(false)
				st.check.pressed.emit()
	return await T.box(str(o.get("kind", "fix")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── The hero beat ──
static func hero(T, o: Dictionary) -> void:
	await T.say(str(o.who), o.lines)
	for t in o.get("thanks", []):
		await T.say(str(t[0]), t[1])
	T.banner(str(o.kicker), T.fill(str(o.title)))
	T.confetti()
	T.toast("Added to your Bag: " + str(o.medal))
	if o.has("reply"):
		await T.say(str(o.get("reply_who", "you")), o.reply)   # v1: the reply is always yours



## A question asked with T.ask → the pay rule's grade.
static func askGrade(r: Dictionary) -> String:
	if bool(r.get("first", false)):
		return "first"
	return "second" if int(r.get("picks", 0)) == 2 else "later"


## A small document: a bordered box with a head and rows [name, sub, amount, tone ("ded"|"net")].
static func doc(T, body: Control, head: String, lines: Array, foot := "") -> void:
	var box := PanelContainer.new()
	var v: VBoxContainer = T.ui.vbox(2)
	box.add_child(v)
	if head != "":
		v.add_child(T.ui.label(head, "Strong"))
	for l in lines:
		var h: HBoxContainer = T.ui.hbox(6)
		var sub := ("  ·  " + str(l[1])) if l.size() > 1 and str(l[1]) != "" else ""
		var what: Label = T.ui.label(str(l[0]) + sub)
		what.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(what)
		var amt: Label = T.ui.label(str(l[2]) if l.size() > 2 else "", "Strong", false)
		if l.size() > 3 and str(l[3]) != "":
			col(amt, UI.BAD if str(l[3]) == "ded" else (UI.GOOD if str(l[3]) == "net" else UI.MUTED))
		h.add_child(amt)
		v.add_child(h)
	if foot != "":
		v.add_child(T.ui.label(foot, "Muted"))
	body.add_child(box)


## A small table: rows of cells, with an optional head row.
static func table(T, body: Control, rows: Array, head := []) -> void:
	var g := GridContainer.new()
	g.columns = head.size() if head.size() else (rows[0].size() if rows.size() else 1)
	g.add_theme_constant_override("h_separation", 14)
	g.add_theme_constant_override("v_separation", 6)
	for h in head:
		g.add_child(T.ui.label(str(h), "Strong", false))
	for r in rows:
		for c in r:
			g.add_child(T.ui.label(str(c), "", false))
	body.add_child(g)


## A numbered list for a Bag note.
static func notes(T, body: Control, list: Array) -> void:
	var v: VBoxContainer = T.ui.vbox(4)
	if list.is_empty():
		v.add_child(T.ui.label("No notes yet.", "Muted"))
	else:
		for i in list.size():
			v.add_child(T.ui.label("%d. %s" % [i + 1, str(list[i])]))
	body.add_child(v)


# ── Small builders shared by the document verbs ──
static func _clear(n: Node) -> void:
	for c in n.get_children():
		c.queue_free()



static func _strip_tags(t: String) -> String:
	var re := RegEx.new()
	re.compile("<[^>]+>")
	return re.sub(t, "", true)



static func _index_of(a: Array, k: String) -> int:
	for i in a.size():
		if str(a[i].k) == k:
			return i
	return 0


static func _num(T, o: Dictionary, f: Dictionary, i: int) -> String:
	var maxt := max_tries(T)
	var ans := int(f.ans)
	var fmt: Callable = f.get("fmt", Callable())
	var shown := str(fmt.call(ans)) if fmt.is_valid() else Money.fmt(ans)
	var st := {"tries": 0, "tier": "", "field": null, "check": null, "cont": null, "leave": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		if o.has("show"):
			o.show.call(p.body)
		if str(o.get("intro", "")) != "":
			p.body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		p.body.add_child(T.ui.label(str(f.name), "Strong"))
		if f.has("sub"):
			p.body.add_child(T.ui.label(str(f.sub), "Muted"))
		var row: HBoxContainer = T.ui.hbox(8)
		var field := LineEdit.new()
		field.placeholder_text = str(f.get("placeholder", "0"))
		field.custom_minimum_size = Vector2(180, 48)
		row.add_child(field)
		var check: Button = T.ui.button("Check", true)
		row.add_child(check)
		p.body.add_child(row)
		var fb: Label = T.ui.label("", "Strong")
		p.body.add_child(fb)
		if o.get("leave", false):
			var lv: Button = T.ui.button("Leave it for now", false, func(): done.call(""))
			p.foot.add_child(lv)
			st.leave = lv
		var cont: Button = T.ui.button("Continue", true)
		cont.visible = false
		p.foot.add_child(cont)
		st.field = field
		st.check = check
		st.cont = cont
		var do_check := func() -> void:
			if st.tier != "":
				return
			var got = _parse_num(field.text)
			if got == null:
				fb.text = "Type a number, like 12.50."
				col(fb, UI.BAD)
				return
			if absi(int(got) - ans) <= 2:
				st.tier = ["first", "second", "later"][mini(st.tries, 2)]
				fb.text = "Right: %s." % shown
				col(fb, UI.GOOD)
			else:
				st.tries += 1
				if st.tries >= maxt:
					st.tier = "later"
					fb.text = "Not quite. The answer is %s." % shown
					col(fb, UI.BAD)
				else:
					fb.text = "Not yet. " + (str(f.get("hint", "Check each line again.")) if T.mode() == "gentle" else "Try again.")
					col(fb, UI.BAD)
			if st.tier != "":
				if st.leave != null:
					st.leave.visible = false
				check.disabled = true
				field.editable = false
				cont.visible = true
				cont.call_deferred("grab_focus")
				if o.has("key"):
					T.record("%s-%d" % [str(o.key), i], "%s: %s" % [str(o.get("label", o.title)), str(f.name)], st.tier)
		check.pressed.connect(do_check)
		field.text_submitted.connect(func(_t): do_check.call())
		cont.pressed.connect(func(): done.call(st.tier))
		field.call_deferred("grab_focus")
	var solve := func(how: String) -> void:
		if st.cont.visible:
			st.cont.pressed.emit()
			return
		if how == "right" or (how == "second" and st.tries >= 1):
			st.field.text = str(float(ans) / 100.0)
		else:
			st.field.text = str(float(ans) / 100.0 + 111.0)
		st.check.pressed.emit()
	return await T.box("calc", str(o.title), build, solve, str(o.get("kicker", "")), bool(o.get("wide", false)))


# ── Typed amounts and numbers, one after another (v1's api.calc) ──
## Answers are in hundredths (money in cents; 12.6% is 1260; 20 courses is 2000), checked to ±2. A field's fmt writes a
## right or shown answer (default: money). show(body) adds a reference table.
static func _parse_num(t) -> Variant:
	var s := str(t).strip_edges().replace("$", "").replace(",", "").replace("%", "").replace(" ", "").replace("−", "-").replace("–", "-")
	if s == "" or s == "." or s == "-" or not s.is_valid_float():
		return null
	return roundi(s.to_float() * 100.0)


static func _wrong_choice(a: Array, ans: String) -> String:
	for c in a:
		if str(c.k) != ans:
			return str(c.k)
	return ans
