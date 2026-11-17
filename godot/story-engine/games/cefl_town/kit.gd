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
#   calc2(T, o)    two or more typed amounts in a row: o = { title, intro, fields: [{ name, sub, ans, hint, fmt, alts }], key, label,
#                  show } → worst tier. fmt: Callable(cents) formats the answer (e.g. "96%"); alts: other accepted answers
#   check(T, o)    sign or dispute a document: o = { title, intro, rows: [{ k, name, sub, val, tone }], root, follows, explain,
#                  rightLine, signLabel, disputeLabel, warnLine, leave, key, label } → tier
#   proof(T, o)    choose what went wrong for each item: o = { title, intro, items: [{ id, title, facts, ans }], choices, hint,
#                  keyPrefix, labelPrefix } → tier
#   fix(T, o)      set each setting to the right option: o = { title, intro, docTitle, docSub, settings: [{ k, name, opts, right,
#                  start, hint }], keyPrefix, labelPrefix } → tier
#   timeline(T, o) run it: rows, an optional counted total, an OK button (not graded)
#   hero(T, o)     the hero beat: lines, the title card, confetti, the medal, thanks lines and the crowd's reply
#   fmt / fmtW     cents → "$1,234.56" / whole dollars drop ".00"
#   doc(T, body, head, lines)   a small document: head, then rows [name, sub, amount]
#   gossip(list, T) · gameGrade(t) · payTiers(pay) · TIER_WORD · planLine(T) · table(T, body, rows, head) · step(id, run)
# Ungraded panels also write a readable { prompt, text } into S.typed[id], so the engine's report shows them.
extends RefCounted

const UI = preload("res://engine/ui/ui.gd")
const Money = preload("res://engine/core/money.gd")

const TIER_WORD := {"great": "great ✓", "ok": "steady", "poor": "rough", "skip": "skipped"}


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


# ── Order: put items in order (a ranking, not graded) ──
static func order(T, o: Dictionary) -> Array:
	var st := {"ids": o.items.map(func(i): return i.id), "list": null, "save": null}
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
		var save: Button = T.ui.button(str(o.get("save", "Save my order")), true, func(): done.call(st.ids.duplicate()))
		p.foot.add_child(save)
		st.save = save
	var solve := func(_how: String) -> void:
		st.save.pressed.emit()
	var res: Array = await T.box(str(o.get("kind", "order")), str(o.title), build, solve, str(o.get("kicker", "")), true)
	T.S.typed[str(o.id)] = {"prompt": str(o.title), "text": ", ".join(res.map(func(k): return str(by[k].text)))}
	return res


# ── Pick one option card, and give a reason ──
static func pick(T, o: Dictionary) -> Dictionary:
	var st := {"pick": "", "save": null, "btn": {}, "reason": null, "trade": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.intro))))
		var g := GridContainer.new()
		g.columns = int(o.get("cols", 2))
		g.add_theme_constant_override("h_separation", 10)
		g.add_theme_constant_override("v_separation", 10)
		var save: Button = T.ui.button(str(o.get("save", "Save my pick")), true)
		var upd := func() -> void:
			save.disabled = st.pick == "" or st.reason.text.strip_edges().length() < 8 or (st.trade != null and st.trade.text.strip_edges().length() < 8)
		for op in o.options:
			var b := Button.new()
			b.toggle_mode = true
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.text = str(op.title) + "\n" + "\n".join(op.get("lines", []).map(func(l): return "%s: %s" % [l[0], l[1]]))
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
		body.add_child(T.ui.label(str(o.get("reason", "Why?")), "Strong"))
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
		if o.has("foot"):
			body.add_child(T.ui.label(str(o.foot), "Muted"))
		p.foot.add_child(save)
		st.save = save
		save.pressed.connect(func(): done.call({"pick": st.pick, "reason": st.reason.text.strip_edges(), "tradeoff": st.trade.text.strip_edges() if st.trade != null else ""}))
		upd.call()
	var solve := func(_how: String) -> void:
		if st.pick == "":
			st.btn[str(o.get("bot", o.options[0].k))].pressed.emit()
		if st.reason.text == "":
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
	T.S.typed[str(o.id)] = {"prompt": str(o.title), "text": "%s. Why: %s%s" % [title, res.reason, (" Trade-off: " + res.tradeoff) if res.tradeoff != "" else ""]}
	return res


# ── One typed amount (with an optional formatter and alternate answers) ──
static func _calc_one(T, o: Dictionary) -> String:
	var p: Dictionary = T.ui.open_panel(str(o.get("title", "Check your numbers")), str(o.get("kicker", "")))
	var body: VBoxContainer = p.body
	if o.has("show"):
		o.show.call(body)
	body.add_child(T.ui.rich(T.fill(str(o.get("prompt", "")))))
	var row: HBoxContainer = T.ui.hbox(8)
	var field := LineEdit.new()
	field.placeholder_text = str(o.get("placeholder", "$0.00"))
	field.custom_minimum_size = Vector2(180, 48)
	row.add_child(field)
	var check: Button = T.ui.button("Check", true)
	row.add_child(check)
	body.add_child(row)
	var fb: Label = T.ui.label("", "Strong")
	body.add_child(fb)
	var cont: Button = T.ui.button("Continue", true)
	cont.visible = false
	p.foot.add_child(cont)
	var maxt := max_tries(T)
	var st := {"tries": 0, "tier": ""}
	var answer := int(o.answer)
	var fmt_fn: Callable = o.get("fmt", Callable(Money, "fmt"))
	var alts: Array = o.get("alts", [])
	var do_check := func():
		if st.tier != "":
			return
		var got = Money.parse(field.text)
		if got == null:
			fb.text = "Type an amount, like 12.50."
			col(fb, UI.BAD)
			return
		var right: bool = Money.close(got, answer)
		for a in alts:
			if Money.close(got, int(a)):
				right = true
		if right:
			st.tier = tier_of(st.tries + 1)
			fb.text = "Right: %s." % str(fmt_fn.call(answer))
			col(fb, UI.GOOD)
		else:
			st.tries += 1
			if st.tries >= maxt:
				st.tier = "later"
				fb.text = "Not quite. The answer is %s." % str(fmt_fn.call(answer))
				col(fb, UI.BAD)
			else:
				fb.text = "Not yet. " + (str(o.get("hint", "Check each line again.")) if T.mode() == "gentle" else "Try again.")
				col(fb, UI.BAD)
		if st.tier != "":
			T.record(str(o.key), str(o.label), st.tier, {"typed": field.text, "answer": answer})
			check.disabled = true
			field.editable = false
			cont.visible = true
			cont.call_deferred("grab_focus")
	check.pressed.connect(do_check)
	field.text_submitted.connect(func(_t): do_check.call())
	cont.pressed.connect(func(): T._ui_done.emit(st.tier))
	field.call_deferred("grab_focus")
	T.cur = {"kind": "calc", "solve": func(how):
		if cont.visible:
			cont.pressed.emit()
		elif how == "right" or (how == "second" and st.tries >= 1):
			field.text = Money.fmt(answer)
			do_check.call()
		else:
			field.text = Money.fmt(answer + 1000)
			do_check.call()}
	var tier: String = await T._ui_done
	T.cur = null
	T.ui.close_panel(p)
	return tier


# ── Two or more typed amounts, one after another ──
static func calc2(T, o: Dictionary) -> String:
	var tiers := []
	for i in o.fields.size():
		var f: Dictionary = o.fields[i]
		var c := {"title": str(o.title), "kicker": str(o.get("kicker", "")), "answer": int(f.ans), "hint": str(f.get("hint", "")),
			"key": "%s-%d" % [str(o.get("key", "calc")), i], "label": "%s: %s" % [str(o.get("label", o.title)), f.name],
			"prompt": "%s\n[b]%s[/b]%s" % [str(o.get("intro", "")), f.name, ("\n" + str(f.sub)) if f.has("sub") else ""]}
		if f.has("fmt"):
			c.fmt = f.fmt
		if f.has("alts"):
			c.alts = f.alts
		if f.has("placeholder"):
			c.placeholder = f.placeholder
		if o.has("show"):
			c.show = o.show
		tiers.append(await _calc_one(T, c))
	return worst(tiers)


# ── The hero beat ──
static func hero(T, o: Dictionary) -> void:
	await T.say(str(o.who), o.lines)
	for t in o.get("thanks", []):
		await T.say(str(t[0]), str(t[1]))
	T.toast("Added to your Bag: " + str(o.medal))
	T.banner(str(o.kicker), T.fill(str(o.title)))
	T.confetti()
	if o.has("reply"):
		await T.say("you", o.reply)


# ── Sign or dispute a document (at most one root mistake) ──
## o = { title, kind, intro, show, rows: [{ k, name, sub, val }], root (the wrong line's k, or ""), follows: { k: true },
##       explain: { k: text } or Callable(k), rightLine: Callable(root) or text, signLabel, disputeLabel, warnLine, leave, key, label }
## After it resolves, o.out = { result: "caught" | "ok" | "signed", misses }. Signing a wrong document grades "later".
static func check(T, o: Dictionary) -> String:
	var st := {"flag": "", "misses": 0, "acted": false, "warned": false, "tier": "", "done": false,
		"btn": {}, "fb": null, "dispute_b": null, "sign_b": null, "foot": null, "done_cb": Callable()}
	var rows: Array = o.rows
	var root: String = "" if o.get("root", null) == null else str(o.root)
	var follows: Dictionary = o.get("follows", {})
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		if o.has("show"):
			o.show.call(body)
		if o.has("head"):
			body.add_child(T.ui.label(str(o.head), "Strong"))
		var grid: VBoxContainer = T.ui.vbox(6)
		body.add_child(grid)
		for r in rows:
			var b := Button.new()
			b.toggle_mode = true
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.text = "%s    %s%s" % [str(r.name), str(r.val), ("\n" + str(r.sub)) if r.has("sub") else ""]
			b.custom_minimum_size = Vector2(0, 52)
			b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			var k: String = str(r.k)
			b.toggled.connect(func(on):
				if on:
					st.flag = k
					for kk in st.btn:
						st.btn[kk].set_pressed_no_signal(kk == k)
				elif st.flag == k:
					st.flag = "")
			grid.add_child(b)
			st.btn[k] = b
		var fb: Label = T.ui.label("", "Strong")
		body.add_child(fb)
		st.fb = fb
		var dispute_b: Button = T.ui.button(str(o.get("disputeLabel", "Dispute the flagged line")), true)
		var sign_b: Button = T.ui.button(str(o.get("signLabel", "Sign it")), false)
		p.foot.add_child(dispute_b)
		p.foot.add_child(sign_b)
		if o.get("leave", false):
			p.foot.add_child(T.ui.button("Leave it for now", false, func(): done.call("")))
		st.dispute_b = dispute_b
		st.sign_b = sign_b
		st.foot = p.foot
		st.done_cb = done
		st.finish = func(result: String):
			if st.tier != "":
				return
			var ok: bool = result != "signed"
			st.tier = ("later" if not ok else ("first" if int(st.misses) == 0 else ("second" if int(st.misses) == 1 else "later")))
			o.out = {"result": result, "misses": int(st.misses)}
			if o.has("key"):
				T.record(str(o.key), str(o.get("label", o.get("title", ""))), st.tier)
			var line := ""
			if result == "caught":
				line = str(o.rightLine.call(root)) if o.get("rightLine") is Callable else str(o.get("rightLine", "Caught it! The " + str(root) + " line was wrong."))
			elif result == "ok":
				line = str(o.get("okLine", "Every line checks out."))
			else:
				line = str(o.get("badLine", "Signed with a mistake."))
			st.fb.text = line
			col(st.fb, UI.GOOD if ok else UI.BAD)
			st.dispute_b.visible = false
			st.sign_b.visible = false
			st.foot.add_child(T.ui.button("Done", true, func(): st.done_cb.call(st.tier)))
		st.dispute = func(k: String):
			if st.tier != "" or k == "":
				return
			st.acted = true
			if root != "" and k == root:
				st.finish.call("caught")
				return
			st.misses = int(st.misses) + 1
			var expl := ""
			if root != "" and bool(follows.get(k, false)):
				expl = str(o.get("followLine", "That line is wrong because a line above it is wrong. Where does the mistake start?"))
			elif o.get("explain") is Callable:
				expl = str(o.explain.call(k))
			else:
				expl = str((o.get("explain", {}) as Dictionary).get(k, "That line checks out."))
			st.fb.text = expl
			col(st.fb, UI.BAD)
			st.flag = ""
			for kk in st.btn:
				st.btn[kk].set_pressed_no_signal(false)
		st.sign = func():
			if st.tier != "":
				return
			st.acted = true
			if root == "":
				st.finish.call("ok")
				return
			if T.mode() == "gentle" and not st.warned:
				st.warned = true
				st.misses = int(st.misses) + 1
				st.fb.text = str(o.get("warnLine", "Wait! One line does not match the facts. Check again, or sign anyway."))
				col(st.fb, UI.BAD)
				return
			st.misses = 9
			st.finish.call("signed")
		dispute_b.pressed.connect(func(): st.dispute.call(st.flag))
		sign_b.pressed.connect(func(): st.sign.call())
	var solve := func(how: String) -> void:
		if st.tier != "":
			return
		if how == "wrong":
			if root != "":
				st.sign.call()
				if st.tier == "":
					st.sign.call()
			else:
				st.dispute.call(str(rows[0].k))
				st.dispute.call(str(rows[rows.size() - 1].k))
				st.sign.call()
		else:
			if how == "second" and root != "":
				for r in rows:
					if str(r.k) != root and not bool(follows.get(str(r.k), false)):
						st.dispute.call(str(r.k))
						break
			if root != "":
				st.dispute.call(root)
			else:
				st.sign.call()
		if st.tier != "":
			st.done = true
			st.done_cb.call(st.tier)
	return await T.box(str(o.get("kind", "check")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Proof: choose what went wrong for each item ──
## o = { title, kind, intro, show, items: [{ id, title, facts, ans }], choices: [{ k, label }], hint: { k: text }, ask,
##       keyPrefix, labelPrefix, doneLine, okWord }
static func proof(T, o: Dictionary) -> String:
	var st := {"u": {}, "done": false, "ob": {}, "fb": {}, "check": null, "go": null, "done_cb": Callable()}
	var items: Array = o.items
	var choices: Array = o.choices
	var maxt := max_tries(T)
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		if o.has("show"):
			o.show.call(body)
		for it in items:
			var card: VBoxContainer = T.ui.vbox(4)
			card.add_child(T.ui.label(str(it.title), "Strong"))
			if str(it.get("facts", "")) != "":
				card.add_child(T.ui.label(str(it.facts), "Muted"))
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(0, 44)
			ob.add_item("Choose one…")
			for c in choices:
				ob.add_item(str(c.label))
			ob.select(0)
			card.add_child(ob)
			var fb: Label = T.ui.label("", "Muted")
			card.add_child(fb)
			body.add_child(card)
			st.u[it.id] = {"ob": ob, "fb": fb, "tries": 0, "ok": false, "shown": false, "v": ""}
			st.ob[it.id] = ob
		var fin: Label = T.ui.label("", "Strong")
		body.add_child(fin)
		st.fin = fin
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		p.foot.add_child(check)
		p.foot.add_child(go)
		st.check = check
		st.go = go
		st.done_cb = done
		check.pressed.connect(func():
			for it in items:
				var x: Dictionary = st.u[it.id]
				if x.ok or x.shown:
					continue
				var idx: int = (x.ob as OptionButton).selected - 1
				if idx < 0:
					x.fb.text = "Choose one."
					col(x.fb, UI.BAD)
					continue
				x.tries += 1
				var picked: String = str(choices[idx].k)
				x.v = picked
				if picked == str(it.ans):
					x.ok = true
					x.fb.text = str(o.get("okWord", "Proved.")) + " ✓"
					col(x.fb, UI.GOOD)
				elif x.tries >= maxt:
					x.shown = true
					(x.ob as OptionButton).select(_choice_index(choices, str(it.ans)) + 1)
					(x.ob as OptionButton).disabled = true
					x.fb.text = "It was this one: " + _choice_label(choices, str(it.ans)) + "."
					col(x.fb, UI.MUTED)
				else:
					x.fb.text = "Not that one. " + (str((o.get("hint", {}) as Dictionary).get(str(it.ans), "Look again.")) if T.mode() == "gentle" else "Look again.")
					col(x.fb, UI.BAD)
			if _proof_fin(o, st):
				fin.text = str(o.get("doneLine", "Every one proved."))
				col(fin, UI.GOOD)
				check.visible = false
				go.visible = true
				go.call_deferred("grab_focus"))
		go.pressed.connect(func():
			var tier := _proof_grade(o, st)
			if o.has("keyPrefix"):
				for it in items:
					T.record(str(o.keyPrefix) + str(it.id), str(o.get("labelPrefix", "")) + str(it.title), "later" if st.u[it.id].shown else ("first" if int(st.u[it.id].tries) <= 1 else "second"))
			st.done = true
			st.done_cb.call(tier))
	var solve := func(how: String) -> void:
		if st.done:
			return
		if st.go != null and st.go.visible:
			st.go.pressed.emit()
			return
		var rounds: Array = ["r"] if how == "right" else (["w", "r"] if how == "second" else ["w", "w", "w"])
		for rd in rounds:
			var all_done := true
			for it in items:
				var x: Dictionary = st.u[it.id]
				if x.ok or x.shown:
					continue
				all_done = false
				var want: String = str(it.ans) if rd == "r" else _wrong_choice(choices, str(it.ans))
				(x.ob as OptionButton).select(_choice_index(choices, want) + 1)
			if all_done:
				break
			st.check.pressed.emit()
		if st.go.visible:
			st.go.pressed.emit()
	return await T.box(str(o.get("kind", "proof")), str(o.title), build, solve, str(o.get("kicker", "")), true)


static func _choice_index(choices: Array, k: String) -> int:
	for i in choices.size():
		if str(choices[i].k) == k:
			return i
	return 0


static func _choice_label(choices: Array, k: String) -> String:
	for c in choices:
		if str(c.k) == k:
			return str(c.label)
	return k


static func _wrong_choice(choices: Array, ans: String) -> String:
	for c in choices:
		if str(c.k) != ans:
			return str(c.k)
	return ans


static func _proof_fin(_o: Dictionary, st: Dictionary) -> bool:
	for k in st.u:
		if not (st.u[k].ok or st.u[k].shown):
			return false
	return true


static func _proof_grade(_o: Dictionary, st: Dictionary) -> String:
	var w := 1
	for k in st.u:
		w = maxi(w, 9 if st.u[k].shown else int(st.u[k].tries))
	return "first" if w == 1 else ("second" if w == 2 else "later")


# ── Fix: set each setting to the right option ──
## o = { title, kind, intro, show, docTitle, docSub, settings: [{ k, name, opts, right, start, hint }], keyPrefix, labelPrefix }
static func fix(T, o: Dictionary) -> String:
	var st := {"u": {}, "done": false, "go": null, "check": null, "done_cb": Callable()}
	var S: Array = o.settings
	var maxt := max_tries(T)
	for s in S:
		st.u[s.k] = {"v": -1 if s.get("start", null) == null else int(s.start), "ok": false, "shown": false, "tries": 0, "ob": null, "hint": ""}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		if o.has("show"):
			o.show.call(body)
		body.add_child(T.ui.label(str(o.get("docTitle", "Settings")), "Strong"))
		for s in S:
			var row: HBoxContainer = T.ui.hbox(8)
			var lab: Label = T.ui.label(str(s.name), "")
			lab.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(lab)
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(220, 44)
			ob.add_item("Choose…")
			for op in s.opts:
				ob.add_item(str(op))
			ob.select(int(st.u[s.k].v) + 1)
			row.add_child(ob)
			body.add_child(row)
			st.u[s.k].ob = ob
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		p.foot.add_child(check)
		p.foot.add_child(go)
		st.check = check
		st.go = go
		st.done_cb = done
		check.pressed.connect(func():
			for s in S:
				var x: Dictionary = st.u[s.k]
				if x.ok or x.shown:
					continue
				var v: int = (x.ob as OptionButton).selected - 1
				if v < 0:
					continue
				x.tries += 1
				if v == int(s.right):
					x.ok = true
					x.v = v
					x.hint = ""
					(x.ob as OptionButton).disabled = true
				elif x.tries >= maxt:
					x.shown = true
					x.v = int(s.right)
					(x.ob as OptionButton).select(int(s.right) + 1)
					(x.ob as OptionButton).disabled = true
				else:
					x.v = v
					x.hint = str(s.get("hint", "Not yet.")) if T.mode() == "gentle" else "Not yet."
			if _fix_fin(S, st):
				check.visible = false
				go.visible = true
				go.call_deferred("grab_focus"))
		go.pressed.connect(func():
			var tier := _fix_grade(S, st)
			if o.has("keyPrefix"):
				for s in S:
					T.record(str(o.keyPrefix) + str(s.k), str(o.get("labelPrefix", "")) + str(s.name), "later" if st.u[s.k].shown else ("first" if int(st.u[s.k].tries) <= 1 else "second"))
			st.done = true
			st.done_cb.call(tier))
	var solve := func(how: String) -> void:
		if st.done:
			return
		if st.go != null and st.go.visible:
			st.go.pressed.emit()
			return
		var rounds: Array = ["r"] if how == "right" else (["w", "r"] if how == "second" else ["w", "w", "w"])
		for rd in rounds:
			var all_done := true
			for s in S:
				var x: Dictionary = st.u[s.k]
				if x.ok or x.shown:
					continue
				all_done = false
				var want: int = int(s.right) if rd == "r" else (int(s.right) + 1) % (s.opts as Array).size()
				(x.ob as OptionButton).select(want + 1)
			if all_done:
				break
			st.check.pressed.emit()
		if st.go.visible:
			st.go.pressed.emit()
	return await T.box(str(o.get("kind", "fix")), str(o.title), build, solve, str(o.get("kicker", "")), true)


static func _fix_fin(S: Array, st: Dictionary) -> bool:
	for s in S:
		if not (st.u[s.k].ok or st.u[s.k].shown):
			return false
	return true


static func _fix_grade(S: Array, st: Dictionary) -> String:
	var w := 1
	for s in S:
		w = maxi(w, 9 if st.u[s.k].shown else int(st.u[s.k].tries))
	return "first" if w == 1 else ("second" if w == 2 else "later")


# ── Timeline: run it (not graded) ──
## o = { title, kind, intro, rows: [{ label, text, tone }], total: { label, text } }
static func timeline(T, o: Dictionary) -> void:
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		for r in o.get("rows", []):
			body.add_child(T.ui.label("%s: %s" % [str(r.label), str(r.text)], "Strong" if str(r.get("tone", "")) == "net" else ""))
		if o.has("total"):
			body.add_child(T.ui.label("%s %s" % [str(o.total.label), str(o.total.text)], "Strong"))
		p.foot.add_child(T.ui.button(str(o.get("doneText", "OK")), true, func(): done.call(null)))
	var solve := func(_how: String) -> void:
		T._ui_done.emit(null)
	await T.box(str(o.get("kind", "timeline")), str(o.title), build, solve, str(o.get("kicker", "")), bool(o.get("wide", false)))


# ── Plumbing from v1's kit ──
static func fmt(c: int) -> String:
	return Money.fmt(c)


static func fmtW(c: int) -> String:
	return Money.fmt_w(c)


static func step(id: String, run: Callable) -> Dictionary:
	return {"id": id, "run": run}


## A mission's news lines, with {name} filled in (T.fill does it again when spoken; this is for the Bag and report).
static func gossip(list: Array, T) -> Array:
	var out := []
	for g in list:
		var lines := []
		for l in g.lines:
			lines.append(T.fill(str(l)) if T != null else str(l))
		out.append({"id": g.id, "who": g.who, "after": g.after, "lines": lines})
	return out


## A one-minute game's tier (great / ok / poor) → the pay rule's grade.
static func gameGrade(t: String) -> String:
	return {"great": "first", "ok": "second", "poor": "later"}.get(t, "")


static func payTiers(pay: int) -> Dictionary:
	return {"great": "Full pay: %s." % Money.fmt(pay), "ok": "Half pay: %s." % Money.fmt(pay / 2), "poor": "No pay this time. Try again tomorrow."}


static func planLine(T) -> String:
	var pages: Dictionary = T.P.get("plan", {}) if T.P.get("plan") is Dictionary else {}
	if pages.is_empty():
		return "My Plan wall. Finish a mission to pin a page here."
	var bits := []
	for k in pages:
		bits.append("%s: %s" % [str(pages[k].title), str(pages[k].text)])
	return "My Plan wall: " + " ".join(bits)


## A small document: a head line, then rows [name, sub, amount].
static func doc(T, body: Control, head: String, lines: Array) -> void:
	if head != "":
		body.add_child(T.ui.label(head, "Strong"))
	for l in lines:
		var row: HBoxContainer = T.ui.hbox(10)
		var what: Label = T.ui.label(str(l[0]) + ("" if str(l[1]) == "" else "  (" + str(l[1]) + ")"), "")
		what.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(what)
		var amt: Label = T.ui.label(str(l[2]), "Strong", false)
		amt.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		row.add_child(amt)
		body.add_child(row)


## A small table: rows [[cell, …]], an optional head row.
static func table(T, body: Control, rows: Array, head: Array = []) -> void:
	var g := GridContainer.new()
	g.columns = rows[0].size() if rows.size() else 1
	g.add_theme_constant_override("h_separation", 18)
	g.add_theme_constant_override("v_separation", 4)
	if head.size():
		for h in head:
			g.add_child(T.ui.label(str(h), "Strong", false))
	for r in rows:
		for c in r:
			g.add_child(T.ui.label(str(c), "", false))
	body.add_child(g)
