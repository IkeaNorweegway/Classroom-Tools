# Realm's own panels on T.box. Each has a test-player move (solve), so auto=right|second|wrong can play them.
#   frost_line(…)        a number line drawn in frost (cold on the left, warm on the right), with points
#   worked_example(T)    Hesper's frost-window lesson: −3/4 and −1/4, then one point with three names
#   order_line(T, o)     tap cards from least to greatest; checked by value; Gentle: Ask Hesper and "look again at A and B"
#   step_order(T, o)     the frost recipe's four steps in order, with a decoy card (the misconception)
#   pie_test(T)          the rune's test: sixths drop into a grain pie beside the stone's 2/5
#   bar(den, filled, …)  a cart drawn as a bar in equal parts (the harvest, Gentle only)
extends RefCounted

const Frac = preload("res://engine/core/frac.gd")
const Ch1 = preload("res://games/realm/ch1.gd")
const UIScript = preload("res://engine/ui/ui.gd")

const FROST_BG := Color("#e6f0f2")
const FROST_LINE := Color("#5d7891")
const COLD := Color("#3f73b8")
const WARM := Color("#c4553f")
const GOLD := Color("#d99a1e")


class Sketch extends Control:
	var fn: Callable
	var t := 1.0
	func _draw() -> void:
		fn.call(self)


static func sketch(h: float, fn: Callable) -> Sketch:
	var c := Sketch.new()
	c.fn = fn
	c.custom_minimum_size = Vector2(0, h)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


## Draw a frost line from lo to hi on c. points: [{ v (float), label, col?, below? }]. den: small ticks every 1/den.
static func draw_line(c: Control, font: Font, lo: float, hi: float, den: int, points: Array, appear := 1.0) -> void:
	var w := c.size.x
	var h := c.size.y
	c.draw_rect(Rect2(0, 0, w, h), FROST_BG)
	var x0 := 34.0
	var x1 := w - 34.0
	var y := h * 0.52
	var X := func(v: float) -> float: return x0 + (v - lo) / (hi - lo) * (x1 - x0)
	c.draw_line(Vector2(x0 - 8, y), Vector2(x1 + 8, y), FROST_LINE, 3.0, true)
	var steps := int(round((hi - lo) * den))
	for i in steps + 1:
		var v := lo + float(i) / den
		var whole := absf(v - round(v)) < 0.0001
		var tx: float = X.call(v)
		c.draw_line(Vector2(tx, y - (9 if whole else 5)), Vector2(tx, y + (9 if whole else 5)), FROST_LINE, 2.0 if whole else 1.0)
		if whole:
			var s := str(int(round(v))).replace("-", "−")
			c.draw_string(font, Vector2(tx - 20, y + 28), s, HORIZONTAL_ALIGNMENT_CENTER, 40, 15, Color("#2c2925"))
	c.draw_string(font, Vector2(6, 18), "cold", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, COLD)
	c.draw_string(font, Vector2(w - 50, 18), "warm", HORIZONTAL_ALIGNMENT_RIGHT, 44, 14, WARM)
	var zx: float = X.call(0.0)
	for i in points.size():
		var p: Dictionary = points[i]
		var px: float = lerpf(zx, X.call(float(p.v)), clampf(appear, 0.0, 1.0))
		var col: Color = p.get("col", COLD if float(p.v) < 0 else (WARM if float(p.v) > 0 else Color("#2c2925")))
		c.draw_circle(Vector2(px, y), 7.0, col)
		c.draw_circle(Vector2(px, y), 7.0, Color.WHITE, false, 2.0, true)
		var below: bool = p.get("below", i % 2 == 1)
		c.draw_string(font, Vector2(px - 40, y + (44 if below else -16)), str(p.label), HORIZONTAL_ALIGNMENT_CENTER, 80, 15, col.darkened(0.25))


static func frost_line(T, lo: float, hi: float, den: int, points: Array, h := 96.0) -> Sketch:
	var font: Font = T.ui.font
	return sketch(h, func(c): draw_line(c, font, lo, hi, den, points, c.t))


## Points for a list of value strings.
static func pts(items: Array) -> Array:
	var out := []
	for s in items:
		var v: Array = Ch1.F(s)
		out.append({"v": Frac.to_float(v), "label": Frac.text(v)})
	return out


static func _feedback(T, l: Label, text: String, good: bool) -> void:
	l.text = T.fill(text)
	l.add_theme_color_override("font_color", UIScript.GOOD if good else UIScript.BAD)


# ── Hesper's worked example (the lesson) ──
static func worked_example(T) -> void:
	var steps := [
		["She marks −3/4 and −1/4 on the frost line. \"Which is colder?\"", ["-3/4", "-1/4"],
			"−3/4 is further from zero, on the cold side. So −3/4 is colder."],
		["\"Owing a quarter of a silver is better than owing three-quarters. Same with cold.\"", ["-3/4", "-1/4"],
			"−1/4 is warmer, so [b]−1/4 > −3/4[/b]. On the line, the greater number is always to the right."],
		["She writes −3/4 three ways. \"One point, three names.\"", ["-3/4"],
			"[b]−3/4 = 3/(−4) = −(3/4)[/b]. One negative sign, anywhere in the fraction, puts the point on the cold side."],
	]
	var st := {"i": 0}
	await T.box("frost_example", "Hesper's frost window", func(p, done):
		var body: VBoxContainer = p.body
		var top: RichTextLabel = T.ui.rich("")
		body.add_child(top)
		var pv := {"p": []}
		var line := sketch(100, func(c): draw_line(c, T.ui.font, -1.0, 1.0, 4, pv.p, c.t))
		body.add_child(line)
		var bottom: RichTextLabel = T.ui.rich("")
		body.add_child(bottom)
		var nxt: Button = T.ui.button("Next", true)
		p.foot.add_child(nxt)
		var show := func():
			var s: Array = steps[st.i]
			top.text = s[0]
			bottom.text = s[2]
			pv.p = pts(s[1])
			if st.i == 2:
				pv.p[0].label = "−3/4 = 3/(−4) = −(3/4)"
			nxt.text = "Next" if st.i < steps.size() - 1 else "Got it"
			if T.reduce_motion or st.i > 0:
				line.t = 1.0
				line.queue_redraw()
			else:   # the points slide out from zero to where they belong (the words above already say where)
				var tw: Tween = line.create_tween()
				tw.tween_method(func(v): line.t = v; line.queue_redraw(), 0.0, 1.0, 0.6)
		nxt.pressed.connect(func():
			if st.i < steps.size() - 1:
				st.i += 1
				show.call()
			else:
				done.call(true))
		show.call()
		nxt.call_deferred("grab_focus"), func(_how):
			for b in T.ui.modal_layer.find_children("*", "Button", true, false):
				if (b as Button).text in ["Next", "Got it"]:
					(b as Button).pressed.emit()
					return, "The lesson · RN1", true)


# ── Order cards on the frost line, least to greatest ──
## o = { key, label, title, kicker, prompt, items: [strings], lo, hi, den, hint?, hint_btn?, why?, who?,
##       vals?: { item: float } and texts?: { item: text } (items that are not fractions, like √20: Chapter 3) }
static func order_line(T, o: Dictionary) -> String:
	var items: Array = o.items
	var by_val: bool = o.has("vals")
	var answer: Array = items.duplicate() if by_val else Ch1.sorted(items)
	if by_val:
		answer.sort_custom(func(a, b): return float(o.vals[a]) < float(o.vals[b]))
	var txt := func(s) -> String: return str(o.texts.get(s, s)) if by_val else Frac.text(Ch1.F(s))
	var lt := func(a, b) -> bool: return float(o.vals[a]) < float(o.vals[b]) if by_val else Frac.lt(Ch1.F(a), Ch1.F(b))
	var same := func(a, b) -> bool: return a == b if by_val else Frac.eq(Ch1.F(a), Ch1.F(b))
	var ptsf := func(list: Array) -> Array:
		if not by_val:
			return pts(list)
		var out := []
		for s in list:
			out.append({"v": float(o.vals[s]), "label": txt.call(s)})
		return out
	var max_tries := 3 if T.mode() == "gentle" else 2
	var st := {"picked": [], "tries": 0, "tier": "", "shown": false}
	var shuffled := items.duplicate()
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(str(T.S.seed) + o.key)
	for i in range(shuffled.size() - 1, 0, -1):
		var j := rng.randi_range(0, i)
		var tmp = shuffled[i]
		shuffled[i] = shuffled[j]
		shuffled[j] = tmp
	var ui = T.ui
	var refs := {}
	var tier = await T.box("order", o.get("title", "Order them"), func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich(T.fill(o.prompt)))
		var pv := {"p": []}
		# Fine ticks (o.den) and the picked cards as points are a hint: Gentle only, after a wrong try. Until then
		# the line shows quarters at most, so ordering is the student's own work.
		var helped := func() -> bool: return st.tier != "" or (T.mode() == "gentle" and st.tries > 0)
		var line := sketch(100, func(c): draw_line(c, ui.font, float(o.lo), float(o.hi), int(o.get("den", 4)) if helped.call() else mini(int(o.get("den", 4)), 4),
			pv.p if st.tier != "" else (ptsf.call(st.picked) if helped.call() else []), 1.0))
		body.add_child(line)
		body.add_child(ui.label("Your order, least to greatest:", "Muted"))
		var mine: Label = ui.label("(tap the cards)", "Strong")
		body.add_child(mine)
		var flow := HFlowContainer.new()
		flow.add_theme_constant_override("h_separation", 8)
		flow.add_theme_constant_override("v_separation", 8)
		body.add_child(flow)
		var fb: Label = ui.label("", "Strong")
		body.add_child(fb)
		var hint_l: Label = ui.label("", "Muted")
		hint_l.visible = false
		body.add_child(hint_l)
		var again: Button = ui.button("Start again")
		var check: Button = ui.button("Check", true)
		var hint_b: Button = ui.button(o.get("hint_btn", "Ask Hesper"))
		hint_b.visible = false
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		for b in [hint_b, again, check, cont]:
			p.foot.add_child(b)
		var cards := {}
		var redraw := func():
			var bits := []
			for s in st.picked:
				bits.append(txt.call(s))
			mine.text = "  <  ".join(bits) if bits.size() else "(tap the cards)"
			for s in cards:
				cards[s].disabled = st.picked.has(s) or st.tier != ""
			check.disabled = st.picked.size() != items.size() or st.tier != ""
			again.disabled = st.picked.is_empty() or st.tier != ""
			line.queue_redraw()
		for s in shuffled:
			var b: Button = ui.button(txt.call(s))
			b.custom_minimum_size = Vector2(76, 50)
			var sv: String = s
			b.pressed.connect(func():
				if not st.picked.has(sv) and st.tier == "":
					st.picked.append(sv)
					redraw.call())
			flow.add_child(b)
			cards[s] = b
		again.pressed.connect(func():
			st.picked.clear()
			redraw.call())
		hint_b.pressed.connect(func():
			hint_l.text = T.fill(str(o.get("hint", "")))
			hint_l.visible = true
			hint_b.visible = false)
		var finish := func(t: String):
			st.tier = t
			T.record(o.key, o.label, t)
			pv.p = ptsf.call(answer)
			hint_b.visible = false
			cont.visible = true
			cont.call_deferred("grab_focus")
			redraw.call()
		check.pressed.connect(func():
			if st.tier != "" or st.picked.size() != items.size():
				return
			var ok := true
			for i in answer.size():
				if not same.call(st.picked[i], answer[i]):
					ok = false
			if ok:
				_feedback(T, fb, "Right: " + "  <  ".join(st.picked.map(func(s): return txt.call(s))) + ".", true)
				finish.call(["first", "second", "third"][mini(st.tries, 2)])
				return
			st.tries += 1
			if st.tries >= max_tries:
				var right := "  <  ".join(answer.map(func(s): return txt.call(s)))
				_feedback(T, fb, "Not quite. The order is " + right + "." + ("\n" + str(o.why) if o.has("why") else ""), false)
				finish.call("later")
				return
			var msg := "Not yet."
			if T.mode() == "gentle":   # name the first pair that is out of order
				for i in st.picked.size() - 1:
					if not lt.call(st.picked[i], st.picked[i + 1]):
						msg = "Not yet. Look again at %s and %s: which one sits further right on the frost line?" % [txt.call(st.picked[i]), txt.call(st.picked[i + 1])]
						break
				hint_b.visible = o.has("hint") and not hint_l.visible
			else:
				msg = "Not yet. Try again."
			_feedback(T, fb, msg, false)
			st.picked.clear()
			redraw.call())
		cont.pressed.connect(func(): done.call(st.tier))
		refs.check = check
		refs.cont = cont
		refs.redraw = redraw
		redraw.call(), func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			var seq: Array = answer.duplicate()
			if how == "wrong" or (how == "second" and st.tries == 0):
				var t = seq[0]   # one swap wrong
				seq[0] = seq[1]
				seq[1] = t
			st.picked = seq
			refs.redraw.call()
			refs.check.pressed.emit(), o.get("kicker", ""), true)
	return str(tier)


# ── The frost recipe: put the steps in order ──
## o = { key, label, title, kicker, prompt, cards: [[id, text]], answer: [ids], decoy_fb, why }
static func step_order(T, o: Dictionary) -> String:
	var cards_def: Array = o.cards.duplicate()
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(str(T.S.seed) + o.key)
	for i in range(cards_def.size() - 1, 0, -1):
		var j := rng.randi_range(0, i)
		var tmp = cards_def[i]
		cards_def[i] = cards_def[j]
		cards_def[j] = tmp
	var text_of := {}
	for c in o.cards:
		text_of[c[0]] = c[1]
	var need: int = o.answer.size()
	var max_tries := 3 if T.mode() == "gentle" else 2
	var st := {"picked": [], "tries": 0, "tier": ""}
	var ui = T.ui
	var refs := {}
	var tier = await T.box("steps", o.get("title", "In what order?"), func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich(T.fill(o.prompt)))
		body.add_child(ui.label("Tap the %d steps in the order you'd do them. One card doesn't belong." % need, "Muted"))
		var mine: VBoxContainer = ui.vbox(4)
		body.add_child(mine)
		var flow := VBoxContainer.new()
		flow.add_theme_constant_override("separation", 6)
		body.add_child(flow)
		var fb: Label = ui.label("", "Strong")
		body.add_child(fb)
		var again: Button = ui.button("Start again")
		var check: Button = ui.button("Check", true)
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		for b in [again, check, cont]:
			p.foot.add_child(b)
		var btns := {}
		var redraw := func():
			for c in mine.get_children():
				c.queue_free()
			for i in st.picked.size():
				mine.add_child(ui.label("%d. %s" % [i + 1, text_of[st.picked[i]]], "Strong"))
			for id in btns:
				btns[id].disabled = st.picked.has(id) or st.picked.size() >= need or st.tier != ""
			check.disabled = st.picked.size() != need or st.tier != ""
			again.disabled = st.picked.is_empty() or st.tier != ""
		for c in cards_def:
			var b: Button = ui.button(c[1])
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			var id: String = c[0]
			b.pressed.connect(func():
				if st.picked.size() < need and not st.picked.has(id):
					st.picked.append(id)
					redraw.call())
			flow.add_child(b)
			btns[id] = b
		again.pressed.connect(func():
			st.picked.clear()
			redraw.call())
		check.pressed.connect(func():
			if st.tier != "":
				return
			if st.picked == o.answer:
				st.tier = ["first", "second", "third"][mini(st.tries, 2)]
				_feedback(T, fb, "Right: brackets, then the exponent, then multiply, then add.", true)
			else:
				st.tries += 1
				var msg := "Not yet."
				if st.picked.has("decoy"):
					msg = str(o.decoy_fb)
				elif T.mode() == "gentle":
					msg = "Not yet. Which comes first: the exponent or the multiplying?"
				if st.tries >= max_tries:
					st.tier = "later"
					msg += "\nThe order is: " + ", then ".join(o.answer.map(func(id): return text_of[id].split(":")[0].to_lower())) + "." + ("\n" + str(o.why) if o.has("why") else "")
				_feedback(T, fb, msg, false)
				if st.tier == "":
					st.picked.clear()
			if st.tier != "":
				T.record(o.key, o.label, st.tier)
				cont.visible = true
				cont.call_deferred("grab_focus")
			redraw.call())
		cont.pressed.connect(func(): done.call(st.tier))
		refs.check = check
		refs.cont = cont
		refs.redraw = redraw
		redraw.call(), func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			if how == "right" or (how == "second" and st.tries >= 1):
				st.picked = o.answer.duplicate()
			else:   # the misconception: multiply before squaring
				st.picked = ["bracket", "decoy", "square", "add"].slice(0, need)
			refs.redraw.call()
			refs.check.pressed.emit(), o.get("kicker", ""), true)
	return str(tier)


# ── The rune's test: a grain pie in sixths beside the stone's 2/5 ──
static func _pie(c: Control, centre: Vector2, r: float, parts: int, filled: Array, label: String, font: Font) -> void:
	c.draw_circle(centre, r, Color("#f6efe0"))
	var a0 := -PI / 2.0
	for i in parts:
		var a := a0 + TAU * i / parts
		var b := a0 + TAU * (i + 1) / parts
		if i < filled.size() and filled[i] != null:
			var pts2 := PackedVector2Array([centre])
			for k in 13:
				var t := lerpf(a, b, k / 12.0)
				pts2.append(centre + Vector2(cos(t), sin(t)) * r)
			c.draw_colored_polygon(pts2, filled[i])
		c.draw_line(centre, centre + Vector2(cos(a), sin(a)) * r, Color("#6b5a40"), 2.0, true)
	c.draw_arc(centre, r, 0, TAU, 48, Color("#6b5a40"), 2.5, true)
	c.draw_string(font, centre + Vector2(-90, r + 24), label, HORIZONTAL_ALIGNMENT_CENTER, 180, 15, Color("#2c2925"))


static func pie_test(T) -> void:
	var ui = T.ui
	var st := {"a": false, "b": false, "tried_a": false, "tried_b": false}
	var refs := {}
	await T.box("pie", "Test it: a grain pie in sixths", func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich("Orrin cuts a grain pie into [b]sixths[/b]. Beside it, the same size pie shows what the stone gives: [b]2/5[/b]."))
		var pies := sketch(200, func(c):
			var r := minf(72.0, c.size.x / 5.0)
			var fill := []
			for i in 6:
				fill.append(null)
			if st.a:
				for i in 3:
					fill[i] = Color("#e8b84a")
			if st.b:
				for i in 2:
					fill[3 + i] = Color("#c98a2e")
			var n := (3 if st.a else 0) + (2 if st.b else 0)
			_pie(c, Vector2(c.size.x * 0.28, 90), r, 6, fill, "1/2 + 1/3: %d sixths" % n if n > 0 else "Sixths", ui.font)
			_pie(c, Vector2(c.size.x * 0.72, 90), r, 5, [Color("#8b8e96"), Color("#8b8e96")], "The stone: 2/5", ui.font))
		body.add_child(pies)
		var rows := []
		for q in [["How many sixths make 1/2?", 3, "a", "Split the pie in half. How many sixths are in one half?"],
				["How many sixths make 1/3?", 2, "b", "Split the pie in three equal parts. How many sixths are in one of them?"]]:
			var row: HBoxContainer = ui.hbox(8)
			var l: Label = ui.label(q[0], "Strong", false)
			l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(l)
			var f := LineEdit.new()
			f.custom_minimum_size = Vector2(90, 46)
			row.add_child(f)
			var b: Button = ui.button("Check", true)
			row.add_child(b)
			body.add_child(row)
			rows.append({"field": f, "btn": b, "ans": q[1], "k": q[2], "hint": q[3]})
		var fb: Label = ui.label("", "Strong")
		body.add_child(fb)
		var sum: RichTextLabel = ui.rich("")
		body.add_child(sum)
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		p.foot.add_child(cont)
		rows[1].field.editable = false
		rows[1].btn.disabled = true
		for r in rows:
			var rr: Dictionary = r
			var go := func():
				if st[rr.k]:
					return
				var v = Frac.parse(rr.field.text)
				st["tried_" + rr.k] = true
				if v != null and Frac.eq(v, [rr.ans, 1]):
					st[rr.k] = true
					rr.field.editable = false
					rr.btn.disabled = true
					_feedback(T, fb, "Right: %d sixths." % rr.ans, true)
					if rr.k == "a":
						rows[1].field.editable = true
						rows[1].btn.disabled = false
						rows[1].field.call_deferred("grab_focus")
					pies.queue_redraw()
					if st.a and st.b:
						sum.text = "[b]1/2 + 1/3 = 3/6 + 2/6 = 5/6[/b] of the pie. The stone gives each household [b]2/5[/b]: less than half."
						cont.visible = true
						cont.call_deferred("grab_focus")
				else:
					_feedback(T, fb, "Count again. " + rr.hint, false)
			rr.btn.pressed.connect(go)
			rr.field.text_submitted.connect(func(_t): go.call())
		rows[0].field.call_deferred("grab_focus")
		cont.pressed.connect(func(): done.call(true))
		refs.rows = rows
		refs.cont = cont, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			for r in refs.rows:
				if not st[r.k]:
					r.field.text = str(r.ans + 1) if how == "wrong" and not st["tried_" + r.k] else str(r.ans)
					r.btn.pressed.emit()
					return, "The grain-share stone · Stage 2", true)


# ── A cart as a bar in equal parts (Gentle: the harvest) ──
static func bar(T, den: int, filled: int, label: String) -> Callable:
	return func(body: VBoxContainer):
		var font: Font = T.ui.font
		body.add_child(sketch(70, func(c):
			var x0 := 10.0
			var w: float = c.size.x - 20.0
			var seg: float = w / den
			for i in den:
				var r := Rect2(x0 + i * seg, 8, seg - 3, 34)
				c.draw_rect(r, Color("#e8b84a") if i < filled else Color("#f2ece0"))
				c.draw_rect(r, Color("#6b5a40"), false, 1.5)
			c.draw_string(font, Vector2(x0, 62), label, HORIZONTAL_ALIGNMENT_LEFT, w, 15, Color("#2c2925"))))


# ════ Chapter 2 panels ════
#   seed_example(T)      Hesper's windowsill: the spell-seed doubling night by night (the lesson, PE1)
#   power_card(T, o)     a printed base and a typed integer exponent (an option adds a number in front, 8x³); one or two cards
#   pattern(T, o)        a column of powers of one base with blanks typed top to bottom, "÷ base" beside each filled row;
#                        options: the stone's false lines beside it, and a scale pan that takes a weight per answered row
#   name_box(T, …)       type a name (the cat), with a default
const GROW := Color("#5f8f3a")
const GROW_GOLD := Color("#b8a032")
const STONE := Color("#8b8e96")


static func _sized(l: Control, px: int) -> Control:
	l.add_theme_font_size_override("font_size", px)
	l.add_theme_font_size_override("normal_font_size", px)
	l.add_theme_font_size_override("bold_font_size", px)
	return l


# ── Hesper's windowsill (the lesson) ──
static func seed_example(T) -> void:
	var st := {"i": 0}
	var nights: Array = load("res://games/realm/ch2.gd").SEED_NIGHTS
	await T.box("seed_example", "Hesper's windowsill", func(p, done):
		var body: VBoxContainer = p.body
		var top: RichTextLabel = _sized(T.ui.rich(""), 22)
		body.add_child(top)
		var pv := {"n": 0}
		var pot := sketch(150, func(c):
			var w: float = c.size.x
			c.draw_rect(Rect2(0, 0, w, 150), Color("#f3ead8"))
			c.draw_rect(Rect2(0, 118, w, 32), Color("#c9b08a"))   # the sill
			var n: int = int(pow(2, pv.n))
			var r := 11.0
			var gap := minf(30.0, (w - 40.0) / maxf(1.0, n))
			var x0 := w / 2.0 - gap * (n - 1) / 2.0
			for i in n:
				var cx := x0 + gap * i
				c.draw_circle(Vector2(cx, 100), r, Color("#8a6a3a"))
				c.draw_line(Vector2(cx, 90), Vector2(cx, 76), GROW, 3.0, true)
				c.draw_circle(Vector2(cx + 4, 76), 5.0, GROW)
			c.draw_string(T.ui.font, Vector2(12, 24), "%d seed%s" % [n, "" if n == 1 else "s"], HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color("#2c2925")))
		body.add_child(pot)
		var nxt: Button = T.ui.button("Next", true)
		p.foot.add_child(nxt)
		var show := func():
			var s: Array = nights[st.i]
			pv.n = int(s[0])
			top.text = str(s[1])
			nxt.text = "Next" if st.i < nights.size() - 1 else "Got it"
			pot.queue_redraw()
		nxt.pressed.connect(func():
			if st.i < nights.size() - 1:
				st.i += 1
				show.call()
			else:
				done.call(true))
		show.call()
		nxt.call_deferred("grab_focus"), func(_how):
			for b in T.ui.modal_layer.find_children("*", "Button", true, false):
				if (b as Button).text in ["Next", "Got it"]:
					(b as Button).pressed.emit()
					return, "The lesson · PE1", true)


# ── The power card ──
## o = { key, label, record?, title, kicker, prompt, cards: [Ch2 card], tries?, hint?, hint_btn?, why?, lose?, show: Callable(body)?,
##       judge: Callable(i, exp, coef) → line (default: the card's named errors), pair_line? (two cards typed the wrong way round),
##       reveal? (the line after the last try, instead of "The answer is …"), bot_wrong? [exponents typed by auto=wrong] }
## Returns { tier: first | second | third | later | lost, typed: [[exp, coef], …] per try }.
static func power_card(T, o: Dictionary) -> Dictionary:
	var Ch2 = load("res://games/realm/ch2.gd")
	var cards: Array = o.cards
	var ui = T.ui
	var max_tries := int(o.get("tries", 3 if T.mode() == "gentle" else 2))
	var st := {"tries": 0, "tier": "", "typed": []}
	var refs := {}
	var res = await T.box("card", o.get("title", "Power card"), func(p, done):
		var body: VBoxContainer = p.body
		if o.has("show"):
			o.show.call(body)
		body.add_child(ui.rich(T.fill(str(o.prompt))))
		var fields := []
		var rows_col: VBoxContainer = ui.vbox(6)   # rows end-aligned, so the "=" and the bases line up whatever the left side is
		rows_col.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		for c in cards:
			var row: HBoxContainer = ui.hbox(10)
			row.alignment = BoxContainer.ALIGNMENT_END
			if str(c.get("expr", "")) != "":
				var ex: Label = _sized(ui.label(str(c.expr), "Strong", false), 30)
				ex.size_flags_vertical = Control.SIZE_SHRINK_END
				row.add_child(ex)
			var cf: LineEdit = null
			if c.has("coef"):
				cf = LineEdit.new()
				cf.custom_minimum_size = Vector2(76, 58)
				cf.placeholder_text = "?"
				cf.add_theme_color_override("font_placeholder_color", Color("#6b665d"))
				cf.alignment = HORIZONTAL_ALIGNMENT_CENTER
				_sized(cf, 26)
				cf.size_flags_vertical = Control.SIZE_SHRINK_END
				row.add_child(cf)
			# base with its exponent seated just up and to the right of it, like a superscript
			var pw := HBoxContainer.new()
			pw.add_theme_constant_override("separation", 2)
			var bl: Label = _sized(ui.label(str(c.base), "Strong", false), 48)
			bl.size_flags_vertical = Control.SIZE_SHRINK_END
			pw.add_child(bl)
			var up: VBoxContainer = ui.vbox(0)
			up.size_flags_vertical = Control.SIZE_SHRINK_END
			var ef := LineEdit.new()
			ef.custom_minimum_size = Vector2(60, 40)
			ef.placeholder_text = "?"
			ef.add_theme_color_override("font_placeholder_color", Color("#6b665d"))
			ef.alignment = HORIZONTAL_ALIGNMENT_CENTER
			_sized(ef, 20)
			up.add_child(ef)
			var sp := Control.new()
			sp.custom_minimum_size = Vector2(0, 31)
			up.add_child(sp)
			pw.add_child(up)
			row.add_child(pw)
			rows_col.add_child(row)
			fields.append({"exp": ef, "coef": cf})
		body.add_child(rows_col)
		var fb: Label = ui.label("", "Strong")
		body.add_child(fb)
		var hint_l: Label = ui.label("", "Muted")
		hint_l.visible = false
		body.add_child(hint_l)
		var hint_b: Button = ui.button(o.get("hint_btn", "Ask Hesper"))
		hint_b.visible = false
		hint_b.pressed.connect(func():
			hint_l.text = T.fill(str(o.get("hint", "")))
			hint_l.visible = true
			hint_b.visible = false)
		var check: Button = ui.button("Check", true)
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		for b in [hint_b, check, cont]:
			p.foot.add_child(b)
		var bad := func(t: String):
			fb.text = T.fill(t)
			fb.add_theme_color_override("font_color", UIScript.BAD)
		var answer_text := func() -> String: return ", ".join(cards.map(func(c): return Ch2.card_text(c)))
		var do_check := func():
			if st.tier != "":
				return
			var got := []
			for i in cards.size():
				var e = Frac.parse(fields[i].exp.text)
				var k = Frac.parse(fields[i].coef.text) if fields[i].coef != null else [0, 1]
				if e == null or k == null or e[1] != 1 or k[1] != 1:
					bad.call("Type a whole number in each box, like 5 or -3.")
					return
				got.append([int(e[0]), int(k[0])])
			st.typed.append(got)
			var ok := true
			for i in cards.size():
				if not Ch2.card_right(cards[i], got[i][0], got[i][1]):
					ok = false
			if ok:
				st.tier = ["first", "second", "third"][mini(st.tries, 2)]
				fb.text = "Right: %s." % answer_text.call()
				fb.add_theme_color_override("font_color", UIScript.GOOD)
			else:
				st.tries += 1
				var extra := ""
				if o.has("pair_line") and cards.size() == 2 and got[0][0] == int(cards[1].answer) and got[1][0] == int(cards[0].answer):
					extra = str(o.pair_line)
				for i in cards.size():
					if extra == "" and not Ch2.card_right(cards[i], got[i][0], got[i][1]):
						extra = str(o.judge.call(i, got[i][0], got[i][1])) if o.has("judge") else Ch2.card_line(cards[i], got[i][0], got[i][1])
				if st.tries >= max_tries:
					st.tier = "lost" if o.get("lose", false) else "later"
					var tail := ("\n" + str(o.reveal)) if o.has("reveal") else ("\nThe answer is %s." % answer_text.call() + ("\n" + str(o.why) if o.has("why") else ""))
					bad.call(("Not quite. " + extra).strip_edges() + ("" if st.tier == "lost" else tail))
					hint_b.visible = false
				else:
					bad.call(("Not yet. " + extra).strip_edges() + ("" if T.mode() == "gentle" else " Try again."))
					hint_b.visible = T.mode() == "gentle" and o.has("hint") and not hint_l.visible
			if st.tier != "":
				if o.get("record", true) and o.has("key"):
					T.record(o.key, o.label, "later" if st.tier == "lost" else st.tier, {"typed": st.typed, "answer": answer_text.call()})
				check.disabled = true
				for f in fields:
					f.exp.editable = false
					if f.coef != null:
						f.coef.editable = false
				cont.visible = true
				cont.call_deferred("grab_focus")
		check.pressed.connect(do_check)
		for f in fields:
			f.exp.text_submitted.connect(func(_t): do_check.call())
			if f.coef != null:
				f.coef.text_submitted.connect(func(_t): do_check.call())
		cont.pressed.connect(func(): done.call(st.tier))
		(fields[0].coef if fields[0].coef != null else fields[0].exp).call_deferred("grab_focus")
		refs.fields = fields
		refs.cont = cont
		refs.check = do_check, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			var right: bool = how == "right" or (how == "second" and st.tries >= 1)
			for i in cards.size():
				var c: Dictionary = cards[i]
				var e: int = int(c.answer)
				var k: int = int(c.get("coef", 0))
				if not right:
					if o.has("bot_wrong"):
						e = int(o.bot_wrong[mini(i, o.bot_wrong.size() - 1)])
					elif c.get("coef_traps", []).size():
						k = int(c.coef_traps[0][0])
					elif c.traps.size():
						e = int(c.traps[0][0])
					else:
						e += 1
				refs.fields[i].exp.text = str(e)
				if refs.fields[i].coef != null:
					refs.fields[i].coef.text = str(k)
			refs.check.call(), o.get("kicker", ""), true)
	return {"tier": str(res), "typed": st.typed}


# ── The pattern panel ──
## o = { title, kicker, prompt, base (int: "÷ base" beside each row below the first), rows: [[label, value, blank?, ask?]],
##       stone?: [the stone's lines, same rows], pan? (a scale pan takes a weight per answered blank), hint?, hint_btn?,
##       traps?: { row index: [[value, line]] }, bot_wrong?: { row index: value } }. Blanks are steps (never recorded); a wrong
## value says so and the student tries again. Returns true when every blank is filled.
static func pattern(T, o: Dictionary) -> bool:
	var ui = T.ui
	var rows: Array = o.rows
	var st := {"filled": {}, "tried": {}, "weights": []}
	var refs := {}
	var blanks := []
	for i in rows.size():
		if rows[i].size() > 2 and rows[i][2]:
			blanks.append(i)
	await T.box("pattern", o.get("title", "The pattern"), func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich(T.fill(str(o.prompt))))
		var wrap: HBoxContainer = ui.hbox(18)
		body.add_child(wrap)
		var col: VBoxContainer = ui.vbox(4)
		col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		wrap.add_child(col)
		var cells := []
		for i in rows.size():
			var r: Array = rows[i]
			var row: HBoxContainer = ui.hbox(10)
			row.custom_minimum_size = Vector2(0, 46)
			var lab: Label = _sized(ui.label(str(r[0]), "Strong", false), 22)
			lab.custom_minimum_size = Vector2(88, 0)
			row.add_child(lab)
			var ask := str(r[3]) if r.size() > 3 else ""
			if ask != "":
				var al: Label = _sized(ui.label(ask, "", false), 20)
				al.custom_minimum_size = Vector2(110, 0)
				row.add_child(al)
			var val: Label = _sized(ui.label("" if (r.size() > 2 and r[2]) else Frac.text(Ch1.F(str(r[1]))), "Strong", false), 22)
			val.custom_minimum_size = Vector2(70, 0)
			row.add_child(val)
			var cell := {"val": val, "field": null, "btn": null, "div": null}
			if r.size() > 2 and r[2]:
				var f := LineEdit.new()
				f.custom_minimum_size = Vector2(96, 42)
				f.placeholder_text = "?"
				f.editable = false
				row.add_child(f)
				var b: Button = ui.button("Check", true)
				b.disabled = true
				row.add_child(b)
				cell.field = f
				cell.btn = b
			var dv: Label = _sized(ui.label("÷ %d" % int(o.base), "Muted", false), 18)
			dv.visible = i > 0 and not (r.size() > 2 and r[2])
			row.add_child(dv)
			cell.div = dv
			col.add_child(row)
			cells.append(cell)
		if o.has("stone"):   # the stone's lines, grey, beside the true ones
			var sc: VBoxContainer = ui.vbox(4)
			var sh: Label = ui.label("The stone", "Muted", false)
			sc.add_child(sh)
			for i in rows.size():
				var sl: Label = _sized(ui.label(str(o.stone[i]), "Strong", false), 22)
				sl.custom_minimum_size = Vector2(60, 42)
				sl.add_theme_color_override("font_color", STONE)
				sc.add_child(sl)
			wrap.add_child(sc)
		var pan: Control = null
		if o.get("pan", false):
			pan = sketch(250, func(c): _draw_pan(c, ui.font, st.weights))
			pan.custom_minimum_size = Vector2(190, 250)
			pan.size_flags_horizontal = Control.SIZE_SHRINK_END
			wrap.add_child(pan)
		var fb: Label = ui.label("", "Strong")
		body.add_child(fb)
		var hint_l: Label = ui.label("", "Muted")
		hint_l.visible = false
		body.add_child(hint_l)
		var hint_b: Button = ui.button(o.get("hint_btn", "Ask Hesper"))
		hint_b.visible = false
		hint_b.pressed.connect(func():
			hint_l.text = T.fill(str(o.get("hint", "")))
			hint_l.visible = true
			hint_b.visible = false)
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		p.foot.add_child(hint_b)
		p.foot.add_child(cont)
		var open_next := func():
			for i in blanks:
				if not st.filled.has(i):
					cells[i].field.editable = true
					cells[i].btn.disabled = false
					cells[i].field.call_deferred("grab_focus")
					return
			cont.visible = true
			cont.call_deferred("grab_focus")
		for i in blanks:
			var ii: int = i
			var go := func():
				if st.filled.has(ii):
					return
				var c: Dictionary = cells[ii]
				var v = Frac.parse(c.field.text)
				if v == null:
					fb.text = "Type a number, like 3 or 1/3."
					fb.add_theme_color_override("font_color", UIScript.BAD)
					return
				st.tried[ii] = true
				if Frac.eq(v, Ch1.F(str(rows[ii][1]))):
					st.filled[ii] = true
					c.field.visible = false
					c.btn.visible = false
					c.val.text = Frac.text(Ch1.F(str(rows[ii][1])))
					c.div.visible = true
					fb.text = "Right: %s = %s." % [rows[ii][0], Frac.text(v)]
					fb.add_theme_color_override("font_color", UIScript.GOOD)
					st.weights.append(Frac.to_float(v))
					if pan != null:
						pan.queue_redraw()
					open_next.call()
				else:
					var extra := ""
					for t in o.get("traps", {}).get(ii, []):
						if Frac.eq(v, Ch1.F(str(t[0]))):
							extra = str(t[1])
					fb.text = ("Not yet. " + extra).strip_edges() + ("" if T.mode() == "gentle" else " Try again.")
					fb.add_theme_color_override("font_color", UIScript.BAD)
					hint_b.visible = o.has("hint") and not hint_l.visible
			cells[ii].btn.pressed.connect(go)
			cells[ii].field.text_submitted.connect(func(_t): go.call())
		cont.pressed.connect(func(): done.call(true))
		open_next.call()
		refs.cells = cells
		refs.cont = cont, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			for i in blanks:
				if st.filled.has(i):
					continue
				var right := str(rows[i][1])
				var wrong := str(o.get("bot_wrong", {}).get(i, Frac.text(Frac.add(Ch1.F(right), [1, 1])))).replace("−", "-")
				refs.cells[i].field.text = wrong if how == "wrong" and not st.tried.has(i) else right
				refs.cells[i].btn.pressed.emit()
				return, o.get("kicker", ""), true)
	return true


## The vault's weighing pan: a beam on a post, the pan hanging from it, a weight dropped in for each answered row
## (sized by its value: a whole weight, a third, a ninth). With any weight the beam tips a hair.
static func _draw_pan(c: Control, font: Font, weights: Array) -> void:
	var w := c.size.x
	var h := c.size.y
	c.draw_rect(Rect2(0, 0, w, h), Color("#efe9dd"))
	var cx := w / 2.0
	c.draw_line(Vector2(cx, h - 16), Vector2(cx, 40), Color("#6b5a40"), 5.0)
	var tip := 0.06 if weights.size() > 0 else 0.0
	var a := Vector2(cx - 70, 40 + 70 * tip)
	var b := Vector2(cx + 70, 40 - 70 * tip)
	c.draw_line(a, b, Color("#a07a2e"), 4.0, true)
	c.draw_circle(Vector2(cx, 40), 5.0, Color("#6b5a40"))
	var pan_y := a.y + 90.0
	c.draw_line(a, Vector2(a.x - 34, pan_y), Color("#7a6a50"), 1.5, true)
	c.draw_line(a, Vector2(a.x + 34, pan_y), Color("#7a6a50"), 1.5, true)
	c.draw_arc(Vector2(a.x, pan_y), 38.0, 0.0, PI, 20, Color("#a07a2e"), 4.0, true)
	var x := a.x - 26.0
	for v in weights:
		var s := clampf(18.0 * sqrt(float(v)), 6.0, 22.0)
		c.draw_rect(Rect2(x, pan_y + 2 - s, s, s), Color("#5d5a55"))
		x += s + 4.0
	c.draw_string(font, Vector2(8, h - 4), "The pan", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("#6b665d"))


# ── A name box (the cat): a typed name, with a default ──
static func name_box(T, title: String, default_name: String) -> String:
	var refs := {}
	var v = await T.box("name", title, func(p, done):
		var f := LineEdit.new()
		f.text = default_name
		f.max_length = 16
		f.custom_minimum_size = Vector2(0, 48)
		p.body.add_child(f)
		var ok: Button = T.ui.button("Save", true)
		p.foot.add_child(ok)
		var fin := func(_t = ""):
			var s := f.text.strip_edges()
			done.call(s if s != "" else default_name)
		ok.pressed.connect(fin)
		f.text_submitted.connect(fin)
		f.call_deferred("grab_focus")
		f.call_deferred("select_all")
		refs.fin = fin, func(_how): refs.fin.call())
	return str(v)


# ════ Chapter 3 panels ════
#   root_box(T, o)       a length that may be irrational: √n / sqrt n / sqrt(n) (compared as n), a decimal to a tenth, or an exact
#                        value; named errors first, then a neighbouring tenth ("Close. Check the next digit.", not a try)
#   squeeze(T, o)        the radicand on a ladder of perfect squares: the two squares, the two roots (steps), then the estimate
#   square_tiles(T, o)   patch: a square of stones, step by step (the lesson); triangle: a right triangle with a square on each
#                        side and boxes for each square, the sum and the root (rune Stage 2); option cables: the two cables
#   tri_sketch(…)        a right triangle with its sides labelled (the ladder in Gentle, the Bridgecraft spots); deck_sketch(…)
const STONE_COL := Color("#b9ad98")
const COPPER := Color("#d9843b")
const INK := Color("#2c2925")


static func _ch3():
	return load("res://games/realm/ch3.gd")


## The root box's input, feedback and hint, added to body and foot. o: { answer (a length spec), traps, judge?, tries?, lose?,
## hint?, hint_btn?, why?, reveal?, record?, key, label, unit?, on_wrong? }. on_end(tier) when the check is over.
static func _root_entry(T, o: Dictionary, body: VBoxContainer, foot: Control, on_end: Callable) -> Dictionary:
	var Ch3 = _ch3()
	var ui = T.ui
	var max_tries := int(o.get("tries", 3 if T.mode() == "gentle" else 2))
	var st := {"tries": 0, "tier": "", "typed": []}
	var row: HBoxContainer = ui.hbox(8)
	var field := LineEdit.new()
	field.placeholder_text = "like √84 or 9.2"
	field.custom_minimum_size = Vector2(200, 48)
	row.add_child(field)
	if o.has("unit"):
		row.add_child(ui.label(str(o.unit), "Strong", false))
	var check: Button = ui.button("Check", true)
	row.add_child(check)
	body.add_child(row)
	body.add_child(ui.label(Ch3.ROOT_HELP, "Muted"))
	var fb: Label = ui.label("", "Strong")
	body.add_child(fb)
	var hint_l: Label = ui.label("", "Muted")
	hint_l.visible = false
	body.add_child(hint_l)
	var hint_b: Button = ui.button(o.get("hint_btn", "Ask Hesper"))
	hint_b.visible = false
	hint_b.pressed.connect(func():
		hint_l.text = T.fill(str(o.get("hint", "")))
		hint_l.visible = true
		hint_b.visible = false)
	foot.add_child(hint_b)
	var ans: String = str(o.answer)
	var ans_text: String = Ch3.length_text(ans)
	var bad := func(t: String):
		fb.text = T.fill(t)
		fb.add_theme_color_override("font_color", UIScript.BAD)
	var do_check := func():
		if st.tier != "":
			return
		var r: Dictionary = Ch3.root_check(field.text, ans, o.get("traps", []), o.get("judge"))
		if r.state == "empty":
			bad.call(Ch3.ROOT_HELP)
			return
		st.typed.append(field.text)
		if r.state == "close":
			bad.call(str(r.line))
			return
		if r.state == "right":
			st.tier = ["first", "second", "third"][mini(st.tries, 2)]
			fb.text = "Right: %s." % ans_text
			fb.add_theme_color_override("font_color", UIScript.GOOD)
		else:
			st.tries += 1
			var extra: String = str(r.line)
			if o.has("on_wrong"):
				o.on_wrong.call(r)
			if st.tries >= max_tries:
				hint_b.visible = false
				if o.get("lose", false):
					st.tier = "lost"
					bad.call(("Not quite. " + extra).strip_edges())
				else:
					st.tier = "later"
					var tail := ("\n" + str(o.reveal)) if o.has("reveal") else ("\nThe answer is %s." % ans_text + ("\n" + str(o.why) if o.has("why") else ""))
					bad.call(("Not quite. " + extra).strip_edges() + tail)
			else:
				bad.call(("Not yet. " + extra).strip_edges() + ("" if T.mode() == "gentle" else " Try again."))
				hint_b.visible = T.mode() == "gentle" and o.has("hint") and not hint_l.visible
		if st.tier != "":
			if o.get("record", true) and o.has("key"):
				T.record(o.key, o.label, "later" if st.tier == "lost" else st.tier, {"typed": st.typed, "answer": ans_text})
			check.disabled = true
			field.editable = false
			on_end.call(st.tier)
	check.pressed.connect(do_check)
	field.text_submitted.connect(func(_t): do_check.call())
	return {"field": field, "check": do_check, "st": st}


## What the test player types: the answer (a root as √n; "second" types the tenth), or the named wrong value first.
static func _root_bot(o: Dictionary, how: String, st: Dictionary) -> String:
	var Ch3 = _ch3()
	var ans: String = str(o.answer)
	if how == "right" or (how == "second" and st.tries >= 1):
		if how == "second" and Ch3.irrational(ans):
			return Ch3._tenth_text(Ch3.radicand(ans))
		return Ch3.spec_typed(ans)
	if o.has("bot_wrong"):
		return str(o.bot_wrong)
	if o.get("traps", []).size():
		return Ch3.spec_typed(str(o.traps[0][0]))
	return "%.1f" % (Ch3.spec_value(ans) + 1.5)


## A length check in the root box. o as _root_entry, plus title, kicker, prompt, show?: Callable(body), bot_wrong?.
## → "first" | "second" | "third" | "later" (| "lost").
static func root_box(T, o: Dictionary) -> String:
	var refs := {}
	var tier = await T.box("root", o.get("title", "Find the length"), func(p, done):
		var body: VBoxContainer = p.body
		if o.has("show"):
			o.show.call(body)
		body.add_child(T.ui.rich(T.fill(str(o.prompt))))
		var cont: Button = T.ui.button("Continue", true)
		cont.visible = false
		var e := _root_entry(T, o, body, p.foot, func(_t):
			cont.visible = true
			cont.call_deferred("grab_focus"))
		p.foot.add_child(cont)
		cont.pressed.connect(func(): done.call(e.st.tier))
		e.field.call_deferred("grab_focus")
		refs.e = e
		refs.cont = cont, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			refs.e.field.text = _root_bot(o, how, refs.e.st)
			refs.e.check.call(), o.get("kicker", ""), true)
	return str(tier)


## The squeeze (design §6.2): n on a ladder of perfect squares. Steps (not recorded): the two perfect squares either side, then
## their roots; then the estimate to a tenth in the root box (recorded under o.key). o: { key, label, title, kicker, prompt, n,
## traps, hint?, hint_btn?, why?, steps: [3 labels] }. → the estimate's tier.
static func squeeze(T, o: Dictionary) -> String:
	var Ch3 = _ch3()
	var ui = T.ui
	var n := int(o.n)
	var lo: int = Ch3._isqrt(n)
	var e_o: Dictionary = o.duplicate()
	e_o.answer = "√%d" % n
	var st := {"step": 0, "tried": {}}
	var refs := {}
	var tier = await T.box("squeeze", o.get("title", "Between two squares"), func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich(T.fill(str(o.prompt))))
		var wrap: HBoxContainer = ui.hbox(18)
		body.add_child(wrap)
		var ladder := sketch(230, func(c): _draw_squeeze(c, ui.font, n, lo, int(st.step)))
		ladder.custom_minimum_size = Vector2(190, 230)
		ladder.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		wrap.add_child(ladder)
		var col: VBoxContainer = ui.vbox(8)
		col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		wrap.add_child(col)
		var rows := []
		for i in 2:
			var lab: Label = ui.label(str(o.steps[i]), "Strong")
			col.add_child(lab)
			var row: HBoxContainer = ui.hbox(8)
			var f1 := LineEdit.new()
			var f2 := LineEdit.new()
			for f in [f1, f2]:
				f.custom_minimum_size = Vector2(90, 44)
				f.placeholder_text = "?"
				f.editable = i == 0
			var b: Button = ui.button("Check", true)
			b.disabled = i != 0
			row.add_child(f1)
			row.add_child(ui.label("and", "", false))
			row.add_child(f2)
			row.add_child(b)
			col.add_child(row)
			rows.append({"a": f1, "b": f2, "btn": b, "want": [lo * lo, (lo + 1) * (lo + 1)] if i == 0 else [lo, lo + 1]})
		var fb: Label = ui.label("", "Strong")
		col.add_child(fb)
		var est_lab: Label = ui.label(str(o.steps[2]), "Strong")
		est_lab.visible = false
		body.add_child(est_lab)
		var est_box: VBoxContainer = ui.vbox(6)
		est_box.visible = false
		body.add_child(est_box)
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		var e := _root_entry(T, e_o, est_box, p.foot, func(_t):
			cont.visible = true
			cont.call_deferred("grab_focus"))
		p.foot.add_child(cont)
		var hint_b: Button = ui.button(o.get("hint_btn", "Ask Hesper"))
		hint_b.visible = false
		p.foot.add_child(hint_b)
		hint_b.pressed.connect(func():
			fb.text = T.fill(str(o.get("hint", "")))
			fb.add_theme_color_override("font_color", Color("#6b665d"))
			hint_b.visible = false)
		for i in 2:
			var r: Dictionary = rows[i]
			var ii: int = i
			var go := func():
				if int(st.step) != ii:
					return
				var x = Frac.parse(r.a.text)
				var y = Frac.parse(r.b.text)
				if x == null or y == null:
					fb.text = "Type a whole number in each box."
					fb.add_theme_color_override("font_color", UIScript.BAD)
					return
				st.tried[ii] = true
				var got := [Frac.to_float(x), Frac.to_float(y)]
				got.sort()
				if is_equal_approx(got[0], float(r.want[0])) and is_equal_approx(got[1], float(r.want[1])):
					r.a.text = str(r.want[0])
					r.b.text = str(r.want[1])
					for f in [r.a, r.b]:
						f.editable = false
					r.btn.disabled = true
					fb.text = "Right."
					fb.add_theme_color_override("font_color", UIScript.GOOD)
					hint_b.visible = false
					st.step = ii + 1
					ladder.queue_redraw()
					if ii == 0:
						for f in [rows[1].a, rows[1].b]:
							f.editable = true
						rows[1].btn.disabled = false
						rows[1].a.call_deferred("grab_focus")
					else:
						est_lab.visible = true
						est_box.visible = true
						e.field.call_deferred("grab_focus")
				else:
					fb.text = "Not yet." + ("" if T.mode() == "gentle" else " Try again.")
					fb.add_theme_color_override("font_color", UIScript.BAD)
					hint_b.visible = T.mode() == "gentle" and o.has("hint")
			r.btn.pressed.connect(go)
			r.a.text_submitted.connect(func(_t): go.call())
			r.b.text_submitted.connect(func(_t): go.call())
		rows[0].a.call_deferred("grab_focus")
		cont.pressed.connect(func(): done.call(e.st.tier))
		refs.rows = rows
		refs.e = e
		refs.cont = cont, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			var s := int(st.step)
			if s < 2:
				var r: Dictionary = refs.rows[s]
				var wrong: bool = how == "wrong" and not st.tried.has(s)
				r.a.text = str(int(r.want[0]) - (1 if wrong else 0))
				r.b.text = str(r.want[1])
				r.btn.pressed.emit()
				return
			refs.e.field.text = _root_bot(e_o, how, refs.e.st)
			refs.e.check.call(), o.get("kicker", ""), true)
	return str(tier)


## The squeeze's ladder: perfect squares as rungs on a scale, n marked between its two; after step 1 the two are gold, after
## step 2 their roots show beside them.
static func _draw_squeeze(c: Control, font: Font, n: int, lo: int, step: int) -> void:
	var w := c.size.x
	var h := c.size.y
	c.draw_rect(Rect2(0, 0, w, h), Color("#f3ead8"))
	var k0 := maxi(1, lo - 2)
	var k1 := lo + 3
	var v0 := float(k0 * k0)
	var v1 := float(k1 * k1)
	var Y := func(v: float) -> float: return h - 14.0 - (v - v0) / (v1 - v0) * (h - 28.0)
	var x := 70.0
	c.draw_line(Vector2(x, 10), Vector2(x, h - 10), Color("#6b5a40"), 3.0)
	for k in range(k0, k1 + 1):
		var y: float = Y.call(float(k * k))
		var hit := step >= 1 and (k == lo or k == lo + 1)
		var col := GOLD if hit else Color("#6b5a40")
		c.draw_line(Vector2(x - 22, y), Vector2(x + 22, y), col, 3.0 if hit else 2.0)
		c.draw_string(font, Vector2(4, y + 5), str(k * k), HORIZONTAL_ALIGNMENT_RIGHT, 38, 15, col.darkened(0.2))
		if step >= 2 and hit:
			c.draw_string(font, Vector2(x + 28, y + 5), "%d²" % k, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, col.darkened(0.2))
	var yn: float = Y.call(float(n))
	c.draw_circle(Vector2(x, yn), 7.0, COPPER)
	c.draw_string(font, Vector2(x + 28 + (34 if step >= 2 else 0), yn + 5), str(n), HORIZONTAL_ALIGNMENT_LEFT, -1, 17, COPPER.darkened(0.25))


## Square stones (patch) or a right triangle with a square on each side (triangle). See the section header.
## o (patch): { title, kicker, steps: [[side, caption]] }. o (triangle): { title, kicker, prompt, a, b, boxes: [[label, value]],
## cables? (draw the two cables instead: a taut c and the sagging a + b), bot_wrong?: { box index: value } }. → true.
static func square_tiles(T, o: Dictionary) -> bool:
	if o.has("steps"):
		return await _stone_patch(T, o)
	var ui = T.ui
	var boxes: Array = o.boxes
	var st := {"filled": {}, "tried": {}}
	var refs := {}
	await T.box("tiles", o.get("title", "Squares on the sides"), func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich(T.fill(str(o.get("prompt", "")))))
		var a := float(o.a)
		var b := float(o.b)
		var pic: Control
		if o.get("cables", false):
			pic = sketch(210, func(c): _draw_cables(c, ui.font, a, b, st.filled.size() >= boxes.size()))
		else:
			pic = sketch(215, func(c):
				var fills := ["%s² = ?" % _num_text(a), "%s² = ?" % _num_text(b), "?"]
				for i in 3:
					if st.filled.has(i):
						fills[i] = ("%s² = %s" % [_num_text(a) if i == 0 else _num_text(b), boxes[i][1]]) if i < 2 else str(boxes[i][1])
				var lab := [_num_text(a), _num_text(b), str(boxes[3][1]) if st.filled.has(3) else "?"]
				_draw_tri(c, ui.font, a, b, lab, true, fills))
		body.add_child(pic)
		var cells := []
		for i in boxes.size():
			var row: HBoxContainer = ui.hbox(10)
			var l: Label = ui.label(str(boxes[i][0]), "Strong", false)
			l.custom_minimum_size = Vector2(300, 0)
			row.add_child(l)
			var f := LineEdit.new()
			f.custom_minimum_size = Vector2(96, 42)
			f.placeholder_text = "?"
			f.editable = false
			row.add_child(f)
			var btn: Button = ui.button("Check", true)
			btn.disabled = true
			row.add_child(btn)
			body.add_child(row)
			cells.append({"field": f, "btn": btn})
		var fb: Label = ui.label("", "Strong")
		body.add_child(fb)
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		p.foot.add_child(cont)
		var open_next := func():
			for i in boxes.size():
				if not st.filled.has(i):
					cells[i].field.editable = true
					cells[i].btn.disabled = false
					cells[i].field.call_deferred("grab_focus")
					return
			cont.visible = true
			cont.call_deferred("grab_focus")
		for i in boxes.size():
			var ii: int = i
			var go := func():
				if st.filled.has(ii) or not cells[ii].field.editable:
					return
				var v = Frac.parse(cells[ii].field.text)
				if v == null:
					fb.text = "Type a number."
					fb.add_theme_color_override("font_color", UIScript.BAD)
					return
				st.tried[ii] = true
				if Frac.eq(v, [int(boxes[ii][1]), 1]):
					st.filled[ii] = true
					cells[ii].field.editable = false
					cells[ii].btn.disabled = true
					fb.text = "Right: %s." % str(boxes[ii][1])
					fb.add_theme_color_override("font_color", UIScript.GOOD)
					pic.queue_redraw()
					open_next.call()
				else:
					var named := ""
					for tr in o.get("traps", {}).get(ii, []):
						if Frac.eq(v, [int(tr[0]), 1]):
							named = " " + str(tr[1])
					fb.text = "Not yet." + named + ("" if T.mode() == "gentle" else " Try again.")
					fb.add_theme_color_override("font_color", UIScript.BAD)
			cells[ii].btn.pressed.connect(go)
			cells[ii].field.text_submitted.connect(func(_t): go.call())
		cont.pressed.connect(func(): done.call(true))
		open_next.call()
		refs.cells = cells
		refs.cont = cont, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			for i in boxes.size():
				if st.filled.has(i):
					continue
				var right := int(boxes[i][1])
				var wrong := right + 1
				if o.has("bot_wrong") and o.bot_wrong.has(i):
					wrong = int(o.bot_wrong[i])
				refs.cells[i].field.text = str(wrong if how == "wrong" and not st.tried.has(i) else right)
				refs.cells[i].btn.pressed.emit()
				return, o.get("kicker", ""), true)
	return true


static func _num_text(v: float) -> String:
	return str(int(v)) if is_equal_approx(v, roundf(v)) else "%.1f" % v


## The lesson's worked example: a square patch of stones per step, with its caption.
static func _stone_patch(T, o: Dictionary) -> bool:
	var steps: Array = o.steps
	var st := {"i": 0}
	await T.box("stone_example", o.get("title", "Square stones"), func(p, done):
		var body: VBoxContainer = p.body
		var top: RichTextLabel = _sized(T.ui.rich(""), 24)
		body.add_child(top)
		var pv := {"side": 0}
		var pic := sketch(250, func(c):
			var w: float = c.size.x
			var h: float = c.size.y
			c.draw_rect(Rect2(0, 0, w, h), Color("#e4dccb"))
			var s := int(pv.side)
			var cell := minf(24.0, (h - 40.0) / maxf(1.0, s))
			var x0 := w / 2.0 - cell * s / 2.0
			var y0 := 14.0
			for j in s:
				for i in s:
					c.draw_rect(Rect2(x0 + i * cell + 1, y0 + j * cell + 1, cell - 2, cell - 2), STONE_COL.darkened(0.08 * ((i + j) % 2)))
			c.draw_string(T.ui.font, Vector2(x0, y0 + s * cell + 20), "%d along" % s, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, INK)
			c.draw_string(T.ui.font, Vector2(x0 + s * cell + 8, y0 + s * cell / 2.0), "%d down" % s, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, INK))
		body.add_child(pic)
		var nxt: Button = T.ui.button("Next", true)
		p.foot.add_child(nxt)
		var show := func():
			var s: Array = steps[st.i]
			pv.side = int(s[0])
			top.text = str(s[1])
			nxt.text = "Next" if st.i < steps.size() - 1 else "Got it"
			pic.queue_redraw()
		nxt.pressed.connect(func():
			if st.i < steps.size() - 1:
				st.i += 1
				show.call()
			else:
				done.call(true))
		show.call()
		nxt.call_deferred("grab_focus"), func(_how):
			for b in T.ui.modal_layer.find_children("*", "Button", true, false):
				if (b as Button).text in ["Next", "Got it"]:
					(b as Button).pressed.emit()
					return, o.get("kicker", ""), true)
	return true


## A right triangle: the vertical leg a (up), the base b (across), right angle bottom left. labels: [a, b, c] beside the sides.
## squares: a square drawn on each side, with fills [on a, on b, on c] written inside.
static func _draw_tri(c: Control, font: Font, a: float, b: float, labels: Array, squares := false, fills := []) -> void:
	var w := c.size.x
	var h := c.size.y
	c.draw_rect(Rect2(0, 0, w, h), Color("#f3ead8"))
	# extents in units: with squares, x from −a to b + a and y from −(a + b) to b (y down, the right angle at 0, 0)
	var minx := -a if squares else -0.25 * b
	var maxx := b + a if squares else b * 1.25
	var miny := -(a + b) if squares else -a * 1.1
	var maxy := b if squares else a * 0.15
	var k := minf((w - 40.0) / (maxx - minx), (h - 30.0) / (maxy - miny))
	var off := Vector2(w / 2.0 - (minx + maxx) / 2.0 * k, h / 2.0 - (miny + maxy) / 2.0 * k)
	var R: Vector2 = off
	var Tp: Vector2 = off + Vector2(0.0, -a) * k
	var B: Vector2 = off + Vector2(b, 0.0) * k
	if squares:
		var sqs := [[R, Tp, off + Vector2(-a, -a) * k, off + Vector2(-a, 0.0) * k], [R, B, off + Vector2(b, b) * k, off + Vector2(0.0, b) * k],
			[Tp, B, off + Vector2(b + a, -b) * k, off + Vector2(a, -a - b) * k]]
		var cols := [Color("#c7d8e6"), Color("#d9e6c7"), Color("#f1d5b0")]
		for i in 3:
			var poly := PackedVector2Array(sqs[i])
			c.draw_colored_polygon(poly, cols[i])
			poly.append(sqs[i][0])
			c.draw_polyline(poly, Color("#6b5a40"), 1.5, true)
			var ctr: Vector2 = (sqs[i][0] + sqs[i][2]) / 2.0
			if i < fills.size():
				c.draw_string(font, ctr + Vector2(-50, 2), str(fills[i]), HORIZONTAL_ALIGNMENT_CENTER, 100, 17, INK)
				c.draw_string(font, ctr + Vector2(-50, 22), "side " + str(labels[i]), HORIZONTAL_ALIGNMENT_CENTER, 100, 14, COPPER.darkened(0.3) if i == 2 else Color("#6b665d"))
	c.draw_colored_polygon(PackedVector2Array([R, Tp, B]), Color("#efe2c6"))
	c.draw_polyline(PackedVector2Array([R, Tp, B, R]), INK, 3.0, true)
	var m := 12.0
	c.draw_polyline(PackedVector2Array([R + Vector2(m, 0), R + Vector2(m, -m), R + Vector2(0, -m)]), INK, 1.5)
	if not squares:   # (with squares, each side's length is written in its square)
		c.draw_string(font, (R + Tp) / 2.0 + Vector2(-86, 5), str(labels[0]), HORIZONTAL_ALIGNMENT_RIGHT, 80, 17, INK)
		c.draw_string(font, (R + B) / 2.0 + Vector2(-40, 22), str(labels[1]), HORIZONTAL_ALIGNMENT_CENTER, 80, 17, INK)
		c.draw_string(font, (Tp + B) / 2.0 + Vector2(8, -6), str(labels[2]), HORIZONTAL_ALIGNMENT_LEFT, 90, 18, COPPER.darkened(0.3))


## The rune's two cables side by side: the post (a), the deck run (b), the taut cable and the plate's, sagging into the gorge.
static func _draw_cables(c: Control, font: Font, a: float, b: float, show_sag: bool) -> void:
	var w := c.size.x
	var h := c.size.y
	c.draw_rect(Rect2(0, 0, w, h), Color("#e9eef1"))
	var k := minf((w - 140.0) / b, (h - 60.0) / (a * 1.9))
	var base := Vector2(70.0, 20.0 + a * k)
	var top := base + Vector2(0, -a * k)
	var end := base + Vector2(b * k, 0)
	c.draw_rect(Rect2(base.x - 4, top.y, 8, a * k), Color("#6b5a40"))
	c.draw_line(base + Vector2(-40, 0), end + Vector2(20, 0), Color("#8a7a5a"), 6.0)
	c.draw_line(top, end, Color("#5d7891"), 3.0, true)
	c.draw_string(font, (top + end) / 2.0 + Vector2(10, -10), "%s m" % _num_text(sqrt(a * a + b * b)), HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color("#5d7891"))
	if show_sag:
		var pts2 := PackedVector2Array()
		for i in 25:
			var t := i / 24.0
			pts2.append(top.lerp(end, t) + Vector2(0, sin(t * PI) * (a * 0.8) * k))
		c.draw_polyline(pts2, STONE, 3.0, true)
		c.draw_string(font, top.lerp(end, 0.5) + Vector2(-20, a * 0.8 * k + 4), "%s m" % _num_text(a + b), HORIZONTAL_ALIGNMENT_LEFT, -1, 16, STONE.darkened(0.3))
	c.draw_string(font, Vector2(base.x - 64, (top.y + base.y) / 2.0), "%s m" % _num_text(a), HORIZONTAL_ALIGNMENT_LEFT, -1, 15, INK)
	c.draw_string(font, Vector2((base.x + end.x) / 2.0 - 20, base.y - 10), "%s m" % _num_text(b), HORIZONTAL_ALIGNMENT_LEFT, -1, 15, INK)


## A right triangle with its sides labelled ("12 m", "5 m", "?"), for a box's show: Callable(body).
static func tri_sketch(T, a: float, b: float, labels: Array) -> Callable:
	return func(body: VBoxContainer):
		body.add_child(sketch(170, func(c): _draw_tri(c, T.ui.font, a, b, labels, false)))


## A square landing with its area written in it (a Bridgecraft Deck), for a box's show.
static func deck_sketch(T, area_text: String) -> Callable:
	return func(body: VBoxContainer):
		body.add_child(sketch(150, func(c):
			var w: float = c.size.x
			c.draw_rect(Rect2(0, 0, w, 150), Color("#f3ead8"))
			var s := 110.0
			var r := Rect2(w / 2.0 - s / 2.0, 20, s, s)
			c.draw_rect(r, Color("#f1d5b0"))
			c.draw_rect(r, Color("#6b5a40"), false, 2.0)
			c.draw_string(T.ui.font, r.position + Vector2(0, s / 2.0 + 6), area_text + " m²", HORIZONTAL_ALIGNMENT_CENTER, s, 17, INK)
			c.draw_string(T.ui.font, r.position + Vector2(0, s + 16), "?", HORIZONTAL_ALIGNMENT_CENTER, s, 16, COPPER.darkened(0.3))))


# ════ Chapter 4 panels ════
#   equation_box(T, o)   a rule typed into two slots, y = [ ]x + [ ] (slope, then start); named errors are (slope, start) pairs
#   graph_panel(T, o)    plot a table's points (they snap), the line draws, pick two points; in Real type the rise, the
#                        run and the slope (in Gentle the step labels them and only the slope is typed)
#   rule_of_four(T, o)   the lesson: the four corners of h = 4t + 10 filled in turn
const RIVER := Color("#5d7891")
const WATER_BG := Color("#e9f3f5")


const Ch4 = preload("res://games/realm/ch4.gd")


## The equation box's two slots, feedback and hint, added to body and foot. o: { letters: [y, x], answer: [m, b], traps,
## tries?, lose?, hint?, hint_btn?, why?, reveal?, record?, key, label, on_end? }. on_end(tier) when the check is over.
static func _eq_entry(T: Object, o: Dictionary, body: VBoxContainer, foot: Control, on_end: Callable) -> Dictionary:
	var ui = T.ui
	var max_tries := int(o.get("tries", 3 if T.mode() == "gentle" else 2))
	var st := {"tries": 0, "tier": "", "typed": []}
	var row: HBoxContainer = ui.hbox(8)
	row.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	var ylab: Label = _sized(ui.label(str(o.letters[0]) + " =", "Strong", false), 30)
	ylab.size_flags_vertical = Control.SIZE_SHRINK_END
	row.add_child(ylab)
	var mf := LineEdit.new()
	mf.custom_minimum_size = Vector2(92, 50)
	mf.placeholder_text = "?"
	mf.alignment = HORIZONTAL_ALIGNMENT_CENTER
	_sized(mf, 24)
	mf.size_flags_vertical = Control.SIZE_SHRINK_END
	row.add_child(mf)
	var xlab: Label = _sized(ui.label(str(o.letters[1]) + " +", "Strong", false), 30)
	xlab.size_flags_vertical = Control.SIZE_SHRINK_END
	row.add_child(xlab)
	var bf := LineEdit.new()
	bf.custom_minimum_size = Vector2(92, 50)
	bf.placeholder_text = "?"
	bf.alignment = HORIZONTAL_ALIGNMENT_CENTER
	_sized(bf, 24)
	bf.size_flags_vertical = Control.SIZE_SHRINK_END
	row.add_child(bf)
	var check: Button = ui.button("Check", true)
	check.size_flags_vertical = Control.SIZE_SHRINK_END
	row.add_child(check)
	body.add_child(row)
	body.add_child(ui.label(Ch4.EQ_HELP, "Muted"))
	var fb: Label = ui.label("", "Strong")
	body.add_child(fb)
	var hint_l: Label = ui.label("", "Muted")
	hint_l.visible = false
	body.add_child(hint_l)
	var hint_b: Button = ui.button(o.get("hint_btn", "Ask Taddeus"))
	hint_b.visible = false
	hint_b.pressed.connect(func():
		hint_l.text = T.fill(str(o.get("hint", "")))
		hint_l.visible = true
		hint_b.visible = false)
	foot.add_child(hint_b)
	var good := func(t: String):
		fb.text = T.fill(t)
		fb.add_theme_color_override("font_color", UIScript.GOOD)
	var bad := func(t: String):
		fb.text = T.fill(t)
		fb.add_theme_color_override("font_color", UIScript.BAD)
	var do_check := func():
		if st.tier != "":
			return
		var r: Dictionary = Ch4.eq_check(mf.text, bf.text, o.answer, o.get("traps", []))
		if r.state == "empty":
			bad.call(Ch4.EQ_HELP)
			return
		st.typed.append([mf.text, bf.text])
		if r.state == "right":
			st.tier = ["first", "second", "third"][mini(st.tries, 2)]
			good.call("Right: " + Ch4.pair_text(o.answer, o.letters) + ".")
		else:
			st.tries += 1
			var extra: String = str(r.line)
			if st.tries >= max_tries:
				hint_b.visible = false
				if o.get("lose", false):
					st.tier = "lost"
					bad.call(("Not quite. " + extra).strip_edges())
				else:
					st.tier = "later"
					var tail := ("\n" + str(o.reveal)) if o.has("reveal") else ("\nThe answer is " + Ch4.pair_text(o.answer, o.letters) + "." + ("\n" + str(o.why) if o.has("why") else ""))
					bad.call(("Not quite. " + extra).strip_edges() + tail)
			else:
				bad.call(("Not yet. " + extra).strip_edges() + ("" if T.mode() == "gentle" else " Try again."))
				hint_b.visible = T.mode() == "gentle" and o.has("hint") and not hint_l.visible
		if st.tier != "":
			if o.get("record", true) and o.has("key"):
				T.record(o.key, Ch4.label(o.key), "later" if st.tier == "lost" else st.tier, {"typed": st.typed, "answer": Ch4.pair_text(o.answer, o.letters)})
			check.disabled = true
			mf.editable = false
			bf.editable = false
			on_end.call(st.tier)
	check.pressed.connect(do_check)
	mf.text_submitted.connect(func(_t): do_check.call())
	bf.text_submitted.connect(func(_t): do_check.call())
	return {"fields": [mf, bf], "check": do_check, "st": st}


## A rule check in the equation box. o as _eq_entry, plus title, kicker, prompt, show?: Callable(body), bot_wrong?: [m, b].
## → "first" | "second" | "third" | "later" (| "lost").
static func equation_box(T, o: Dictionary) -> String:
	var refs := {}
	var tier = await T.box("eq", o.get("title", "Write the rule"), func(p, done):
		var body: VBoxContainer = p.body
		if o.has("show"):
			o.show.call(body)
		body.add_child(T.ui.rich(T.fill(str(o.prompt))))
		var cont: Button = T.ui.button("Continue", true)
		cont.visible = false
		var e := _eq_entry(T, o, body, p.foot, func(_t):
			cont.visible = true
			cont.call_deferred("grab_focus"))
		p.foot.add_child(cont)
		cont.pressed.connect(func(): done.call(e.st.tier))
		e.fields[0].call_deferred("grab_focus")
		refs.e = e
		refs.cont = cont, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			var right: bool = how == "right" or (how == "second" and refs.e.st.tries >= 1)
			if right:
				refs.e.fields[0].text = Frac.dec_text(o.answer[0]).replace("−", "-")
				refs.e.fields[1].text = Frac.dec_text(o.answer[1]).replace("−", "-")
			else:
				var traps: Array = o.get("traps", [])
				if o.has("bot_wrong"):
					refs.e.fields[0].text = str(o.bot_wrong[0])
					refs.e.fields[1].text = str(o.bot_wrong[1])
				elif traps.size():
					refs.e.fields[0].text = str(traps[0][0][0])
					refs.e.fields[1].text = str(traps[0][0][1])
				else:
					refs.e.fields[0].text = Frac.dec_text(o.answer[0]).replace("−", "-")
					refs.e.fields[1].text = Frac.dec_text(Frac.add(o.answer[1], [1, 1])).replace("−", "-")
			refs.e.check.call(), o.get("kicker", ""), true)
	return str(tier)


## Axes, gridlines and labels for a graph grid: one drawing for the Rule of Four's lesson graph and the Chapter 4 panel.
## xstep and ystep are Frac steps between gridlines; mark_y are y values (Frac) that always get a label (the table's readings).
static func _draw_graph_axes(c: Control, font: Font, g: Dictionary, xlabel: String, ylabel: String, xmax: float, ymax: float, ystep: Array, xstep: Array = [1, 1], mark_y: Array = []) -> void:
	c.draw_rect(Rect2(0, 0, g.w, g.h), WATER_BG)
	var nx: int = int(floor(xmax / Frac.to_float(xstep) + 1e-6))
	var ny: int = int(floor(ymax / Frac.to_float(ystep) + 1e-6))
	var grid_col := Color("#b9cbd3")
	for i in range(1, nx + 1):
		var gx: float = g.x0 + i * Frac.to_float(xstep) / xmax * (g.x1 - g.x0)
		c.draw_line(Vector2(gx, g.y0), Vector2(gx, g.y1), grid_col, 1.0)
	for j in range(1, ny + 1):
		var gy: float = g.y0 - j * Frac.to_float(ystep) / ymax * (g.y0 - g.y1)
		c.draw_line(Vector2(g.x0, gy), Vector2(g.x1, gy), grid_col, 1.0)
	c.draw_line(Vector2(g.x0, g.y0), Vector2(g.x1, g.y0), INK, 2.0)
	c.draw_line(Vector2(g.x0, g.y0), Vector2(g.x0, g.y1), INK, 2.0)
	var xpx: float = Frac.to_float(xstep) / xmax * (g.x1 - g.x0)
	var xevery: int = maxi(1, int(ceil(26.0 / maxf(xpx, 1.0))))
	for i in nx + 1:
		var tx: float = g.x0 + i * Frac.to_float(xstep) / xmax * (g.x1 - g.x0)
		c.draw_line(Vector2(tx, g.y0 - 3), Vector2(tx, g.y0 + 3), INK, 1.0)
		if i % xevery == 0:
			c.draw_string(font, Vector2(tx - 14, g.y0 + 16), Frac.dec_text(Frac.mul([i, 1], xstep)), HORIZONTAL_ALIGNMENT_CENTER, 28, 12, INK)
	var ypx: float = Frac.to_float(ystep) / ymax * (g.y0 - g.y1)
	var yevery: int = maxi(1, int(ceil(13.0 / maxf(ypx, 1.0))))
	var marked := {}   # grid rows the table's readings sit on: always labelled
	for m in mark_y:
		var q: Array = Frac.div(m, ystep)
		if q[1] == 1:
			marked[q[0]] = true
	for j in ny + 1:
		var val: Array = Frac.mul([j, 1], ystep)
		var ty: float = g.y0 - j * ypx
		c.draw_line(Vector2(g.x0 - 3, ty), Vector2(g.x0 + 4, ty), Color("#8b9db0"), 1.0)
		# even labels only: a label on each reading's row would show the student where to click (review 2026-11-17)
		var show: bool = j % yevery == 0
		if show:
			c.draw_string(font, Vector2(g.x0 - 42, ty + 4), Frac.dec_text(val), HORIZONTAL_ALIGNMENT_RIGHT, 38, 11, INK)
	c.draw_string(font, Vector2(g.x0, minf(g.y0 + 32, g.h - 4)), xlabel, HORIZONTAL_ALIGNMENT_LEFT, -1, 11, INK.darkened(0.4))
	c.draw_string(font, Vector2(g.x0 + 60, g.y1 - 6), ylabel, HORIZONTAL_ALIGNMENT_LEFT, -1, 11, INK.darkened(0.4))


## The grid intersection nearest a click (indices of the xstep / ystep lines), clamped to the grid.
static func graph_snap(pos: Vector2, g: Dictionary, xmax: float, ymax: float, xstep: Array, ystep: Array) -> Vector2i:
	var nx: int = int(floor(xmax / Frac.to_float(xstep) + 1e-6))
	var ny: int = int(floor(ymax / Frac.to_float(ystep) + 1e-6))
	var xpx: float = Frac.to_float(xstep) / xmax * (g.x1 - g.x0)
	var ypx: float = Frac.to_float(ystep) / ymax * (g.y0 - g.y1)
	return Vector2i(clampi(int(round((pos.x - g.x0) / xpx)), 0, nx), clampi(int(round((g.y0 - pos.y) / ypx)), 0, ny))


## The index of the table point sitting exactly on grid intersection (ix, iy), or -1. Exact fractions.
static func graph_hit(points: Array, ix: int, iy: int, xstep: Array, ystep: Array) -> int:
	var fx: Array = Frac.mul([ix, 1], xstep)
	var fy: Array = Frac.mul([iy, 1], ystep)
	for i in points.size():
		if Frac.eq(Frac.parse(str(points[i][0]).replace("−", "-")), fx) and Frac.eq(Frac.parse(str(points[i][1]).replace("−", "-")), fy):
			return i
	return -1


## The pixel position of a grid intersection (for the test player and the drawing).
static func graph_px(ix: int, iy: int, g: Dictionary, xmax: float, ymax: float, xstep: Array, ystep: Array) -> Vector2:
	return Vector2(g.x0 + ix * Frac.to_float(xstep) / xmax * (g.x1 - g.x0), g.y0 - iy * Frac.to_float(ystep) / ymax * (g.y0 - g.y1))


## The lesson's graph: the shared axes, the basin's points, then the line through them (x up to xmax, y up to ymax).
static func _graph_axes(c: Control, font: Font, pts: Array, xlabel: String, ylabel: String, xmax: float, ymax: float) -> void:
	var w := c.size.x
	var h := c.size.y
	var g := {"x0": 44.0, "x1": w - 14.0, "y0": h - 34.0, "y1": 16.0, "w": w, "h": h}
	_draw_graph_axes(c, font, g, xlabel, ylabel, xmax, ymax, [5, 1])
	var X := func(v: float) -> float: return g.x0 + v / xmax * (g.x1 - g.x0)
	var Y := func(v: float) -> float: return g.y0 - v / ymax * (g.y0 - g.y1)
	var last: Vector2 = Vector2.ZERO
	for i in pts.size():
		var p := Vector2(X.call(float(pts[i][0])), Y.call(float(pts[i][1])))
		if i > 0:
			c.draw_line(last, p, COPPER, 2.0, true)
		c.draw_circle(p, 4.0, COPPER)
		last = p


## The lesson's Rule-of-Four panel: four corners (words, table, equation, graph) filled in turn by the "Next" button.
static func rule_of_four(T, o: Dictionary) -> void:
	var start: int = int(Ch4.F(str(Ch4.RULE_OF_FOUR.start))[0])
	var step: int = int(Ch4.F(str(Ch4.RULE_OF_FOUR.step))[0])
	var pts := []
	for t in 5:
		pts.append([t, start + step * t])
	var ui = T.ui
	var st := {"i": 0}
	await T.box("rule4", "The Rule of Four", func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich("Taddeus fills the four corners in turn: [b]words[/b], [b]table[/b], [b]equation[/b], [b]graph[/b]. Four ways of saying one thing."))
		var grid := GridContainer.new()
		grid.columns = 2
		grid.add_theme_constant_override("h_separation", 14)
		grid.add_theme_constant_override("v_separation", 8)
		body.add_child(grid)
		var corners := []
		for i in 4:
			var v: VBoxContainer = ui.vbox(4)
			v.custom_minimum_size = Vector2(330, 132)
			v.add_child(ui.label(["Words", "Table", "Equation", "Graph"][i], "Muted", false))
			grid.add_child(v)
			corners.append(v)
		corners[0].add_child(ui.label("It starts at %d cm and rises %d cm every turn." % [start, step], "Strong"))
		for t in pts:
			corners[1].add_child(ui.label("%d turns → %d cm" % [t[0], t[1]], "Strong"))
		corners[2].add_child(_sized(ui.label("h = %dt + %d" % [step, start], "Strong", false), 28))
		corners[3].add_child(sketch(112, func(c): _graph_axes(c, ui.font, pts, "turns", "cm", 5.0, 30.0)))
		var nxt: Button = ui.button("Next", true)
		p.foot.add_child(nxt)
		var show := func():
			for i in 4:
				var c: Control = corners[i]
				c.modulate.a = 1.0 if i <= st.i else 0.32
			nxt.text = "Next" if st.i < 3 else "Got it"
		nxt.pressed.connect(func():
			if st.i < 3:
				st.i += 1
				show.call()
			else:
				done.call(true))
		show.call()
		nxt.call_deferred("grab_focus"), func(_how):
			for b in T.ui.modal_layer.find_children("*", "Button", true, false):
				if (b as Button).text in ["Next", "Got it"]:
					(b as Button).pressed.emit()
					return, "The lesson · LR1", true)


## A grid the student clicks: fn draws it; on_click takes the mouse position. draw is the chart's own _draw.
class PlotGrid extends Control:
	var fn: Callable
	var on_click: Callable
	func _draw() -> void:
		if fn.is_valid():
			fn.call(self)
	func _gui_input(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and on_click.is_valid():
			on_click.call(ev.position)


## The graph panel: plot a table's points (they snap), the line draws, pick two points, the rise-over-run step draws; in
## Gentle the step's rise and run are labelled, in Real the student types the rise and the run too. Then type the slope.
## The slope is the recorded value (named errors under o.traps). o: { key, label, title, kicker, prompt, xlabel, ylabel,
## xmax, ymax, xstep?, ystep? (gridline spacing, default 1; the readings lie on gridlines), points: [[x,y],…], answer (slope), traps, tries?, hint?, hint_btn?, why?, unit?, show? }. → the slope's tier.
static func graph_panel(T: Object, o: Dictionary) -> String:
	var Ch4r = Ch4
	var ui = T.ui
	var points: Array = o.points
	var xmax: float = float(o.xmax)
	var ymax: float = float(o.ymax)
	var xlabel: String = str(o.get("xlabel", ""))
	var ylabel: String = str(o.get("ylabel", ""))
	var xstep: Array = Frac.parse(str(o.get("xstep", 1)))   # gridline spacing; the readings lie on the intersections
	var ystep: Array = Frac.parse(str(o.get("ystep", 1)))
	var mark_y := []
	for pt in points:
		mark_y.append(Frac.parse(str(pt[1]).replace("−", "-")))
	var step_typed: bool = T.mode() == "real"
	var max_tries := int(o.get("tries", 3 if T.mode() == "gentle" else 2))
	var st := {"plotted": [], "picked": [], "tries": 0, "tier": "", "typed": [], "miss": null}
	var refs := {}
	var tier = await T.box("graph", o.get("title", "Plot the points"), func(p, done):
		var body: VBoxContainer = p.body
		if o.has("show"):
			o.show.call(body)
		body.add_child(ui.rich(T.fill(str(o.prompt))))
		body.add_child(ui.label("Plot the points from the table. They snap to the grid.", "Muted"))
		var grid := PlotGrid.new()
		grid.custom_minimum_size = Vector2(0, 240)
		grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		body.add_child(grid)
		var geo := func(c: Control) -> Dictionary:
			var w := c.size.x
			var h := c.size.y
			return {"x0": 44.0, "x1": w - 14.0, "y0": h - 38.0, "y1": 16.0, "w": w, "h": h}
		var X := func(c: Control, v: float) -> float:
			var g: Dictionary = geo.call(c)
			return g.x0 + v / xmax * (g.x1 - g.x0)
		var Y := func(c: Control, v: float) -> float:
			var g: Dictionary = geo.call(c)
			return g.y0 - v / ymax * (g.y0 - g.y1)
		var step_of := func() -> Array:                        # the rise and the run between the two picked points
			var a: Array = points[st.picked[0]]
			var b: Array = points[st.picked[1]]
			var r1: Array = Frac.sub(Ch4r.F(str(b[1]).replace("−", "-")), Ch4r.F(str(a[1]).replace("−", "-")))
			var r2: Array = Frac.sub(Ch4r.F(str(b[0])), Ch4r.F(str(a[0])))
			return [r1, r2]
		var render := func(c: Control):
			var g: Dictionary = geo.call(c)
			_draw_graph_axes(c, T.ui.font, g, xlabel, ylabel, xmax, ymax, ystep, xstep, mark_y)
			if st.miss != null:
				var mp: Vector2 = graph_px(st.miss.x, st.miss.y, g, xmax, ymax, xstep, ystep)
				c.draw_arc(mp, 6.0, 0.0, TAU, 20, UIScript.BAD, 2.0, true)
			var plotted_pts := []
			for i in st.plotted:
				var pt: Array = points[i]
				plotted_pts.append(Vector2(X.call(c, float(pt[0])), Y.call(c, float(pt[1]))))
			for pp in plotted_pts:
				c.draw_circle(pp, 5.0, GOLD)
				c.draw_circle(pp, 5.0, INK, false, 1.5, true)
			if plotted_pts.size() >= 2:
				var last: Vector2 = plotted_pts[0]
				for k in range(1, plotted_pts.size()):
					c.draw_line(last, plotted_pts[k], COPPER, 2.0, true)
					last = plotted_pts[k]
			if st.picked.size() == 2:
				var a: Vector2 = Vector2(X.call(c, float(points[st.picked[0]][0])), Y.call(c, float(points[st.picked[0]][1])))
				var b: Vector2 = Vector2(X.call(c, float(points[st.picked[1]][0])), Y.call(c, float(points[st.picked[1]][1])))
				c.draw_circle(a, 6.0, Color("#2c2925"))
				c.draw_circle(b, 6.0, Color("#2c2925"))
				var rr: Array = step_of.call()
				var corner := Vector2(b.x, a.y)
				c.draw_line(a, corner, GROW, 2.5, true)
				c.draw_line(corner, b, GROW, 2.5, true)
				if not step_typed:
					# the a → corner leg is horizontal (the run); corner → b is vertical (the rise)
					var run_y := a.y + (16.0 if b.y <= a.y else -8.0)   # under the run when the line climbs, over it when it falls
					c.draw_string(T.ui.font, Vector2((a.x + corner.x) / 2.0 - 30, run_y), "run " + Frac.dec_text(rr[1]).replace("−", "-"), HORIZONTAL_ALIGNMENT_CENTER, 60, 12, GROW)
					c.draw_string(T.ui.font, Vector2(corner.x + 6, (corner.y + b.y) / 2.0 + 4), "rise " + Frac.dec_text(rr[0]).replace("−", "-"), HORIZONTAL_ALIGNMENT_LEFT, 70, 12, GROW)
		grid.fn = render
		var fb: Label = ui.label("", "Strong")
		body.add_child(fb)
		var hint_l: Label = ui.label("", "Muted")
		hint_l.visible = false
		body.add_child(hint_l)
		var hint_b: Button = ui.button(o.get("hint_btn", "Ask Taddeus"))
		hint_b.visible = false
		hint_b.pressed.connect(func():
			hint_l.text = T.fill(str(o.get("hint", "")))
			hint_l.visible = true
			hint_b.visible = false)
		var slope_row: HBoxContainer = ui.hbox(8)
		var step_row: HBoxContainer = ui.hbox(8)
		var rise_f := LineEdit.new()
		rise_f.custom_minimum_size = Vector2(90, 44)
		rise_f.placeholder_text = "rise"
		var run_f := LineEdit.new()
		run_f.custom_minimum_size = Vector2(90, 44)
		run_f.placeholder_text = "run"
		step_row.add_child(ui.label("rise", "Strong", false))
		step_row.add_child(rise_f)
		step_row.add_child(ui.label("run", "Strong", false))
		step_row.add_child(run_f)
		step_row.visible = false
		body.add_child(step_row)
		var slope_f := LineEdit.new()
		slope_f.custom_minimum_size = Vector2(120, 44)
		slope_f.placeholder_text = "slope"
		slope_row.add_child(slope_f)
		if o.has("unit"):
			slope_row.add_child(ui.label(str(o.unit), "Strong", false))
		var check: Button = ui.button("Check", true)
		slope_row.add_child(check)
		slope_row.visible = false
		body.add_child(slope_row)
		var cont: Button = ui.button("Continue", true)
		cont.visible = false
		for b in [hint_b, cont]:
			p.foot.add_child(b)
		var bad := func(t: String):
			fb.text = T.fill(t)
			fb.add_theme_color_override("font_color", UIScript.BAD)
		var good := func(t: String):
			fb.text = T.fill(t)
			fb.add_theme_color_override("font_color", UIScript.GOOD)
		var nearest := func(pos: Vector2) -> int:
			var best := -1
			var bd := 1e9
			for i in points.size():
				var pp := Vector2(X.call(grid, float(points[i][0])), Y.call(grid, float(points[i][1])))
				var d := pp.distance_to(pos)
				if d < bd:
					bd = d
					best = i
			return best
		grid.on_click = func(pos: Vector2):
			if st.picked.size() == 2 or st.tier != "":
				return
			var i: int = int(nearest.call(pos))
			if i < 0:
				return
			if st.plotted.size() < points.size():
				var g: Dictionary = geo.call(grid)
				var cellp: Vector2i = graph_snap(pos, g, xmax, ymax, xstep, ystep)   # the nearest grid intersection, not the nearest reading
				var hit: int = graph_hit(points, cellp.x, cellp.y, xstep, ystep)
				if hit < 0:
					st.miss = cellp
					grid.queue_redraw()
					grid.get_tree().create_timer(0.9).timeout.connect(func():
						if is_instance_valid(grid):
							st.miss = null
							grid.queue_redraw())
					fb.text = "That point isn't in the table."
					fb.add_theme_color_override("font_color", UIScript.BAD)
					return
				i = hit
				if st.plotted.has(i):
					fb.text = "That point's already on the grid."
					fb.add_theme_color_override("font_color", UIScript.BAD)
					return
				st.plotted.append(i)
				fb.text = "Plotted (%s, %s)." % [Frac.dec_text(Ch4r.F(str(points[i][0]))).replace("−", "-"), Frac.dec_text(Ch4r.F(str(points[i][1]))).replace("−", "-")]
				fb.add_theme_color_override("font_color", Color("#5f8f3a"))
				if st.plotted.size() == points.size():
					fb.text = "The line draws through them. Now pick two points on the line."
					fb.add_theme_color_override("font_color", Color("#2c2925"))
			else:
				if st.picked.has(i):
					return
				st.picked.append(i)
				if st.picked.size() == 2:
					step_row.visible = step_typed
					slope_row.visible = true
					(rise_f if step_typed else slope_f).call_deferred("grab_focus")
			grid.queue_redraw()
		var do_check := func():
			if st.tier != "":
				return
			if step_typed and st.picked.size() == 2 and (Frac.parse(rise_f.text) == null or Frac.parse(run_f.text) == null):
				bad.call("Type the rise and the run for the step.")
				return
			var c := Frac.check(slope_f.text, o.answer)
			if c.empty:
				bad.call("Type a number, like 3 or 0.15.")
				return
			var step_ok := true
			if step_typed and st.picked.size() == 2:
				var rr: Array = step_of.call()
				var vr = Frac.parse(rise_f.text)
				var vn = Frac.parse(run_f.text)
				step_ok = (Frac.eq(vr, rr[0]) and Frac.eq(vn, rr[1])) or (Frac.eq(vr, Frac.neg(rr[0])) and Frac.eq(vn, Frac.neg(rr[1])))
			st.typed.append(slope_f.text)
			if c.close:
				bad.call("Close, but that decimal is rounded. Give it as a fraction.")
				return
			if c.ok and step_ok:
				st.tier = ["first", "second", "third"][mini(st.tries, 2)]
				good.call("Right: the slope is %s." % Frac.dec_text(o.answer))
			else:
				st.tries += 1
				var extra := ""
				if c.ok and not step_ok:
					extra = "The slope's right; check the step's rise and run."
				else:
					for tr in o.get("traps", []):
						if Frac.eq(c.value, Frac.parse(str(tr[0]))):
							extra = str(tr[1])
					if extra == "" and o.has("judge"):
						extra = str(o.judge.call(c.value))
				if st.tries >= max_tries:
					st.tier = "later"
					bad.call(("Not quite. " + extra).strip_edges() + "\nThe slope is " + Frac.dec_text(o.answer) + "." + ("\n" + str(o.why) if o.has("why") else ""))
				else:
					bad.call(("Not yet. " + extra).strip_edges() + ("" if T.mode() == "gentle" else " Try again."))
					hint_b.visible = T.mode() == "gentle" and o.has("hint") and not hint_l.visible
			if st.tier != "":
				if o.get("record", true) and o.has("key"):
					T.record(o.key, Ch4r.label(o.key), "later" if st.tier == "lost" else st.tier, {"typed": st.typed, "answer": Frac.dec_text(o.answer)})
				check.disabled = true
				slope_f.editable = false
				cont.visible = true
				cont.call_deferred("grab_focus")
		check.pressed.connect(do_check)
		slope_f.text_submitted.connect(func(_t): do_check.call())
		cont.pressed.connect(func(): done.call(st.tier))
		refs.st = st
		refs.grid = grid
		refs.geo = geo
		refs.on_click = grid.on_click
		refs.check = do_check
		refs.slope_f = slope_f
		refs.step_row = step_row
		refs.rise_f = rise_f
		refs.run_f = run_f
		refs.cont = cont, func(how):
			if refs.cont.visible:
				refs.cont.pressed.emit()
				return
			var gg: Dictionary = refs.geo.call(refs.grid)
			for i in points.size():   # the test player clicks each reading's exact grid intersection
				if not refs.st.plotted.has(i):
					var qx: Array = Frac.div(Frac.parse(str(points[i][0]).replace("−", "-")), xstep)
					var qy: Array = Frac.div(Frac.parse(str(points[i][1]).replace("−", "-")), ystep)
					refs.on_click.call(graph_px(int(qx[0]), int(qy[0]), gg, xmax, ymax, xstep, ystep))
				if not refs.st.plotted.has(i):   # a reading off the grid: still plot it so self-play goes on
					refs.st.plotted.append(i)
			refs.st.picked = [0, points.size() - 1]
			refs.grid.queue_redraw()
			var right: bool = how == "right" or (how == "second" and refs.st.tries >= 1)
			if right:
				refs.slope_f.text = Frac.dec_text(o.answer).replace("−", "-")
			else:
				var traps: Array = o.get("traps", [])
				refs.slope_f.text = str(traps[0][0]).replace("−", "-") if traps.size() else Frac.dec_text(Frac.add(o.answer, [1, 1])).replace("−", "-")
			if step_typed and refs.st.picked.size() == 2:
				var pa: Array = points[refs.st.picked[0]]
				var pb: Array = points[refs.st.picked[1]]
				var sr: Array = Frac.sub(Ch4r.F(str(pb[1]).replace("−", "-")), Ch4r.F(str(pa[1]).replace("−", "-")))
				var sn: Array = Frac.sub(Ch4r.F(str(pb[0])), Ch4r.F(str(pa[0])))
				refs.rise_f.text = Frac.dec_text(sr).replace("−", "-")
				refs.run_f.text = Frac.dec_text(sn).replace("−", "-")
			refs.check.call(), o.get("kicker", ""), true)
	return str(tier)


## Two rules as two lines on one graph, built into a check's `show` (no new panel). The lines cross at `cross`; the crossing is
## marked only once the panel's Continue button shows (the student has answered or been shown the answer).
## o: { xmax, ymax, ystep?, xlabel, ylabel, lines: [{ m, b, col, label }], cross: [x, y], cross_label, table?: [[cells], ...] (a grid under the graph) }
static func two_lines_show(T: Object, o: Dictionary) -> Callable:
	return func(body: VBoxContainer):
		var ui = T.ui
		var xmax: float = float(o.xmax)
		var ymax: float = float(o.ymax)
		var ystep: Array = Frac.parse(str(o.get("ystep", 1)))
		var grid := PlotGrid.new()
		grid.custom_minimum_size = Vector2(0, 134)
		grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		body.add_child(grid)
		if o.has("table"):   # a real grid under the graph: one row per rule, one column per crossing count (T-059)
			var rows: Array = o.table
			var tg := GridContainer.new()
			tg.columns = (rows[0] as Array).size()
			tg.add_theme_constant_override("h_separation", 4)
			tg.add_theme_constant_override("v_separation", 2)
			body.add_child(tg)
			for r in rows.size():
				for k in (rows[r] as Array).size():
					var cell: Label = ui.label(str(rows[r][k]), "Strong" if r == 0 or k == 0 else "", false)
					cell.custom_minimum_size = Vector2(120 if k == 0 else 38, 0)
					cell.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT if k == 0 else HORIZONTAL_ALIGNMENT_RIGHT
					tg.add_child(cell)
		var st := {"done": false}
		var geo := func(c: Control) -> Dictionary:
			return {"x0": 44.0, "x1": c.size.x - 96.0, "y0": c.size.y - 38.0, "y1": 17.0, "w": c.size.x, "h": c.size.y}
		var px := func(g: Dictionary, x: float, y: float) -> Vector2:
			return Vector2(g.x0 + x / xmax * (g.x1 - g.x0), g.y0 - y / ymax * (g.y0 - g.y1))
		grid.fn = func(c: Control):
			var g: Dictionary = geo.call(c)
			_draw_graph_axes(c, ui.font, g, str(o.get("xlabel", "")), str(o.get("ylabel", "")), xmax, ymax, ystep, [1, 1])
			for l in o.lines:
				var m: float = Frac.to_float(Frac.parse(str(l.m)))
				var b: float = Frac.to_float(Frac.parse(str(l.b)))
				var a: Vector2 = px.call(g, 0.0, b)
				var z: Vector2 = px.call(g, xmax, m * xmax + b)
				c.draw_line(a, z, l.col, 3.0, true)
				c.draw_string(ui.font, Vector2(z.x + 8, z.y + 5), str(l.label), HORIZONTAL_ALIGNMENT_LEFT, 88, 14, l.col)
			if st.done:
				var cp: Vector2 = px.call(g, float(o.cross[0]), float(o.cross[1]))
				c.draw_circle(cp, 7.0, Color(1, 1, 1, 0.0))
				c.draw_arc(cp, 8.0, 0.0, TAU, 24, INK, 2.5, true)
				c.draw_string(ui.font, Vector2(cp.x + 12, cp.y + 18), str(o.get("cross_label", "")), HORIZONTAL_ALIGNMENT_LEFT, -1, 13, INK)
		var watch := Timer.new()
		watch.wait_time = 0.15
		watch.autostart = true
		watch.timeout.connect(func():
			if st.done:
				return
			for b in T.ui.modal_layer.find_children("*", "Button", true, false):
				if (b as Button).text == "Continue" and (b as Button).is_visible_in_tree():
					st.done = true
					grid.queue_redraw())
		grid.add_child(watch)


## The rune's two lines against the wall: the true line and the plate's, a wall across the grid and a gold tick at the hour.
## Display only: no typing and no record. o: { title, kicker, prompt, xlabel, ylabel, xmax, ymax, xstep?, ystep?,
## lines: [{ m, b, col, label }], wall?: y, ticks?: [{ x, col }] }. → "" once the student continues.
static func line_compare(T: Object, o: Dictionary) -> String:
	var ui = T.ui
	var xmax: float = float(o.xmax)
	var ymax: float = float(o.ymax)
	var xlabel: String = str(o.get("xlabel", ""))
	var ylabel: String = str(o.get("ylabel", ""))
	var xstep: Array = Frac.parse(str(o.get("xstep", 1)))
	var ystep: Array = Frac.parse(str(o.get("ystep", 1)))
	var refs := {}
	var tier = await T.box("graph", o.get("title", "Compare the lines"), func(p, done):
		var body: VBoxContainer = p.body
		body.add_child(ui.rich(T.fill(str(o.get("prompt", "")))))
		var grid := PlotGrid.new()
		grid.custom_minimum_size = Vector2(0, 240)
		grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		body.add_child(grid)
		var geo := func(c: Control) -> Dictionary:
			var w := c.size.x
			var h := c.size.y
			return {"x0": 44.0, "x1": w - 14.0, "y0": h - 38.0, "y1": 16.0, "w": w, "h": h}
		var X := func(c: Control, v: float) -> float:
			var g: Dictionary = geo.call(c)
			return g.x0 + v / xmax * (g.x1 - g.x0)
		var Y := func(c: Control, v: float) -> float:
			var g: Dictionary = geo.call(c)
			return g.y0 - v / ymax * (g.y0 - g.y1)
		grid.fn = func(c: Control):
			var g: Dictionary = geo.call(c)
			_draw_graph_axes(c, ui.font, g, xlabel, ylabel, xmax, ymax, ystep, xstep)
			for l in o.get("lines", []):
				var m: float = Frac.to_float(Frac.parse(str(l.m)))
				var b: float = Frac.to_float(Frac.parse(str(l.b)))
				var col: Color = l.get("col", GOLD)
				var xe: float = xmax
				if m > 0.0 and m * xmax + b > ymax:
					xe = (ymax - b) / m
				var a := Vector2(X.call(c, 0.0), Y.call(c, b))
				var z := Vector2(X.call(c, xe), Y.call(c, m * xe + b))
				c.draw_line(a, z, col, 3.0, true)
				if xe < xmax:   # a line that leaves through the top: label it above-left of its middle, clear of the line and the wall (T-058)
					var mid := Vector2(X.call(c, xe * 0.55), Y.call(c, m * xe * 0.55 + b))
					c.draw_string(ui.font, Vector2(mid.x - 158, mid.y - 8), str(l.get("label", "")), HORIZONTAL_ALIGNMENT_RIGHT, 150, 12, col)
				else:
					c.draw_string(ui.font, Vector2(z.x - 154, z.y - 6), str(l.get("label", "")), HORIZONTAL_ALIGNMENT_RIGHT, 150, 12, col)
			if o.has("wall"):
				var wv: Array = Frac.parse(str(o.wall))
				var wy: float = Y.call(c, Frac.to_float(wv))
				c.draw_line(Vector2(g.x0, wy), Vector2(g.x1, wy), UIScript.BAD, 2.0, true)
				c.draw_string(ui.font, Vector2(g.x0 + 4, wy - 5), "wall " + Frac.dec_text(wv) + " m", HORIZONTAL_ALIGNMENT_LEFT, -1, 12, UIScript.BAD)
			for t in o.get("ticks", []):
				var tx: float = X.call(c, Frac.to_float(Frac.parse(str(t.x))))
				var tc: Color = t.get("col", GOLD)
				c.draw_line(Vector2(tx, g.y0), Vector2(tx, g.y0 - 10), tc, 3.0)
				c.draw_string(ui.font, Vector2(tx - 14, g.y0 + 16), str(t.x), HORIZONTAL_ALIGNMENT_CENTER, 28, 12, tc)
		var cont: Button = ui.button("Continue", true)
		p.foot.add_child(cont)
		cont.pressed.connect(func(): done.call(""))
		cont.call_deferred("grab_focus")
		refs.cont = cont, func(_how):
			refs.cont.pressed.emit(), o.get("kicker", ""), true)
	return str(tier)
