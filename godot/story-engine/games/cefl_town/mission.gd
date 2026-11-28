# A CEFL Town v2 mission: the shared part of every mission after Payday (v1's T.mission plus the between-lessons engine).
# A mission extends this file and gives: id, title, unit_label, i_can, blurb, CHAPTERS (chapters()), guide, steps(),
# and optionally init_state(ms), idle(pid, S, T) → a line or null, helps() → [{ id, who, after, pay, ask }],
# help(T, id, seed) → tier, gossip() → [{ id, who, after, lines }], mail(T, ch, seed) → tier, plan_page(S) → [title, text],
# bag(S), report_rows(S), hud(S), where(pid, S), people().
#
# State: S.ms = { v, ch, story, finished, win, gate_wait, help_done, news_seen, mail_shown, earned } plus the mission's own keys.
# Steps:  "chapter:N" (title card), "gate:N" (the soft gate before chapter N+1: start now, or help around town until the guide
#         starts it), then the mission's own steps. Each step must be safe to run again from its start.
# Between lessons (only while gated, as in Payday v2): help requests (a gold $ bubble, once each, pay by the pay rule: first try
# full, second half, else thanks only), news (a white … bubble, one per talk), Town Mail (one letter per chapter done, from the
# HUD's Mail button). Pay goes to the shared wallet in the profile (Pat's stall) and never touches the mission's model.
# The My Plan wall at home (profile P.plan) shows one page per finished mission, from every mission on this browser.
# Finishing a mission the first time, win or not, also puts its outfit in the closet (Wardrobe.EARNED).
extends "res://games/cefl_town/game.gd"

const Kit = preload("res://games/cefl_town/kit.gd")
const Money = preload("res://engine/core/money.gd")

var guide := "okafor"
var guide_place := "the Job Centre"
var _free_roam := false
var _mail_btn = null
var _mail_busy := false


var _table_patched := false

## Every mission plans at the kitchen table at home (v1's placeObjects).
func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _table_patched:
		_table_patched = true
		for p in m.home.props:
			if p.k == "desk":
				p.id = "table"
				p.label = "Kitchen table"
	return m


var last_floor := {}

## The mission's game on its own floor (engine/live_shift.gd): the intro card (Start or Skip), the floor, the end card.
## o = { title, stakes (what great / ok / poor means), back: [map, x, y]? } → "great" | "ok" | "poor" | "skip".
## The job model picks its floor from the twist in setup(); call J.prepare(p) first if the intro needs the place.
func play_floor(T, J, p: int, who: String, o: Dictionary) -> String:
	if J.has_method("prepare"):
		J.prepare(p)
	var tw: Dictionary = J.twists()[p - 1]
	var hold := {}
	var go = await T.box("shift_intro", str(o.title), func(bx, done):
		hold.done = done
		var body: VBoxContainer = bx.body
		body.add_child(T.ui.label(str(tw.name), "Kicker"))
		body.add_child(T.ui.label(str(tw.line), "Strong"))
		for l in J.controls:
			body.add_child(T.ui.label("• " + str(l)))
		var n_tasks: int = int(tw.get("tasks", J.tasks))
		if n_tasks > 0:
			body.add_child(T.ui.label("%d tasks, no clock. Your grade is how many you get right first try.%s" % [n_tasks, " Gentle mode shows a gold arrow for what to do next." if T.mode() == "gentle" else ""], "Muted"))
		else:
			body.add_child(T.ui.label("About %s. %s" % ["a minute and a half" if float(tw.get("len", 120.0)) < 100.0 else "two minutes", "In Gentle mode the clock slows while a work card is open, and a gold arrow shows what to do next." if T.mode() == "gentle" else "Real mode: full speed, no arrow."], "Muted"))
		body.add_child(T.ui.label(str(o.stakes), "Muted"))
		bx.foot.add_child(T.ui.button("Skip", false, func(): done.call("skip")))
		var sb: Button = T.ui.button("Start", true, func(): done.call("start"))
		bx.foot.add_child(sb)
		sb.call_deferred("grab_focus"),
		func(_how): hold.done.call("start"), J.place)
	if go != "start":
		return "skip"
	var back: Array = o.get("back", [T.world.map.id, T.world.me.tile.x, T.world.me.tile.y])
	var st: Dictionary = await T.live_shift(J, {"seed": int(T.S.seed) * 10 + p + 100 * int(o.get("n", 0)), "real": T.mode() == "real", "p": p,
		"boss": {"id": who, "look": T.people_def[who].look}, "boss_at": J.boss_at, "hour": J.hour})
	var t: String = J.tier(st)
	last_floor = st   # the finished shift (good, bad, lost and the model's own counts), for a mission that reports more than the tier
	T.go(str(back[0]), int(back[1]), int(back[2]), "up")
	await T.box("shift_end", "%s: %s" % [J.name, {"great": "Great", "ok": "Steady", "poor": "Rough"}[t]], func(bx, done):
		hold.done = done
		var body: VBoxContainer = bx.body
		if J.timed(st):
			body.add_child(T.ui.label("Done right: %d   ·   Mistakes: %d   ·   Missed: %d" % [int(st.good), int(st.bad), int(st.lost)], "Strong"))
		else:
			body.add_child(T.ui.label("Right first time: %d of %d (%d%%)   ·   ★ %d" % [int(st.good), int(st.good) + int(st.bad), roundi(100.0 * J.quality(st)), int(st.get("stars", 0))], "Strong"))
		body.add_child(T.ui.label(J.earn_line(st)))
		var tip: String = J.tip_line(st)
		if tip != "" and t != "great":
			body.add_child(T.ui.label("Next time: " + tip, "Muted"))
		var ok: Button = T.ui.button("Continue", true, func(): done.call(true))
		bx.foot.add_child(ok)
		ok.call_deferred("grab_focus"),
		func(_how): hold.done.call(true), J.place)
	return t


const GAME_TIER := {"great": "first", "ok": "second", "poor": "later"}   # a help request's game, on the pay rule


func chapters() -> Array: return []
func init_state(_ms: Dictionary) -> void: pass
func idle(_pid: String, _S: Dictionary, _T) -> Variant: return null
func helps() -> Array: return []
func help(_T, _id: String, _seed: int) -> String: return "later"
func gossip() -> Array: return []
func mail(_T, _ch: int, _seed: int) -> String: return ""
func plan_page(_S: Dictionary) -> Array: return []
func report_rows(_S: Dictionary) -> Array: return []


static func ms(S: Dictionary) -> Dictionary:
	return S.get("ms", {})


static func story(S: Dictionary) -> Dictionary:
	return ms(S).get("story", {})


func new_game(S: Dictionary) -> void:
	S.ms = {"v": 1, "id": id, "ch": 0, "story": {}, "finished": false, "win": false, "gate_wait": -1, "help_done": {}, "news_seen": [], "mail_shown": {}, "earned": 0}
	init_state(S.ms)


func validate(S: Dictionary) -> bool:
	var m = S.get("ms")
	return m is Dictionary and int(m.get("v", 0)) == 1 and str(m.get("id", "")) == id and m.get("story") is Dictionary and m.get("help_done") is Dictionary


## A goal on a person or a thing, by id (v1's api.quest).
func quest(T, text: String, target: String) -> void:
	await T.goal(text, ("person:" if T.people_def.has(target) else "thing:") + target)


func chapter(T, n: String) -> void:
	var ch := int(n)
	ms(T.S).ch = ch
	var c: Dictionary = chapters()[ch]
	T.banner("Chapter %d · %s" % [ch + 1, c.moment], c.name)
	T.save()


## The soft gate: start the next chapter now, or help around town until the project step is done (an honour system, not a lock).
func gate(T, n: String) -> void:
	var ch := int(n)
	var m := ms(T.S)
	var C: Array = chapters()
	var gname: String = T.people_def.get(guide, {}).get("name", guide)
	if T.auto != "" and T.args.has("gate"):   # test option gate=1: every help request and letter open now, then go on
		_free_roam = true
		for h in helps():
			if int(h.after) <= ch - 1 and not m.help_done.has(str(h.id)):
				await _do_help(T, h)
		while _next_mail_ch(T.S) >= 0:
			await _do_mail(T)
		_free_roam = false
		print("GATE %d helps=%d mail=%d wallet=%d earned=%d" % [ch, m.help_done.size(), m.mail_shown.size(), int(T.P.get("wallet", 0)), int(m.earned)])
		return
	if int(m.gate_wait) != ch:
		var v = await T.panel("Chapter %d done" % ch, func(body):
			body.add_child(T.ui.rich("Next: [b]%s of your project[/b], in class. Chapter %d, [b]%s[/b], picks up after it." % [C[ch - 1].step, ch + 1, C[ch].name]))
			body.add_child(T.ui.label("You can start it now, or help around town first. %s starts it whenever you're ready." % gname, "Muted")), [["Start Chapter %d" % (ch + 1), "go", true], ["Not yet: help around town", "later"]], "Chapter break")
		if v == "go":
			return
		m.gate_wait = ch
		T.save()
	_free_roam = true
	T.refresh()
	if _mail_btn == null:
		_mail_btn = T.ui.add_hud_button("Mail", func(): _open_mail(T))
	_mail_btn.visible = _mail_available(T.S)
	while true:
		await T.goal("Chapter %d waits for %s of your project. When you're ready, talk to %s at %s." % [ch + 1, C[ch - 1].step, gname, guide_place], "person:" + guide)
		if _mail_btn != null:
			_mail_btn.visible = _mail_available(T.S)
		if await T.choose(guide, "Ready for Chapter %d: %s?" % [ch + 1, C[ch].name], ["Yes, let's go!", "Not yet"]) == 0:
			break
		await T.say(guide, "No rush. Come back when your project step is done.")
	_free_roam = false
	if _mail_btn != null:
		_mail_btn.visible = false
	m.gate_wait = -1
	T.refresh()


# ── Talking ──
## Between-lesson help, news and mail run during a soft gate, and for good once the mission is finished.
func roaming(S: Dictionary) -> bool:
	return _free_roam or bool(ms(S).get("finished", false))


func bubble(pid: String, S: Dictionary) -> String:
	if roaming(S):
		if not _next_help(pid, S).is_empty():
			return "$"
		if _has_news(pid, S):
			return "news"
	return super.bubble(pid, S)


func talk(pid: String, T) -> void:
	var S: Dictionary = T.S
	if roaming(S) and pid != guide:
		if not _next_help(pid, S).is_empty():
			await _run_help(pid, T)
			return
		if _has_news(pid, S):
			await _run_news(pid, T)
			return
	var line = idle(pid, S, T)
	if line == null:
		await super.talk(pid, T)
	elif str(line) != "":
		await T.say(pid, line)


func use(thing: String, T) -> void:
	if thing == "plan_wall":
		await show_plan_wall(T)
		return
	await super.use(thing, T)


# ── Between lessons ──
func _next_help(pid: String, S: Dictionary) -> Dictionary:
	var m := ms(S)
	var ch := int(m.get("ch", 0))
	for h in helps():
		if str(h.who) == pid and str(h.who) != guide and int(h.after) <= ch and not m.help_done.has(str(h.id)):
			return h
	return {}


func _has_news(pid: String, S: Dictionary) -> bool:
	return not _next_news(pid, S).is_empty()


func _next_news(pid: String, S: Dictionary) -> Dictionary:
	var m := ms(S)
	var ch := int(m.get("ch", 0))
	for g in gossip():
		if str(g.who) == pid and int(g.after) <= ch and not (m.news_seen as Array).has(str(g.id)):
			return g
	return {}


func _run_news(pid: String, T) -> void:
	var g := _next_news(pid, T.S)
	if g.is_empty():
		return
	await T.say(pid, g.lines)
	ms(T.S).news_seen.append(str(g.id))
	T.save()


func _run_help(pid: String, T) -> void:
	var S: Dictionary = T.S
	var h := _next_help(pid, S)
	if h.is_empty():
		return
	if await T.choose(pid, str(h.ask), ["Sure!", "Not right now"]) != 0:
		return
	await _do_help(T, h)


func _do_help(T, h: Dictionary) -> void:
	var S: Dictionary = T.S
	var pid := str(h.who)
	var seed := int(S.seed) * 7 + int(ms(S).ch) * 97 + helps().find(h) * 13 + 7
	var tier: String = await help(T, str(h.id), seed)
	if tier == "":
		return
	var pay := int(h.pay) if tier == "first" else (int(h.pay) / 2 if tier == "second" else 0)
	ms(S).help_done[str(h.id)] = {"tier": tier, "pay": pay, "label": str(h.get("label", h.ask)), "who": T.people_def.get(pid, {}).get("name", pid)}
	if pay > 0:
		earn(T, pay, "Earned %s helping %s." % [Money.fmt(pay), T.people_def.get(pid, {}).get("name", pid)])
	else:
		T.toast("Thanks! (No pay this time: the pay rule pays for a right answer on the first or second try.)")
	T.save()


func _mail_available(S: Dictionary) -> bool:
	return roaming(S) and _next_mail_ch(S) >= 0


func _next_mail_ch(S: Dictionary) -> int:
	var m := ms(S)
	for c in range(0, int(m.get("ch", 0)) + 1):   # one letter for each chapter done (mail shows only while roaming)
		if not m.mail_shown.has(str(c)):
			return c
	return -1


func _open_mail(T) -> void:
	if _mail_busy or T.busy_talk or T.ui.open > 0:
		return
	_mail_busy = true
	T.busy_talk = true
	await _do_mail(T)
	T.busy_talk = false
	_mail_busy = false
	if _mail_btn != null:
		_mail_btn.visible = _mail_available(T.S)


func _do_mail(T) -> void:
	var ch := _next_mail_ch(T.S)
	if ch >= 0:
		var seed := int(T.S.seed) * 31 + ch * 7 + 3
		var tier: String = await mail(T, ch, seed)
		var pay := 500 if tier == "first" else (250 if tier == "second" else 0)
		ms(T.S).mail_shown[str(ch)] = {"tier": tier, "pay": pay}
		if pay > 0:
			earn(T, pay, "Town Mail: earned %s." % Money.fmt(pay))
		T.save()


func earn(T, cents: int, msg: String) -> void:
	var m := ms(T.S)
	m.earned = int(m.get("earned", 0)) + cents
	Wardrobe.earn(T.P, cents)
	T.toast(msg + ("" if T.P.has("met_pat") else " Spend it at Pat's stall Downtown."))
	T.save()


# ── Finishing: the My Plan wall (shared by every mission on this browser) ──
func finish(T, win: bool) -> void:
	var m := ms(T.S)
	m.finished = true
	m.win = win
	var pg := plan_page(T.S)
	if pg.size() == 2:
		if not (T.P.get("plan") is Dictionary):
			T.P.plan = {}
		T.P.plan[id] = {"title": pg[0], "text": pg[1]}
	var fit := Wardrobe.outfit_of(id)   # the mission's outfit, the first time it is finished (v1)
	if fit != "" and Wardrobe.award(T.P, fit):
		T.toast("New in your closet at home: %s" % Wardrobe.EARNED[fit].name)
		if T.auto != "":
			print("CLOSET +" + fit)
	T.save()
	T.refresh()
	_mail_button(T)
	if T.auto != "" and T.args.has("gate"):   # test option gate=1: the requests that open after the last chapter
		for h in helps():
			if not m.help_done.has(str(h.id)):
				await _do_help(T, h)
		while _next_mail_ch(T.S) >= 0:
			await _do_mail(T)
		print("FINISHED helps=%d/%d mail=%d wallet=%d" % [m.help_done.size(), helps().size(), m.mail_shown.size(), int(T.P.get("wallet", 0))])


## A finished mission keeps the Mail button (help requests and news need nothing: the bubbles show).
func on_begin(T) -> void:
	if bool(ms(T.S).get("finished", false)):
		_mail_button(T)


func _mail_button(T) -> void:
	if _mail_btn == null:
		_mail_btn = T.ui.add_hud_button("Mail", func(): _open_mail(T))
	_mail_btn.visible = _mail_available(T.S)


func show_plan_wall(T) -> void:
	var pages: Dictionary = T.P.get("plan", {}) if T.P.get("plan") is Dictionary else {}
	if pages.is_empty():
		await T.say("", "Your My Plan wall. A page goes up here each time you finish a mission.")
		return
	var lines := ["Your My Plan wall:"]
	for k in pages:
		lines.append("%s: %s" % [pages[k].title, pages[k].text])
	await T.say("", lines)


func report_between(S: Dictionary) -> Dictionary:
	var m := ms(S)
	var rows := []
	for k in m.help_done:
		var h: Dictionary = m.help_done[k]
		rows.append([str(h.label), "for %s · %s · %s" % [h.who, {"first": "right first try", "second": "right on the second try"}.get(h.tier, "answer shown"), Money.fmt(int(h.pay)) if int(h.pay) > 0 else "thanks only"]])
	for k in m.mail_shown:
		var x: Dictionary = m.mail_shown[k]
		rows.append(["Town Mail after Chapter %d" % (int(k) + 1), {"first": "right first try", "second": "right on the second try"}.get(x.tier, "answer shown") + (" · " + Money.fmt(int(x.pay)) if int(x.pay) > 0 else "")])
	if rows.is_empty():
		return {"title": "Between lessons", "text": "No help requests or mail yet."}
	return {"title": "Between lessons", "rows": rows}


func report(S: Dictionary) -> Array:
	return report_rows(S) + [report_between(S)]


func summary(S: Dictionary) -> Dictionary:
	var m := ms(S)
	return {"id": id, "ch": int(m.get("ch", 0)), "finished": m.get("finished", false), "win": m.get("win", false), "hero": story(S).has("hero"), "helps": m.help_done.size()}
