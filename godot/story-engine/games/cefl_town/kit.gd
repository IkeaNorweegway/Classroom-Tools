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
		if o.has("ref"):
			body.add_child(T.ui.label(str(o.get("refLabel", "Show the facts")), "Strong"))
			body.add_child(T.ui.rich(T.fill(str(o.ref))))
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
		if f.has("fmt"):
			c.fmt = f.fmt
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


# ── Plumbing from v1's kit.js ──
const TIER_WORD := {"great": "great ✓", "ok": "steady", "poor": "rough", "skip": "skipped"}


static func fmt(c) -> String:
	return Money.fmt(c)


static func fmtW(c) -> String:
	return Money.fmt_w(c)


static func step(id: String, run: Callable) -> Dictionary:
	return {"id": id, "run": run}


## A question asked with T.ask → the pay rule's grade.
static func askGrade(r: Dictionary) -> String:
	if bool(r.get("first", false)):
		return "first"
	return "second" if int(r.get("picks", 0)) == 2 else "later"


## A one-minute game's result → the pay rule's grade. Accepts the game tier word, or a result Dictionary
## ({ game: "great"|"ok"|"poor"|"skip", tier: "first"|… }).
static func gameGrade(r) -> String:
	var t := ""
	if r is String:
		t = r
	elif r is Dictionary:
		t = str(r.get("game", r.get("tier", "")))
	return {"great": "first", "ok": "second", "poor": "later", "skip": "",
		"first": "first", "second": "second", "later": "later"}.get(t, "later")


static func payTiers(pay: int) -> Dictionary:
	return {"great": "Full pay: " + fmt(pay) + ".", "ok": "Half pay: " + fmt(pay / 2) + ".", "poor": "No pay this time. Try again tomorrow."}


static func planLine(T) -> String:
	var pages: Dictionary = T.P.get("plan", {}) if T.P.get("plan") is Dictionary else {}
	if pages.is_empty():
		return "My Plan wall. Finish a mission to pin a page here."
	var bits := []
	for k in pages:
		bits.append("%s: %s" % [pages[k].title, pages[k].text])
	return "My Plan wall: " + " ".join(bits)


## A mission's news lines with {name} filled in (the engine also fills it when the line is said).
static func gossip(list: Array, T) -> Array:
	var out := []
	for g in list:
		var lines := []
		for l in g.lines:
			lines.append(T.fill(str(l)))
		out.append({"id": g.id, "who": g.who, "after": g.after, "lines": lines})
	return out


# ── Small builders shared by the document verbs ──
static func _clear(n: Node) -> void:
	for c in n.get_children():
		c.queue_free()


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


# ── Sign or dispute a document with at most one root mistake (v1's check) ──
## o = { title, kicker, intro, facts, ref, refLabel, head, rows: [{k, name, sub, val, tone}], root, follows: {k:true},
##       explain: {k: text} or Callable(k)→text, followLine, signLabel, disputeLabel, gentleHint, warnLine,
##       rightLine: String or Callable(root)→text, okLine, badLine, doneText, story, leave, key, label,
##       after: Callable(result)→String, stampOk, stampBad }
## o.out = { result: "caught"|"ok"|"signed", misses }. Signing a wrong document always grades "later".
static func check(T, o: Dictionary) -> String:
	var rows: Array = o.rows
	var root = o.get("root", null)
	var follows: Dictionary = o.get("follows", {})
	var st := {"flag": "", "misses": 0, "warned": false, "acted": false, "done": false,
		"body": null, "foot": null, "msg": "", "msg_ok": false, "done_cb": Callable(), "draw": Callable(), "dispute": Callable(), "sign": Callable()}
	var name_of := func(k):
		for r in rows:
			if str(r.k) == str(k):
				return str(r.name)
		return str(k)
	var explain := func(k):
		var e = o.get("explain", {})
		if e is Callable:
			return str(e.call(k))
		if e is Dictionary:
			return str(e.get(str(k), "That line checks out."))
		return "That line checks out."
	var right_line := func() -> String:
		var rl = o.get("rightLine", "")
		if rl is Callable:
			return str(rl.call(root))
		return str(rl) if str(rl) != "" else "Caught it! The %s line was wrong." % str(name_of.call(root))
	var done_words := func(g: String) -> String:
		if o.get("story", false):
			return "Right on the first try." if g == "first" else ("Right on the second try." if g == "second" else "Next time, check every line first.")
		return "Right on the first try. Full pay." if g == "first" else ("Right on the second try. Half pay." if g == "second" else "No pay this time. Try another one tomorrow.")
	var finish := func(ok: bool, result: String, line: String) -> void:
		if bool(st.done):
			return
		st.done = true
		var g: String = "later" if not ok else ("first" if int(st.misses) == 0 else ("second" if int(st.misses) == 1 else "later"))
		o.out = {"result": result, "misses": int(st.misses)}
		if o.has("key"):
			T.record(str(o.key), str(o.get("label", o.get("title", ""))), g)
		var body: VBoxContainer = st.body
		_clear(body)
		body.add_child(T.ui.label(line, "Strong"))
		if o.has("after"):
			body.add_child(T.ui.label(str(o.after.call(result))))
		body.add_child(T.ui.label(done_words.call(g), "Muted"))
		var b: Button = T.ui.button(str(o.get("doneText", "Done")), true, func(): st.done_cb.call(g))
		body.add_child(b)
		b.call_deferred("grab_focus")
	st.finish = finish
	var draw := func() -> void:
		var body: VBoxContainer = st.body
		_clear(body)
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro) + " " + str(o.get("tapLine", "Is a line wrong? Tap it, then dispute it.")))))
		if str(o.get("facts", "")) != "":
			body.add_child(T.ui.label(str(o.facts), "Muted"))
		if str(o.get("ref", "")) != "":
			body.add_child(T.ui.label(str(o.get("refLabel", "Show the facts")), "Strong"))
			body.add_child(T.ui.label(str(o.ref), "Muted"))
		if str(o.get("head", "")) != "":
			body.add_child(T.ui.label(str(o.head), "Strong"))
		for r in rows:
			var b := Button.new()
			b.toggle_mode = true
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			var sub := ("  ·  " + str(r.sub)) if str(r.get("sub", "")) != "" else ""
			b.text = str(r.name) + sub + "    " + str(r.get("val", ""))
			b.button_pressed = str(st.flag) == str(r.k)
			var k: String = str(r.k)
			b.toggled.connect(func(on):
				st.flag = k if on else ""
				st.draw.call())
			body.add_child(b)
		if str(st.msg) != "":
			var m: Label = T.ui.label(str(st.msg), "Strong")
			col(m, UI.GOOD if bool(st.msg_ok) else UI.BAD)
			body.add_child(m)
		if T.mode() == "gentle" and str(o.get("gentleHint", "")) != "":
			body.add_child(T.ui.label("Gentle hint: " + str(o.gentleHint), "Muted"))
		var foot: HFlowContainer = st.foot
		_clear(foot)
		var dis: Button = T.ui.button(str(o.get("disputeLabel", "Dispute the flagged line")), false, func(): st.dispute.call())
		dis.disabled = str(st.flag) == ""
		foot.add_child(dis)
		foot.add_child(T.ui.button(str(o.get("signLabel", "Sign it")), true, func(): st.sign.call()))
		if o.get("leave", false) and not bool(st.acted):
			foot.add_child(T.ui.button("Leave it for now", false, func(): st.done_cb.call("")))
	st.draw = draw
	var dispute := func() -> void:
		if str(st.flag) == "":
			return
		st.acted = true
		if root != null and str(st.flag) == str(root):
			st.finish.call(true, "caught", right_line.call())
			return
		st.misses = int(st.misses) + 1
		st.msg_ok = false
		if root != null and follows.has(str(st.flag)):
			st.msg = str(o.get("followLine", "That line is wrong because a line above it is wrong. Where does the mistake start?"))
		else:
			st.msg = str(explain.call(st.flag))
		st.flag = ""
		st.draw.call()
	st.dispute = dispute
	var sign := func() -> void:
		st.acted = true
		if root == null:
			st.finish.call(true, "ok", str(o.get("okLine", "Every line checks out.")))
			return
		if T.mode() == "gentle" and not bool(st.warned):
			st.warned = true
			st.misses = int(st.misses) + 1
			st.msg_ok = false
			st.msg = str(o.get("warnLine", "Wait! One line does not match the facts. Check again, or sign anyway."))
			st.draw.call()
			return
		st.misses = 9
		st.finish.call(false, "signed", str(o.get("badLine", "Signed with a mistake. The %s line was wrong." % str(name_of.call(root)))))
	st.sign = sign
	var build := func(p: Dictionary, done: Callable) -> void:
		st.body = p.body
		st.foot = p.foot
		st.done_cb = done
		st.draw.call()
	var solve := func(how: String) -> void:
		if bool(st.done):
			return
		if how == "right":
			if root == null:
				st.finish.call(true, "ok", str(o.get("okLine", "Every line checks out.")))
			else:
				st.finish.call(true, "caught", right_line.call())
		elif how == "second":
			if root == null:
				st.finish.call(true, "ok", str(o.get("okLine", "Every line checks out.")))
			else:
				st.misses = 1
				st.finish.call(true, "caught", right_line.call())
		else:
			st.misses = 9
			st.finish.call(false, "signed", str(o.get("badLine", "Signed with a mistake.")))
	return await T.box(str(o.get("kind", "check")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── For each item, choose what went wrong (v1's proof) ──
## o = { title, kicker, intro, ask, items: [{ id, title, facts, rows: [[name, sub, val, tone]], ans }],
##       choices: [{ k, label }], hint: {k: text}, okWord, doneLine, keyPrefix, labelPrefix }
static func proof(T, o: Dictionary) -> String:
	var items: Array = o.items
	var choices: Array = o.choices
	var st := {"u": {}, "body": null, "foot": null, "done_cb": Callable(), "done": false, "draw": Callable(), "check": Callable()}
	var maxt := max_tries(T)
	for it in items:
		st.u[it.id] = {"v": "", "ok": false, "shown": false, "tries": 0, "hint": ""}
	var label_of := func(k):
		for c in choices:
			if str(c.k) == str(k):
				return str(c.label)
		return str(k)
	var fin := func() -> bool:
		for it in items:
			var x: Dictionary = st.u[it.id]
			if not (bool(x.ok) or bool(x.shown)):
				return false
		return true
	var grade := func() -> String:
		var w := 1
		for it in items:
			var x: Dictionary = st.u[it.id]
			w = maxi(w, 9 if bool(x.shown) else int(x.tries))
		return "first" if w == 1 else ("second" if w == 2 else "later")
	var draw := func() -> void:
		var body: VBoxContainer = st.body
		_clear(body)
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		for it in items:
			var x: Dictionary = st.u[it.id]
			body.add_child(T.ui.label(str(it.title), "Strong"))
			if str(it.get("facts", "")) != "":
				body.add_child(T.ui.label(str(it.facts), "Muted"))
			if it.has("rows"):
				doc(T, body, "", it.rows)
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(0, 44)
			ob.add_item("Choose one…")
			for c in choices:
				ob.add_item(str(c.label))
			var idx := 0
			for i in choices.size():
				if str(choices[i].k) == str(x.v):
					idx = i + 1
			ob.select(idx)
			ob.disabled = bool(x.ok) or bool(x.shown)
			var id: String = str(it.id)
			ob.item_selected.connect(func(i): st.u[id].v = ("" if i == 0 else str(choices[i - 1].k)))
			body.add_child(ob)
			if bool(x.ok):
				var l: Label = T.ui.label(str(o.get("okWord", "Proved.")) + " ✓", "Strong")
				col(l, UI.GOOD)
				body.add_child(l)
			elif bool(x.shown):
				body.add_child(T.ui.label("It was this one: " + str(label_of.call(it.ans)) + ".", "Muted"))
			elif str(x.hint) != "":
				var l: Label = T.ui.label(str(x.hint), "Strong")
				col(l, UI.BAD)
				body.add_child(l)
		var foot: HFlowContainer = st.foot
		_clear(foot)
		if fin.call():
			body.add_child(T.ui.label(str(o.get("doneLine", "Done.")), "Strong"))
			var b: Button = T.ui.button("Done", true, func(): st.done_cb.call(grade.call()))
			foot.add_child(b)
			b.call_deferred("grab_focus")
		else:
			foot.add_child(T.ui.button("Check", true, func(): st.check.call()))
	st.draw = draw
	var check := func() -> void:
		for it in items:
			var x: Dictionary = st.u[it.id]
			if bool(x.ok) or bool(x.shown):
				continue
			if str(x.v) == "":
				x.hint = "Choose one."
				continue
			x.tries = int(x.tries) + 1
			if str(x.v) == str(it.ans):
				x.ok = true
				x.hint = ""
			elif int(x.tries) >= maxt:
				x.shown = true
				x.v = str(it.ans)
				x.hint = ""
			else:
				var hh: Dictionary = o.get("hint", {})
				x.hint = ("Not that one. " + str(hh.get(str(it.ans), ""))) if T.mode() == "gentle" else "Not that one. Look again."
		st.draw.call()
	st.check = check
	var build := func(p: Dictionary, done: Callable) -> void:
		st.body = p.body
		st.foot = p.foot
		st.done_cb = done
		st.draw.call()
	var solve := func(how: String) -> void:
		if bool(st.done):
			return
		st.done = true
		var g: String = "first" if how == "right" else ("second" if how == "second" else "later")
		if o.has("keyPrefix"):
			for it in items:
				T.record(str(o.keyPrefix) + str(it.id), str(o.get("labelPrefix", "")) + str(it.title), g)
		st.done_cb.call(g)
	return await T.box(str(o.get("kind", "proof")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── Set each setting to the right option (v1's fix) ──
## o = { title, kicker, intro, ref, refLabel, docTitle, docSub, settings: [{ k, name, opts, right, start, hint }],
##       keyPrefix, labelPrefix, doneHtml }
static func fix(T, o: Dictionary) -> String:
	var S: Array = o.settings
	var st := {"v": {}, "tries": {}, "ok": {}, "shown": {}, "hint": {}, "body": null, "foot": null,
		"done_cb": Callable(), "done": false, "draw": Callable(), "check": Callable()}
	var maxt := max_tries(T)
	for s in S:
		st.v[s.k] = int(s.get("start", -1))
		st.tries[s.k] = 0
		st.ok[s.k] = false
		st.shown[s.k] = false
		st.hint[s.k] = ""
	var fin := func() -> bool:
		for s in S:
			if not (bool(st.ok[s.k]) or bool(st.shown[s.k])):
				return false
		return true
	var grade := func() -> String:
		var w := 1
		for s in S:
			w = maxi(w, 9 if bool(st.shown[s.k]) else int(st.tries[s.k]))
		return "first" if w == 1 else ("second" if w == 2 else "later")
	var draw := func() -> void:
		var body: VBoxContainer = st.body
		_clear(body)
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		if str(o.get("ref", "")) != "":
			body.add_child(T.ui.label(str(o.get("refLabel", "Show the facts")), "Strong"))
			body.add_child(T.ui.label(str(o.ref), "Muted"))
		body.add_child(T.ui.label(str(o.get("docTitle", "Settings")), "Strong"))
		if str(o.get("docSub", "")) != "":
			body.add_child(T.ui.label(str(o.docSub), "Muted"))
		for s in S:
			var row: HBoxContainer = T.ui.hbox(8)
			var l: Label = T.ui.label(str(s.name))
			l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(l)
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(220, 44)
			ob.add_item("Choose…")
			for op in s.opts:
				ob.add_item(str(op))
			ob.select(int(st.v[s.k]) + 1)
			ob.disabled = bool(st.ok[s.k]) or bool(st.shown[s.k])
			var k: String = str(s.k)
			ob.item_selected.connect(func(i):
				st.v[k] = i - 1
				st.draw.call())
			row.add_child(ob)
			if bool(st.ok[s.k]):
				var m: Label = T.ui.label("✓", "Strong")
				col(m, UI.GOOD)
				row.add_child(m)
			elif bool(st.shown[s.k]):
				row.add_child(T.ui.label("•", "Muted", false))
			elif int(st.tries[s.k]) > 0:
				var m: Label = T.ui.label("✗", "Strong")
				col(m, UI.BAD)
				row.add_child(m)
			body.add_child(row)
			if str(st.hint[s.k]) != "" and not (bool(st.ok[s.k]) or bool(st.shown[s.k])):
				body.add_child(T.ui.label(str(st.hint[s.k]), "Muted"))
		if fin.call() and str(o.get("doneHtml", "")) != "":
			body.add_child(T.ui.label(str(o.doneHtml), "Muted"))
		var foot: HFlowContainer = st.foot
		_clear(foot)
		if fin.call():
			var b: Button = T.ui.button("Done", true, func(): st.done_cb.call(grade.call()))
			foot.add_child(b)
			b.call_deferred("grab_focus")
		else:
			foot.add_child(T.ui.button("Check", true, func(): st.check.call()))
	st.draw = draw
	var check := func() -> void:
		for s in S:
			if bool(st.ok[s.k]) or bool(st.shown[s.k]):
				continue
			st.tries[s.k] = int(st.tries[s.k]) + 1
			if int(st.v[s.k]) == int(s.right):
				st.ok[s.k] = true
				st.hint[s.k] = ""
			elif int(st.tries[s.k]) >= maxt:
				st.shown[s.k] = true
				st.v[s.k] = int(s.right)
				st.hint[s.k] = ""
			else:
				st.hint[s.k] = str(s.get("hint", "Not yet.")) if T.mode() == "gentle" else "Not yet."
		st.draw.call()
	st.check = check
	var build := func(p: Dictionary, done: Callable) -> void:
		st.body = p.body
		st.foot = p.foot
		st.done_cb = done
		st.draw.call()
	var solve := func(how: String) -> void:
		if bool(st.done):
			return
		st.done = true
		var g: String = "first" if how == "right" else ("second" if how == "second" else "later")
		if o.has("keyPrefix"):
			for s in S:
				T.record(str(o.keyPrefix) + str(s.k), str(o.get("labelPrefix", "")) + str(s.name), g)
		st.done_cb.call(g)
	return await T.box(str(o.get("kind", "fix")), str(o.title), build, solve, str(o.get("kicker", "")), true)


# ── "Run it": time passes, rows pop in, a total counts. Nothing to answer. ──
## o = { title, kicker, intro, rows: [{ label, text, tone }], total: { label, from, to }, outro, doneText, wide }
static func timeline(T, o: Dictionary) -> String:
	var st := {"done": false, "done_cb": Callable()}
	var build := func(p: Dictionary, done: Callable) -> void:
		st.done_cb = done
		var body: VBoxContainer = p.body
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		for r in o.rows:
			var h: HBoxContainer = T.ui.hbox(10)
			var lab: Label = T.ui.label(str(r.label), "Strong", false)
			lab.custom_minimum_size = Vector2(210, 0)
			h.add_child(lab)
			var t: Label = T.ui.label(str(r.get("text", "")))
			t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			if str(r.get("tone", "")) == "bad":
				col(t, UI.BAD)
			elif str(r.get("tone", "")) == "good":
				col(t, UI.GOOD)
			h.add_child(t)
			body.add_child(h)
		if o.has("total"):
			var tot: Dictionary = o.total
			body.add_child(T.ui.label("%s %s" % [str(tot.get("label", "Total")), fmt(int(tot.get("to", 0)))], "Strong"))
		if str(o.get("outro", "")) != "":
			body.add_child(T.ui.label(str(o.outro), "Muted"))
		var b: Button = T.ui.button(str(o.get("doneText", "OK")), true, func(): st.done_cb.call("first"))
		p.foot.add_child(b)
		b.call_deferred("grab_focus")
	var solve := func(_how: String) -> void:
		if not bool(st.done):
			st.done = true
			st.done_cb.call("first")
	return await T.box(str(o.get("kind", "timeline")), str(o.title), build, solve, str(o.get("kicker", "")), bool(o.get("wide", false)))
