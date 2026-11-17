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


# ── Plumbing every kit mission shares (v1 kit.js names, kept exact) ──
static func fmt(c) -> String:
	return Money.fmt(c)


static func fmtW(c) -> String:
	return Money.fmt_w(c)


static func step(id, run) -> Dictionary:
	return {"id": id, "run": run}


## A mission's news lines with {name} filled in (T.say also fills, so this is harmless).
static func gossip(list: Array, api = null) -> Array:
	var nm := "you"
	if api != null and api.has_method("player_name"):
		nm = api.player_name()
	var out := []
	for g in list:
		var lines := (g.lines as Array).map(func(l): return str(l).replace("{name}", nm))
		out.append({"id": g.id, "who": g.who, "after": g.after, "lines": lines})
	return out


## A one-minute game's result → the pay rule's grade ("" = left for now).
static func gameGrade(r) -> String:
	var tier := ""
	if r is String:
		tier = r
	elif r is Dictionary:
		tier = str(r.get("tier", ""))
	match tier:
		"first", "second", "later":
			return tier
		"great":
			return "first"
		"ok":
			return "second"
		"poor":
			return "later"
	return ""


static func payTiers(pay: int) -> Dictionary:
	return {"great": "Full pay: %s." % fmt(pay), "ok": "Half pay: %s." % fmt(pay / 2), "poor": "No pay this time. Try again tomorrow."}


const TIER_WORD := {"great": "great ✓", "ok": "steady", "poor": "rough", "skip": "skipped"}


static func planLine(api) -> String:
	var pages: Dictionary = api.P.get("plan", {}) if api.P.get("plan") is Dictionary else {}
	if pages.is_empty():
		return "My Plan wall. Finish a mission to pin a page here."
	var bits := []
	for k in pages:
		bits.append("%s: %s" % [pages[k].title, pages[k].text])
	return "My Plan wall: " + " ".join(bits)


static func _clear(c: Node) -> void:
	for ch in c.get_children():
		c.remove_child(ch)
		ch.queue_free()


# ── Check: sign or dispute a document with at most one root mistake ──
static func check(T, o: Dictionary) -> String:
	var rows: Array = o.get("rows", [])
	var root := str(o.get("root", ""))
	var follows: Dictionary = o.get("follows", {})
	var st := {"flagged": "", "misses": 0, "warned": false, "acted": false, "finished": false, "tier": "", "done_btn": null}
	var name_of := func(k: String) -> String:
		for r in rows:
			if str(r["k"]) == k:
				return str(r["name"])
		return k
	var explain_of := func(k: String) -> String:
		var e = o.get("explain", null)
		if e is Callable:
			return str(e.call(k))
		if e is Dictionary:
			return str(e.get(k, "That line checks out."))
		return "That line checks out."
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		var foot: HFlowContainer = p.foot
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro)) + " " + str(o.get("tapLine", "Is a line wrong? Tap it, then dispute it."))))
		if o.has("facts"):
			body.add_child(T.ui.label(str(o.facts), "Muted"))
		if o.get("ref") is Callable or (o.get("ref") is String and str(o.get("ref", "")) != ""):
			body.add_child(T.ui.label(str(o.get("refLabel", "Reference")), "Kicker"))
			if o.get("ref") is Callable:
				var rv: VBoxContainer = T.ui.vbox(4)
				o.ref.call(rv)
				body.add_child(rv)
			else:
				body.add_child(T.ui.rich(T.fill(str(o.ref))))
		if str(o.get("head", "")) != "":
			body.add_child(T.ui.label(str(o.head), "Strong"))
		var msg: Label = T.ui.label("", "Strong")
		var dispute: Button = T.ui.button(str(o.get("disputeLabel", "Dispute the flagged line")), false)
		var sign: Button = T.ui.button(str(o.get("signLabel", "Sign it")), true)
		var leave: Button = null
		if bool(o.get("leave", false)):
			leave = T.ui.button("Leave it for now", false, func(): done.call(""))
		var flag_btns := {}
		for r in rows:
			var b := Button.new()
			b.toggle_mode = true
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.custom_minimum_size = Vector2(0, 52)
			var txt := str(r["name"])
			if str(r.get("sub", "")) != "":
				txt += " (" + str(r["sub"]) + ")"
			b.text = txt + "  —  " + str(r.get("val", ""))
			var tone := str(r.get("tone", ""))
			if tone == "ded":
				col(b, UI.BAD)
			elif tone == "net":
				col(b, UI.GOOD)
			var k := str(r["k"])
			b.pressed.connect(func():
				st.flagged = "" if st.flagged == k else k
				for kk in flag_btns:
					(flag_btns[kk] as Button).set_pressed_no_signal(kk == st.flagged)
				dispute.disabled = str(st.flagged) == "")
			flag_btns[k] = b
			body.add_child(b)
		body.add_child(msg)
		if T.mode() == "gentle" and str(o.get("gentleHint", "")) != "":
			body.add_child(T.ui.label("Gentle hint: " + str(o.gentleHint), "Muted"))
		foot.add_child(dispute)
		foot.add_child(sign)
		if leave != null:
			foot.add_child(leave)
		dispute.disabled = true
		var set_msg := func(t: String, ok: bool) -> void:
			msg.text = t
			col(msg, UI.GOOD if ok else UI.BAD)
		var finish := func(ok: bool, result: String, line: String) -> void:
			if bool(st.finished):
				return
			st.finished = true
			var g: String = "later" if not ok else ("first" if int(st.misses) == 0 else ("second" if int(st.misses) == 1 else "later"))
			st.tier = g
			o["out"] = {"result": result, "misses": int(st.misses)}
			if o.has("key"):
				T.record(str(o.key), str(o.get("label", o.get("title", ""))), g)
			_clear(body)
			_clear(foot)
			var ban: Label = T.ui.label(line, "Strong")
			col(ban, UI.GOOD if ok else UI.BAD)
			body.add_child(ban)
			var small := ""
			if bool(o.get("story", false)):
				small = {"first": "Right on the first try.", "second": "Right on the second try.", "later": "Next time, check every line first."}.get(g, "")
			else:
				small = {"first": "Right on the first try. Full pay.", "second": "Right on the second try. Half pay.", "later": "No pay this time. Try another one tomorrow."}.get(g, "")
			body.add_child(T.ui.label(small, "Muted"))
			var b: Button = T.ui.button(str(o.get("doneText", "Done")), true, func(): done.call(st.tier))
			foot.add_child(b)
			st.done_btn = b
			b.call_deferred("grab_focus")
		var dispute_fn := func() -> void:
			if bool(st.finished):
				return
			var fl := str(st.flagged)
			if fl == "":
				return
			st.acted = true
			if root != "" and fl == root:
				var line := "Caught it! The %s line was wrong." % name_of.call(root)
				var rl = o.get("rightLine", null)
				if rl is Callable:
					line = str(rl.call(root))
				elif rl is String and str(rl) != "":
					line = str(rl)
				finish.call(true, "caught", line)
				return
			st.misses = int(st.misses) + 1
			var m := ""
			if root != "" and follows.has(fl):
				m = str(o.get("followLine", "That line is wrong because a line above it is wrong. Where does the mistake start?"))
			else:
				m = explain_of.call(fl)
			set_msg.call(m, false)
			st.flagged = ""
			for kk in flag_btns:
				(flag_btns[kk] as Button).set_pressed_no_signal(false)
		var sign_fn := func() -> void:
			if bool(st.finished):
				return
			if root == "":
				st.acted = true
				finish.call(true, "ok", str(o.get("okLine", "Every line checks out.")))
				return
			st.acted = true
			if T.mode() == "gentle" and not bool(st.warned):
				st.warned = true
				st.misses = int(st.misses) + 1
				set_msg.call(str(o.get("warnLine", "Wait! One line does not match the facts. Check again, or sign anyway.")), false)
				return
			st.misses = 9
			var bl := str(o.get("badLine", ""))
			if bl == "":
				bl = "Signed with a mistake. The %s line was wrong." % name_of.call(root)
			finish.call(false, "signed", bl)
		dispute.pressed.connect(dispute_fn)
		sign.pressed.connect(sign_fn)
		st["dispute"] = dispute_fn
		st["sign"] = sign_fn
	var solve := func(how: String) -> void:
		if bool(st.get("finished", false)):
			if st.get("done_btn") != null:
				(st.done_btn as Button).pressed.emit()
			return
		if how == "wrong":
			if root == "":
				st.flagged = str(rows[0]["k"])
				st.dispute.call()
				st.flagged = str(rows[rows.size() - 1]["k"])
				st.dispute.call()
				st.sign.call()
				if not bool(st.finished):
					st.sign.call()
			else:
				st.sign.call()
				if not bool(st.finished):
					st.sign.call()
		else:
			if how == "second":
				for r in rows:
					if str(r["k"]) != root and not follows.has(str(r["k"])):
						st.flagged = str(r["k"])
						st.dispute.call()
						break
			if root != "":
				st.flagged = root
				st.dispute.call()
			else:
				st.sign.call()
		if bool(st.get("finished", false)) and st.get("done_btn") != null:
			(st.done_btn as Button).pressed.emit()
	return await T.box(str(o.get("kind", "check")), str(o.get("title", "Check it")), build, solve, str(o.get("kicker", "")), true)


# ── Proof: for each item, choose what went wrong ──
static func proof(T, o: Dictionary) -> String:
	var items: Array = o.get("items", [])
	var choices: Array = o.get("choices", [])
	var hint: Dictionary = o.get("hint", {})
	var maxt := max_tries(T)
	var st := {"u": {}, "finished": false}
	var label_of := func(k: String) -> String:
		for c in choices:
			if str(c["k"]) == k:
				return str(c["label"])
		return k
	var idx_of := func(k: String) -> int:
		for i in choices.size():
			if str(choices[i]["k"]) == k:
				return i + 1
		return 0
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		var foot: HFlowContainer = p.foot
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		if o.get("ref") is Callable:
			body.add_child(T.ui.label(str(o.get("refLabel", "Reference")), "Kicker"))
			var rv: VBoxContainer = T.ui.vbox(4)
			o.ref.call(rv)
			body.add_child(rv)
		var sels := {}
		var fbs := {}
		for it in items:
			var iid := str(it["id"])
			st.u[iid] = {"v": "", "tries": 0, "ok": false, "shown": false}
			body.add_child(T.ui.label(str(it["title"]), "Strong"))
			if str(it.get("facts", "")) != "":
				body.add_child(T.ui.label(str(it.facts), "Muted"))
			if it.get("html") is Callable:
				var hv: VBoxContainer = T.ui.vbox(4)
				it.html.call(hv)
				body.add_child(hv)
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(0, 44)
			ob.add_item("Choose one…")
			for c in choices:
				ob.add_item(str(c["label"]))
			ob.select(0)
			var cb := func(idx: int):
				st.u[iid]["v"] = (str(choices[idx - 1]["k"]) if idx > 0 else "")
			ob.item_selected.connect(cb)
			body.add_child(ob)
			var fb: Label = T.ui.label("", "Muted")
			body.add_child(fb)
			sels[iid] = ob
			fbs[iid] = fb
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		foot.add_child(check)
		foot.add_child(go)
		var finish := func() -> bool:
			for it in items:
				var x: Dictionary = st.u[str(it["id"])]
				if not (bool(x.ok) or bool(x.shown)):
					return false
			return true
		var grade := func() -> String:
			var w := 1
			for it in items:
				var x: Dictionary = st.u[str(it["id"])]
				w = maxi(w, 9 if bool(x.shown) else maxi(1, int(x.tries)))
			return "first" if w == 1 else ("second" if w == 2 else "later")
		var check_fn := func() -> void:
			var first := ""
			for it in items:
				var iid := str(it["id"])
				var x: Dictionary = st.u[iid]
				if bool(x.ok) or bool(x.shown):
					continue
				if str(x.v) == "":
					x.no = true
					fbs[iid].text = "Choose one."
					col(fbs[iid], UI.BAD)
					if first == "":
						first = iid
					continue
				var right := str(x.v) == str(it["ans"])
				x.tries = int(x.tries) + 1
				if right:
					x.ok = true
					x.no = false
					fbs[iid].text = str(o.get("okWord", "Proved.")) + " ✓"
					col(fbs[iid], UI.GOOD)
				elif int(x.tries) >= maxt:
					x.shown = true
					x.no = false
					x.v = str(it["ans"])
					sels[iid].select(idx_of.call(str(it["ans"])))
					fbs[iid].text = "It was this one: " + label_of.call(str(it["ans"])) + "."
					col(fbs[iid], UI.MUTED)
				else:
					x.no = true
					if T.mode() == "gentle" and hint.has(str(it["ans"])):
						fbs[iid].text = "Not that one. " + str(hint[str(it["ans"])])
					else:
						fbs[iid].text = "Not that one. Look again."
					col(fbs[iid], UI.BAD)
					if first == "":
						first = iid
				sels[iid].disabled = bool(x.ok) or bool(x.shown)
			if finish.call():
				check.visible = false
				go.visible = true
				go.call_deferred("grab_focus")
			elif first != "":
				(sels[first] as OptionButton).call_deferred("grab_focus")
		var wrong_key := func(ans: String) -> String:
			for c in choices:
				if str(c["k"]) != ans:
					return str(c["k"])
			return ans
		var set_round := func(rd: String) -> void:
			for it in items:
				var iid := str(it["id"])
				var x: Dictionary = st.u[iid]
				if bool(x.ok) or bool(x.shown):
					continue
				var v := str(it["ans"]) if rd == "r" else str(wrong_key.call(str(it["ans"])))
				x.v = v
				(sels[iid] as OptionButton).select(idx_of.call(v))
		check.pressed.connect(check_fn)
		go.pressed.connect(func():
			if o.has("keyPrefix"):
				for it in items:
					var x: Dictionary = st.u[str(it["id"])]
					var tt := "later"
					if bool(x.ok):
						tt = "first" if int(x.tries) <= 1 else "second"
					T.record(str(o.keyPrefix) + str(it["id"]), str(o.get("labelPrefix", "")) + str(it["title"]), tt)
			done.call(grade.call()))
		st["check"] = check_fn
		st["set_round"] = set_round
		st["go_btn"] = go
	var solve := func(how: String) -> void:
		if st.get("go_btn") == null:
			return
		var rounds := ["r"] if how == "right" else (["w", "r"] if how == "second" else ["w", "w", "w"])
		for rd in rounds:
			if (st.go_btn as Button).visible:
				break
			st.set_round.call(rd)
			st.check.call()
		if (st.go_btn as Button).visible:
			(st.go_btn as Button).pressed.emit()
	return await T.box(str(o.get("kind", "proof")), str(o.get("title", "Prove it")), build, solve, str(o.get("kicker", "")), true)


# ── Fix: set each setting to the right option ──
static func fix(T, o: Dictionary) -> String:
	var settings: Array = o.get("settings", [])
	var maxt := max_tries(T)
	var st := {"u": {}, "labels": {}}
	for s in settings:
		st.u[str(s.k)] = {"v": int(s.get("start", 0)), "tries": 0, "ok": false, "shown": false}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		var foot: HFlowContainer = p.foot
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		if o.get("ref") is Callable:
			body.add_child(T.ui.label(str(o.get("refLabel", "Reference")), "Kicker"))
			var rv: VBoxContainer = T.ui.vbox(4)
			o.ref.call(rv)
			body.add_child(rv)
		body.add_child(T.ui.label(str(o.get("docTitle", "Settings")), "Kicker"))
		if str(o.get("docSub", "")) != "":
			body.add_child(T.ui.label(str(o.docSub), "Muted"))
		var sels := {}
		var fbs := {}
		for s in settings:
			var k := str(s.k)
			var row: HBoxContainer = T.ui.hbox(8)
			var lab: Label = T.ui.label(str(s.name), "Strong")
			lab.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(lab)
			var ob := OptionButton.new()
			ob.custom_minimum_size = Vector2(320, 44)
			for opt in s.opts:
				ob.add_item(str(opt))
			ob.select(int(st.u[k].v))
			var kk := str(s.k)
			ob.item_selected.connect(func(idx: int): st.u[kk].v = idx)
			row.add_child(ob)
			body.add_child(row)
			var fb: Label = T.ui.label("", "Muted")
			body.add_child(fb)
			sels[k] = ob
			fbs[k] = fb
		var done_box: VBoxContainer = T.ui.vbox(4)
		body.add_child(done_box)
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		foot.add_child(check)
		foot.add_child(go)
		var finish := func() -> bool:
			for s in settings:
				var x: Dictionary = st.u[str(s.k)]
				if not (bool(x.ok) or bool(x.shown)):
					return false
			return true
		var grade := func() -> String:
			var w := 1
			for s in settings:
				var x: Dictionary = st.u[str(s.k)]
				w = maxi(w, 9 if bool(x.shown) else maxi(1, int(x.tries)))
			return "first" if w == 1 else ("second" if w == 2 else "later")
		var check_fn := func() -> void:
			var first := ""
			for s in settings:
				var k := str(s.k)
				var x: Dictionary = st.u[k]
				if bool(x.ok) or bool(x.shown):
					continue
				var right := int(x.v) == int(s.right)
				x.tries = int(x.tries) + 1
				if right:
					x.ok = true
					x.no = false
					fbs[k].text = "✓"
					col(fbs[k], UI.GOOD)
				elif int(x.tries) >= maxt:
					x.shown = true
					x.no = false
					x.v = int(s.right)
					sels[k].select(int(s.right))
					fbs[k].text = "It should be: " + str(s.opts[int(s.right)]) + "."
					col(fbs[k], UI.MUTED)
				else:
					x.no = true
					fbs[k].text = str(s.get("hint", "Not yet.")) if T.mode() == "gentle" else "Not yet."
					col(fbs[k], UI.BAD)
					if first == "":
						first = k
				sels[k].disabled = bool(x.ok) or bool(x.shown)
			if finish.call():
				check.visible = false
				go.visible = true
				_clear(done_box)
				var dh = o.get("doneHtml", null)
				if dh is Callable:
					dh.call(done_box)
				elif dh is String and str(dh) != "":
					done_box.add_child(T.ui.rich(T.fill(str(dh))))
				go.call_deferred("grab_focus")
			elif first != "":
				(sels[first] as OptionButton).call_deferred("grab_focus")
		var set_round := func(rd: String) -> void:
			for s in settings:
				var k := str(s.k)
				var x: Dictionary = st.u[k]
				if bool(x.ok) or bool(x.shown):
					continue
				var v := int(s.right) if rd == "r" else ((int(s.right) + 1) % (s.opts as Array).size())
				x.v = v
				(sels[k] as OptionButton).select(v)
		check.pressed.connect(check_fn)
		go.pressed.connect(func():
			if o.has("keyPrefix"):
				for s in settings:
					var x: Dictionary = st.u[str(s.k)]
					var tt := "later"
					if bool(x.ok):
						tt = "first" if int(x.tries) <= 1 else "second"
					T.record(str(o.keyPrefix) + str(s.k), str(o.get("labelPrefix", "")) + str(s.name), tt)
			done.call(grade.call()))
		st["check"] = check_fn
		st["set_round"] = set_round
		st["go_btn"] = go
	var solve := func(how: String) -> void:
		if st.get("go_btn") == null:
			return
		var rounds := ["r"] if how == "right" else (["w", "r"] if how == "second" else ["w", "w", "w"])
		for rd in rounds:
			if (st.go_btn as Button).visible:
				break
			st.set_round.call(rd)
			st.check.call()
		if (st.go_btn as Button).visible:
			(st.go_btn as Button).pressed.emit()
	return await T.box(str(o.get("kind", "fix")), str(o.get("title", "Fix it")), build, solve, str(o.get("kicker", "")), true)


# ── Timeline: time passes, the numbers are already decided (nothing to answer) ──
static func timeline(T, o: Dictionary) -> void:
	var st := {"done": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		st.done = done
		var body: VBoxContainer = p.body
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(T.fill(str(o.intro))))
		for r in o.get("rows", []):
			var row: HBoxContainer = T.ui.hbox(10)
			var lab: Label = T.ui.label(str(r.get("label", "")), "Strong")
			lab.custom_minimum_size = Vector2(90, 0)
			row.add_child(lab)
			var tone := str(r.get("tone", ""))
			var txt: Control = null
			if r.get("html") is Callable:
				var v: VBoxContainer = T.ui.vbox(2)
				r.html.call(v)
				txt = v
			else:
				var rl: RichTextLabel = T.ui.rich(str(r.get("html", "")))
				if tone == "good":
					col(rl, UI.GOOD)
				elif tone == "bad":
					col(rl, UI.BAD)
				txt = rl
			txt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(txt)
			body.add_child(row)
		var dh = o.get("outro", null)
		if dh is Callable:
			dh.call(body)
		elif dh is String and str(dh) != "":
			body.add_child(T.ui.rich(T.fill(str(dh))))
		var go: Button = T.ui.button(str(o.get("doneText", "OK")), true, func(): done.call(""))
		p.foot.add_child(go)
		go.call_deferred("grab_focus")
	var solve := func(_how: String) -> void:
		if st.get("done") != null:
			st.done.call("")
	await T.box(str(o.get("kind", "timeline")), str(o.get("title", "Watch it happen")), build, solve, str(o.get("kicker", "")), true)


static func _strip_tags(t: String) -> String:
	var re := RegEx.new()
	re.compile("<[^>]+>")
	return re.sub(t, "", true)
