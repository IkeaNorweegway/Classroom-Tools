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


# ── Two or more typed amounts, one after another ──
static func calc2(T, o: Dictionary) -> String:
	var tiers := []
	for i in o.fields.size():
		var f: Dictionary = o.fields[i]
		var c := {"title": str(o.title), "kicker": str(o.get("kicker", "")), "answer": int(f.ans), "hint": str(f.get("hint", "")),
			"key": "%s-%d" % [str(o.get("key", "calc")), i], "label": "%s: %s" % [str(o.get("label", o.title)), f.name],
			"prompt": "%s\n[b]%s[/b]%s" % [str(o.get("intro", "")), f.name, ("\n" + str(f.sub)) if f.has("sub") else ""]}
		if o.has("show"):
			c.show = o.show
		tiers.append(await T.calc(c))
	return worst(tiers)


# ── The hero beat ──
static func hero(T, o: Dictionary) -> void:
	await T.say(str(o.who), o.lines)
	T.banner(str(o.kicker), T.fill(str(o.title)))
	T.confetti()
	T.toast("Added to your Bag: " + str(o.medal))
	if o.has("reply"):
		await T.say(str(o.get("reply_who", o.who)), o.reply)
