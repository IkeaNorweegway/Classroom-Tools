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
#   calc2(T, o)    two or more typed amounts in a row: o = { title, intro, fields: [{ name, sub, ans, hint }], key, label } → worst tier
#   hero(T, o)     the hero beat: lines, the title card, confetti, the medal and the crowd's reply
# Ungraded panels also write a readable { prompt, text } into S.typed[id], so the engine's report shows them.
extends RefCounted

const UI = preload("res://engine/ui/ui.gd")
const Money = preload("res://engine/core/money.gd")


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
## o: { id, title, intro, options: [{ k, title, icon, lines: [[a, b]], note }], reason, tradeoff, foot, min, noReason,
##      save, bot } → { pick, reason, tradeoff }. noReason: a pick with no reason box (v1's career/program cards).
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
	var solve := func(_how: String) -> void:
		if st.pick == "":
			var first_k := str(o.get("bot", o.options[0].k))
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
	T.S.typed[str(o.id)] = {"prompt": str(o.title), "text": "%s. Why: %s%s" % [title, res.reason, (" Trade-off: " + res.tradeoff) if res.tradeoff != "" else ""]}
	return res


# ── Typed amounts and numbers, one after another (v1's api.calc) ──
## Answers are in hundredths (money in cents; 12.6% is 1260; 20 courses is 2000), checked to ±2. A field's fmt writes a
## right or shown answer (default: money). show(body) adds a reference table.
static func _parse_num(t) -> Variant:
	var s := str(t).strip_edges().replace("$", "").replace(",", "").replace("%", "").replace(" ", "").replace("−", "-").replace("–", "-")
	if s == "" or s == "." or s == "-" or not s.is_valid_float():
		return null
	return roundi(s.to_float() * 100.0)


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


static func calc2(T, o: Dictionary) -> String:
	var tiers := []
	for i in o.fields.size():
		tiers.append(await _num(T, o, o.fields[i], i))
	return worst(tiers)


# ── The hero beat ──
static func hero(T, o: Dictionary) -> void:
	await T.say(str(o.who), o.lines)
	T.banner(str(o.kicker), T.fill(str(o.title)))
	T.confetti()
	T.toast("Added to your Bag: " + str(o.medal))
	if o.has("reply"):
		await T.say(str(o.get("reply_who", o.who)), o.reply)


# ── Helpers for the document verbs ──
static func _clear(n: Node) -> void:
	for c in n.get_children():
		n.remove_child(c)
		c.queue_free()


static func _index_of(a: Array, k: String) -> int:
	for i in a.size():
		if str(a[i].k) == k:
			return i
	return 0


static func _wrong_choice(a: Array, ans: String) -> String:
	for c in a:
		if str(c.k) != ans:
			return str(c.k)
	return ans


# ── Check: sign a document, or dispute the one wrong line (v1's check) ──
## o: { title, intro, facts, head, rows: [{k, name, sub, val}], root, follows, explain, key, label, tapLine,
##      disputeLabel, signLabel, rightLine, followLine, okLine, warnLine, badLine, after, leave, doneText }
## → tier. root = the one wrong line's k (null when the document is sound); follows marks lines wrong only because
## an earlier line is wrong. Gentle warns once before letting you sign a wrong document.
static func check(T, o: Dictionary) -> String:
	var rows: Array = o.rows
	var root = o.get("root", null)
	var follows: Dictionary = o.get("follows", {})
	var ctx := {"flag": "", "misses": 0, "msg": "", "msg_ok": false, "warned": false, "acted": false, "fin": false, "done_btn": null}
	var name_of := func(k) -> String:
		for r in rows:
			if str(r.k) == str(k):
				return str(r.name)
		return str(k)
	var explain := func(k) -> String:
		var e = o.get("explain", null)
		if e is Callable:
			return str(e.call(k))
		if e is Dictionary:
			return str(e.get(k, "That line checks out."))
		return "That line checks out."
	var build := func(p: Dictionary, done: Callable) -> void:
		var draw := func() -> void:
			_clear(p.body)
			_clear(p.foot)
			if str(o.get("intro", "")) != "":
				p.body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")) + " " + str(o.get("tapLine", "Is a line wrong? Tap it, then dispute it.")))))
			if o.has("facts"):
				p.body.add_child(T.ui.label(str(o.facts), "Muted"))
			var doc: VBoxContainer = T.ui.vbox(6)
			if o.has("head"):
				doc.add_child(T.ui.label(str(o.head), "Strong"))
			for r in rows:
				var b := Button.new()
				b.toggle_mode = true
				b.alignment = HORIZONTAL_ALIGNMENT_LEFT
				b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
				var txt := str(r.name) + ("  (" + str(r.sub) + ")" if r.has("sub") else "")
				b.text = "%s    %s" % [txt, str(r.val)]
				b.button_pressed = ctx.flag == str(r.k)
				var k := str(r.k)
				b.pressed.connect(func():
					ctx.flag = "" if ctx.flag == k else k
					ctx.draw.call())
				doc.add_child(b)
			p.body.add_child(doc)
			if str(ctx.msg) != "":
				var fb: Label = T.ui.label(str(ctx.msg), "Strong")
				col(fb, UI.GOOD if ctx.msg_ok else UI.BAD)
				p.body.add_child(fb)
			if T.mode() == "gentle" and o.has("gentleHint"):
				p.body.add_child(T.ui.label("Gentle hint: " + str(o.gentleHint), "Muted"))
			var dispute: Button = T.ui.button(str(o.get("disputeLabel", "Dispute the flagged line")), false, func(): ctx.dispute.call())
			dispute.disabled = ctx.flag == ""
			p.foot.add_child(dispute)
			p.foot.add_child(T.ui.button(str(o.get("signLabel", "Sign it")), true, func(): ctx.sign.call()))
			if o.get("leave", false) and not ctx.acted:
				p.foot.add_child(T.ui.button("Leave it for now", false, func(): done.call("")))
		ctx.draw = draw
		ctx.dispute = func() -> void:
			if ctx.flag == "":
				return
			ctx.acted = true
			if root != null and ctx.flag == str(root):
				ctx.finish.call(true, "caught", str(o.get("rightLine", "Caught it! The %s line was wrong." % name_of.call(root))))
				return
			ctx.misses = int(ctx.misses) + 1
			ctx.msg_ok = false
			ctx.msg = str(o.get("followLine", "That line is wrong because a line above it is wrong. Where does the mistake start?")) if (root != null and bool(follows.get(ctx.flag, false))) else explain.call(ctx.flag)
			ctx.flag = ""
			draw.call()
		ctx.sign = func() -> void:
			ctx.acted = true
			if root == null:
				ctx.finish.call(true, "ok", str(o.get("okLine", "Every line checks out.")))
				return
			if T.mode() == "gentle" and not ctx.warned:
				ctx.warned = true
				ctx.misses = int(ctx.misses) + 1
				ctx.msg_ok = false
				ctx.msg = str(o.get("warnLine", "Wait! One line does not match the facts. Check again, or sign anyway."))
				draw.call()
				return
			ctx.misses = 9
			ctx.finish.call(false, "signed", str(o.get("badLine", "Signed with a mistake. The %s line was wrong." % name_of.call(root))))
		ctx.finish = func(ok: bool, result: String, line: String) -> void:
			if ctx.fin:
				return
			ctx.fin = true
			var g := "later" if not ok else ("first" if int(ctx.misses) == 0 else ("second" if int(ctx.misses) == 1 else "later"))
			o["out"] = {"result": result, "misses": int(ctx.misses)}
			if o.has("key"):
				T.record(str(o.key), str(o.get("label", o.title)), g)
			_clear(p.body)
			_clear(p.foot)
			var ban: Label = T.ui.label(line, "Strong")
			col(ban, UI.GOOD if ok else UI.BAD)
			p.body.add_child(ban)
			if o.has("after"):
				var a = o.after
				var after_txt := str(a.call(result)) if a is Callable else str(a)
				if after_txt != "":
					p.body.add_child(T.ui.rich(T.fill(after_txt)))
			var db: Button = T.ui.button(str(o.get("doneText", "Done")), true, func(): done.call(g))
			p.foot.add_child(db)
			ctx.done_btn = db
			db.call_deferred("grab_focus")
		draw.call()
	var solve := func(how: String) -> void:
		if ctx.fin:
			if ctx.done_btn != null:
				ctx.done_btn.pressed.emit()
			return
		if how == "wrong":
			if root == null:
				ctx.flag = str(rows[0].k)
				ctx.dispute.call()
				ctx.flag = str(rows[rows.size() - 1].k)
				ctx.dispute.call()
			ctx.sign.call()
		else:
			if how == "second" and root != null:
				for r in rows:
					if str(r.k) != str(root) and not bool(follows.get(str(r.k), false)):
						ctx.flag = str(r.k)
						ctx.dispute.call()
						break
			if root != null:
				ctx.flag = str(root)
				ctx.dispute.call()
			else:
				ctx.sign.call()
	return await T.box(str(o.get("kind", "check")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Proof: for each item, choose what went wrong (v1's proof) ──
## o: { title, intro, items: [{id, title, facts, ans}], choices: [{k, label}], hint, doneText } → tier.
static func proof(T, o: Dictionary) -> String:
	var items: Array = o.items
	var choices: Array = o.choices
	var maxt := max_tries(T)
	var ctx := {"u": {}, "rows": {}, "fin": false, "done_btn": null, "check": null, "g": "later"}
	for r in items:
		ctx.u[str(r.id)] = {"v": "", "tries": 0, "ok": false, "shown": false}
	var label_of := func(k) -> String:
		for c in choices:
			if str(c.k) == str(k):
				return str(c.label)
		return str(k)
	var build := func(p: Dictionary, done: Callable) -> void:
		if str(o.get("intro", "")) != "":
			p.body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		for r in items:
			var rid := str(r.id)
			var x: Dictionary = ctx.u[rid]
			var card: VBoxContainer = T.ui.vbox(4)
			card.add_child(T.ui.label(str(r.title), "Strong"))
			if r.has("facts"):
				card.add_child(T.ui.label(str(r.facts), "Muted"))
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(260, 44)
			ob.add_item("Choose one…")
			for c in choices:
				ob.add_item(str(c.label))
			ob.select(0)
			ob.item_selected.connect(func(i): x.v = str(choices[i - 1].k) if i > 0 else "")
			card.add_child(ob)
			var fb: Label = T.ui.label("", "Muted")
			card.add_child(fb)
			p.body.add_child(card)
			ctx.rows[rid] = {"ob": ob, "fb": fb, "r": r}
		var check: Button = T.ui.button("Check", true)
		p.foot.add_child(check)
		ctx.check = check
		check.pressed.connect(func() -> void:
			for r in items:
				var rid := str(r.id)
				var x: Dictionary = ctx.u[rid]
				var row: Dictionary = ctx.rows[rid]
				if x.ok or x.shown:
					continue
				if str(x.v) == "":
					row.fb.text = "Choose one."
					col(row.fb, UI.BAD)
					continue
				x.tries = int(x.tries) + 1
				if str(x.v) == str(r.ans):
					x.ok = true
					row.fb.text = "Proved ✓"
					col(row.fb, UI.GOOD)
					row.ob.disabled = true
				elif int(x.tries) >= maxt:
					x.shown = true
					x.v = str(r.ans)
					row.ob.select(_index_of(choices, str(r.ans)) + 1)
					row.ob.disabled = true
					row.fb.text = "It was this one: %s." % label_of.call(r.ans)
					col(row.fb, UI.MUTED)
				else:
					row.fb.text = "Not that one. Look again." + (" " + str(o.hint) if T.mode() == "gentle" and o.has("hint") else "")
					col(row.fb, UI.BAD)
			var all := true
			var worst := 1
			for r in items:
				var x: Dictionary = ctx.u[str(r.id)]
				if not (x.ok or x.shown):
					all = false
				worst = maxi(worst, 9 if x.shown else int(x.tries))
			if all:
				ctx.fin = true
				ctx.g = "first" if worst == 1 else ("second" if worst == 2 else "later")
				check.visible = false
				var db: Button = T.ui.button(str(o.get("doneText", "Done")), true, func(): done.call(ctx.g))
				p.foot.add_child(db)
				ctx.done_btn = db
				db.call_deferred("grab_focus"))
	var solve := func(how: String) -> void:
		if ctx.fin:
			if ctx.done_btn != null:
				ctx.done_btn.pressed.emit()
			return
		var rounds: Array = ["r"] if how == "right" else (["w", "r"] if how == "second" else ["w", "w", "w"])
		for rd in rounds:
			var all := true
			for r in items:
				var x: Dictionary = ctx.u[str(r.id)]
				if not (x.ok or x.shown):
					all = false
			if all:
				break
			for r in items:
				var x: Dictionary = ctx.u[str(r.id)]
				if x.ok or x.shown:
					continue
				var rid := str(r.id)
				var row: Dictionary = ctx.rows[rid]
				var pick := str(r.ans) if rd == "r" else _wrong_choice(choices, str(r.ans))
				x.v = pick
				row.ob.select(_index_of(choices, pick) + 1)
			ctx.check.pressed.emit()
	return await T.box(str(o.get("kind", "proof")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Fix: set each setting to the right option (v1's fix) ──
## o: { title, intro, settings: [{k, name, opts: [labels], ans, start}], hint, doneText } → tier.
static func fix(T, o: Dictionary) -> String:
	var settings: Array = o.settings
	var maxt := max_tries(T)
	var ctx := {"u": {}, "rows": {}, "fin": false, "done_btn": null, "check": null, "g": "later"}
	for s in settings:
		ctx.u[str(s.k)] = {"v": int(s.get("start", -1)), "tries": 0, "ok": false, "shown": false}
	var build := func(p: Dictionary, done: Callable) -> void:
		if str(o.get("intro", "")) != "":
			p.body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		for s in settings:
			var k := str(s.k)
			var x: Dictionary = ctx.u[k]
			var row: HBoxContainer = T.ui.hbox(8)
			row.add_child(T.ui.label(str(s.name), "Strong"))
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(220, 44)
			ob.add_item("Choose…")
			for op in s.opts:
				ob.add_item(str(op))
			ob.select(int(x.v) + 1)
			ob.item_selected.connect(func(i): x.v = i - 1)
			row.add_child(ob)
			var fb: Label = T.ui.label("", "Muted")
			row.add_child(fb)
			p.body.add_child(row)
			ctx.rows[k] = {"ob": ob, "fb": fb, "s": s}
		var check: Button = T.ui.button("Check", true)
		p.foot.add_child(check)
		ctx.check = check
		check.pressed.connect(func() -> void:
			for s in settings:
				var k := str(s.k)
				var x: Dictionary = ctx.u[k]
				var row: Dictionary = ctx.rows[k]
				if x.ok or x.shown:
					continue
				if int(x.v) < 0:
					row.fb.text = "Choose one."
					col(row.fb, UI.BAD)
					continue
				x.tries = int(x.tries) + 1
				if int(x.v) == int(s.ans):
					x.ok = true
					row.fb.text = "Right ✓"
					col(row.fb, UI.GOOD)
					row.ob.disabled = true
				elif int(x.tries) >= maxt:
					x.shown = true
					x.v = int(s.ans)
					row.ob.select(int(s.ans) + 1)
					row.ob.disabled = true
					row.fb.text = "The right setting is “%s”." % str(s.opts[int(s.ans)])
					col(row.fb, UI.MUTED)
				else:
					row.fb.text = "Not yet." + (" " + str(o.hint) if T.mode() == "gentle" and o.has("hint") else "")
					col(row.fb, UI.BAD)
			var all := true
			var worst := 1
			for s in settings:
				var x: Dictionary = ctx.u[str(s.k)]
				if not (x.ok or x.shown):
					all = false
				worst = maxi(worst, 9 if x.shown else int(x.tries))
			if all:
				ctx.fin = true
				ctx.g = "first" if worst == 1 else ("second" if worst == 2 else "later")
				check.visible = false
				var db: Button = T.ui.button(str(o.get("doneText", "Done")), true, func(): done.call(ctx.g))
				p.foot.add_child(db)
				ctx.done_btn = db
				db.call_deferred("grab_focus"))
	var solve := func(how: String) -> void:
		if ctx.fin:
			if ctx.done_btn != null:
				ctx.done_btn.pressed.emit()
			return
		var rounds: Array = ["r"] if how == "right" else (["w", "r"] if how == "second" else ["w", "w", "w"])
		for rd in rounds:
			var all := true
			for s in settings:
				var x: Dictionary = ctx.u[str(s.k)]
				if not (x.ok or x.shown):
					all = false
			if all:
				break
			for s in settings:
				var x: Dictionary = ctx.u[str(s.k)]
				if x.ok or x.shown:
					continue
				var k := str(s.k)
				var row: Dictionary = ctx.rows[k]
				var pick := int(s.ans) if rd == "r" else ((int(s.ans) + 1) % (s.opts as Array).size())
				x.v = pick
				row.ob.select(pick + 1)
			ctx.check.pressed.emit()
	return await T.box(str(o.get("kind", "fix")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Timeline: a list of moments, then the total (v1's timeline; not graded) ──
## o: { title, intro, rows: [{label, html}], total: {label, to, fmt}, outro, doneText } → true.
static func timeline(T, o: Dictionary) -> bool:
	var ctx := {"btn": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		if str(o.get("intro", "")) != "":
			p.body.add_child(T.ui.rich(T.fill(str(o.get("intro", "")))))
		var box: VBoxContainer = T.ui.vbox(6)
		for r in o.rows:
			box.add_child(T.ui.rich(T.fill("%s  %s" % [str(r.label), str(r.html)])))
		p.body.add_child(box)
		if o.has("total"):
			var tot: Dictionary = o.total
			var fmt: Callable = tot.get("fmt", Callable())
			var shown := str(fmt.call(int(tot.to))) if fmt.is_valid() else Money.fmt(int(tot.to))
			p.body.add_child(T.ui.label("%s %s" % [str(tot.label), shown], "Strong"))
		if str(o.get("outro", "")) != "":
			p.body.add_child(T.ui.rich(T.fill(str(o.get("outro", "")))))
		var db: Button = T.ui.button(str(o.get("doneText", "OK")), true, func(): done.call(true))
		p.foot.add_child(db)
		ctx.btn = db
	var solve := func(_how: String) -> void:
		if ctx.btn != null:
			ctx.btn.pressed.emit()
	return await T.box(str(o.get("kind", "timeline")), str(o.title), build, solve, str(o.get("kicker", "")), bool(o.get("wide", false)))


# ── Plumbing every kit mission needs (v1's K.fmt … K.planLine) ──
const TIER_WORD := {"great": "great ✓", "ok": "steady", "poor": "rough", "skip": "skipped"}


static func fmt(c: int) -> String:
	return Money.fmt(c)


static func fmtW(c: int) -> String:
	return Money.fmt_w(c)


static func step(id: String, run: Callable) -> Dictionary:
	return {"id": id, "run": run}


static func gossip(list: Array, T) -> Array:
	var nm: String = T.player_name() if T != null else "you"
	var out := []
	for g in list:
		out.append({"id": g.id, "who": g.who, "after": g.after, "lines": (g.lines as Array).map(func(l): return str(l).replace("{name}", nm))})
	return out


static func gameGrade(t: String) -> String:
	return {"great": "first", "ok": "second", "poor": "later"}.get(t, "")


static func payTiers(pay: int) -> Dictionary:
	return {"great": "Full pay: %s." % Money.fmt(pay), "ok": "Half pay: %s." % Money.fmt(pay / 2), "poor": "No pay this time. Try again tomorrow."}


static func planLine(T) -> String:
	var pages = T.P.get("plan", {})
	if not (pages is Dictionary) or pages.is_empty():
		return "My Plan wall. Finish a mission to pin a page here."
	var bits := []
	for k in pages:
		bits.append("%s: %s" % [str(pages[k].title), str(pages[k].text)])
	return "My Plan wall: " + " ".join(bits)
