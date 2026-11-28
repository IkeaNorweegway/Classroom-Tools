# Pitch It: Theo’s Rules — CEFL Grade 9 Experiences and Employment, companion to the project Pitch It. LO 9-EX1, 9-EX2.
# The v1 mission (public/materials/cefl/town/missions/9-experiences.js) on the v2 town. Four chapters, one after each project step:
# experiences that open doors · a simple business plan (costs, profit, break-even, risk) · skills and roles · applying, and digital
# identity. You run a small stall at the Saturday Market in Town Square.
# Model (no nodes, v1's MODEL block): three ventures (sample prices), each with a fixed cost, a cost per item, three prices and the
# customers each price brings on a market day (a higher price brings fewer). Two market days. The Stall Rush game (a live floor,
# games/pitchit/stall.gd: making change) changes how many customers you serve that day: great +20%, ok none, poor −20%, skipped −30%. Win = after both days,
# profit (sales − variable costs − fixed costs) reaches the stall's target. The middle price wins in every venture even with both
# rounds poor; the highest and lowest prices can lose.
# Side story, "Theo's Rules": Theo's table always loses money (Ch 1) → he never counted fixed costs, and priced below break-even
# (Ch 2) → his helpers quit, and his notebook of "rules" is the source (Ch 3) → his public posts cost him the summer market spot;
# at the pitch panel he presents a real plan with you, and the market's new-stall template is named after you (Ch 4).
# Data: about 18% of Canadians can hold a conversation in English and French (2021 Census); Alberta's Registered Apprenticeship Program.
extends "res://games/cefl_town/mission.gd"

# ── Model (v1's MODEL block). Money in cents. ──
const VENTURES := {
	"bike": {"name": "Bike tune-ups", "icon": "🚲", "fixedName": "Tools", "fixed": 15000, "varName": "Parts per tune-up", "v": 500,
		"unit": "tune-up", "prices": [2000, 2500, 3000], "demand": [10, 8, 5], "target": 8000, "careers": "mechanic, engineer, small business owner"},
	"buttons": {"name": "Custom buttons", "icon": "🔘", "fixedName": "A button maker", "fixed": 6000, "varName": "Supplies per button", "v": 50,
		"unit": "button", "prices": [150, 200, 300], "demand": [60, 45, 20], "target": 4000, "careers": "graphic designer, artist, marketing"},
	"plants": {"name": "Plant starts", "icon": "🌱", "fixedName": "Trays and soil", "fixed": 4000, "varName": "Seeds and pot per plant", "v": 100,
		"unit": "plant", "prices": [300, 400, 600], "demand": [25, 20, 10], "target": 5000, "careers": "horticulture, farming, landscaping"}}
const VENTURE_KEYS := ["bike", "buttons", "plants"]
const EFFECT := {"great": 0.2, "ok": 0.0, "poor": -0.2, "skip": -0.3}
const ZOE := {"fixed": 15000, "v": 500, "price": 2500}
const THEO := {"fixed": 9000, "v": 300, "price": 250, "sold": 40}   # stickers: a $90 printer, $3 of vinyl each, sold at $2.50
const KINDS := [{"id": "vol", "label": "Volunteering", "icon": "🙌"}, {"id": "wil", "label": "Work-integrated learning", "icon": "🏫"}, {"id": "ent", "label": "Entrepreneurship", "icon": "💡"}]
const KIND_ITEMS := [
	["A student earns credits working at a veterinary clinic", "wil", "School credit for real work."],
	["A student starts a lawn-care business", "ent", "Running your own business."],
	["A student helps coach a Special Olympics team", "vol", "Giving time, unpaid."],
	["Sofia joins RAP and works in a cabinet shop for credit and pay", "wil", "An apprenticeship in high school."],
	["Zoe starts a bike repair service", "ent", "Her own business."],
	["Aiden volunteers at a seniors’ centre", "vol", "Unpaid, to help and to learn."],
	["A student sells stickers at the market", "ent", "A small business."],
	["A student does a co-op placement at an architect’s office", "wil", "Work as part of school."]]
const LEARN := [
	["A first-aid certificate", "formal"], ["Learning to cook from a parent", "informal"], ["Teaching yourself video editing online", "informal"],
	["A safety course in a RAP placement", "formal"], ["Learning to fix furniture from Grandpa", "informal"], ["A babysitting course with a certificate", "formal"],
	["Practising guitar on your own", "informal"], ["A food safety course", "formal"]]
const SKILLKIND := [
	["Measuring and cutting wood", "job"], ["Teamwork", "emp"], ["Shop safety rules", "job"], ["Time management", "emp"],
	["Speaking English and French", "emp"], ["Fixing a bike chain", "job"], ["Problem solving", "emp"], ["Running a cash register", "job"]]
const ID_QS := [
	{"id": "private", "label": "“My posts are private”", "text": "What I post online is private. It won’t affect getting a job, right?", "opts": [
		["Wrong. Employers often search your name. Public posts can help or hurt.", true, "Yikes. I’m checking my settings."],
		["Right. Employers never look.", false, "Many do. Aiden’s manager did."],
		["Right, if you delete them later.", false, "Screenshots and old copies can stay around."]]},
	{"id": "email", "label": "A professional email", "text": "Which email should go on a job application?", "opts": [
		["firstname.lastname@mail.com", true, "Clear and professional."],
		["xXgamerkingXx@mail.com", false, "Fun for friends, not for employers."],
		["partytime99@mail.com", false, "Not the first impression you want."]]},
	{"id": "cover", "label": "Why change a cover letter", "text": "Why should a cover letter be different for each employer?", "opts": [
		["Each job asks for different things. Show why you fit THIS one.", true, "Got it."],
		["It shouldn’t. Copy and paste is fine.", false, "Employers can tell."],
		["To make it longer.", false, "Short and specific is better."]]},
	{"id": "resources", "label": "Where to find a job", "text": "Where can a teenager find job postings?", "opts": [
		["Job Bank, school counsellors, personal networks, and employment services.", true, "Lots of places!"],
		["Only newspapers.", false, "Most postings are online now."],
		["Nowhere until you’re 18.", false, "Teens can work in Alberta, with some rules."]]}]
const BIZ_QS := [
	{"id": "small", "label": "Why start small", "text": "Why should a new business start small?", "opts": [
		["To test if people will buy, with less money at risk.", true, "Smart."],
		["Small businesses never grow.", false, "Many start small and grow."],
		["It doesn’t matter.", false, "Unsold stock is lost money."]]},
	{"id": "price", "label": "Raising the price", "text": "If I raise my price, what happens?", "opts": [
		["Break-even comes sooner, but fewer people may buy.", true, "A trade-off."],
		["More people buy.", false, "Usually fewer."],
		["Nothing changes.", false, "Price changes profit and customers."]]},
	{"id": "try", "label": "Trying before choosing", "text": "Why try an experience before choosing a program after high school?", "opts": [
		["You find out if you like the work before spending years and money on training.", true, "Cheap way to learn about yourself."],
		["There’s no point.", false, "It can save time and money."],
		["Only for people who already know.", false, "It helps most when you’re unsure."]]}]


static func rng(seed: int) -> Dictionary:
	return {"s": (seed & 0xFFFFFFFF) if seed != 0 else 1}


static func rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0


static func pick_n(r: Dictionary, a: Array, n: int) -> Array:
	var b := a.duplicate()
	var out := []
	while out.size() < n and b.size():
		out.append(b.pop_at(int(rnd(r) * b.size())))
	return out


static func spread(seed: int, list: Array, keys: Array, each: int, total: int) -> Array:
	var r := rng(seed)
	rnd(r)
	var out := []
	for k in keys:
		out += pick_n(r, list.filter(func(x): return str(x[1]) == str(k)), each)
	var rest: Array = list.filter(func(x): return not out.has(x))
	return pick_n(r, out + pick_n(r, rest, total - out.size()), total)


static func profit_each(k: String, pi: int) -> int:
	var x: Dictionary = VENTURES[k]
	return int(x.prices[pi]) - int(x.v)


static func break_even(k: String, pi: int) -> int:
	return int(ceil(float(VENTURES[k].fixed) / float(profit_each(k, pi))))


static func served_of(k: String, pi: int, tier: String) -> int:
	var x: Dictionary = VENTURES[k]
	return maxi(0, int(roundf(float(x.demand[pi]) * (1.0 + float(EFFECT.get(tier, 0.0))))))


static func day_result(k: String, pi: int, tier: String) -> Dictionary:
	var n := served_of(k, pi, tier)
	var x: Dictionary = VENTURES[k]
	return {"pi": pi, "tier": tier, "served": n, "sales": n * int(x.prices[pi]), "costs": n * int(x.v), "profit": n * profit_each(k, pi)}


static func total_profit(k: String, days: Array) -> int:
	var t := 0
	for d in days:
		t += int(d.profit)
	return t - int(VENTURES[k].fixed)


static func outcome(k: String, days: Array) -> Dictionary:
	var p := total_profit(k, days)
	return {"profit": p, "brokeEven": p >= 0, "win": p >= int(VENTURES[k].target)}


static func be_task(seed: int) -> Dictionary:
	var r := rng(seed * 13 + 1)
	rnd(r)
	var fixed := (4 + int(floor(rnd(r) * 17))) * 1000
	var v: int = [25, 50, 100, 200, 300][int(floor(rnd(r) * 5))]
	var price: int = v + [100, 150, 200, 300, 500][int(floor(rnd(r) * 5))]
	return {"fixed": fixed, "v": v, "price": price, "each": price - v, "be": int(ceil(float(fixed) / float(price - v)))}


static func kind_task(seed: int) -> Array: return spread(seed * 17 + 3, KIND_ITEMS, ["vol", "wil", "ent"], 1, 4)
static func learn_task(seed: int) -> Array: return spread(seed * 19 + 5, LEARN, ["formal", "informal"], 2, 4)


static func mail_kind(seed: int, last: int) -> String:
	var k := ["kind"]
	if last >= 1: k.append("be")
	if last >= 2: k.append("learn")
	if last >= 3: k.append("id")
	return str(k[int(rnd(rng(seed * 7 + 3)) * k.size())])


static func rush_cfg(seed: int, help: bool) -> Dictionary:
	return {"id": "rush", "name": "Stall Rush" + (": an extra market hour" if help else ""), "seed": seed, "leave": help,
		"think": 3200, "th": [[10, 4], [10, 4]], "seconds": 60, "limit": [0, 0], "scoreWord": "Customers served",
		"how": "[b]Stall Rush.[/b] Customers line up at your stall. Work out the total or the change, and tap the right amount.\nA wrong amount costs a point. Cash rounds to the nearest 5 cents.",
		"make": func(r, _real): return _make_change(r)}


# v1's GAME_CFGS.rush.make, ported 1:1.
static func _make_change(r: Dictionary) -> Dictionary:
	var pk := func(a: Array): return a[int(rnd(r) * a.size())]
	var sh := func(a: Array) -> Array:
		var b := a.duplicate()
		for i in range(b.size() - 1, 0, -1):
			var j := int(rnd(r) * (i + 1))
			var t = b[i]
			b[i] = b[j]
			b[j] = t
		return b
	var d := func(c: int) -> String: return "$%.2f" % (float(c) / 100.0)
	var it: Array = pk.call([["button", 200], ["plant", 400], ["tune-up", 2500], ["button", 150], ["plant", 300]])
	var n: int = 1 + int(floor(rnd(r) * (2.0 if int(it[1]) >= 2000 else 4.0)))
	var total: int = n * int(it[1])
	var q: Dictionary
	if rnd(r) < 0.5:
		var w := [d.call(total + int(it[1])), d.call(maxi(int(it[1]), total - int(it[1])))]
		if n == 1:
			w = [d.call(total * 2), d.call(total + 100)]
		q = {"q": "%d %s%s at %s each. Total?" % [n, str(it[0]), ("s" if n > 1 else ""), d.call(int(it[1]))], "r": d.call(total), "w": w}
	else:
		var paid := 0
		for b in [500, 1000, 2000, 5000, 10000]:
			if int(b) > total:
				paid = int(b)
				break
		var ch := paid - total
		var w2 := absi(ch - 50)
		if w2 == 0:
			w2 = 25
		q = {"q": "%d %s%s at %s. Paid with %s. Change?" % [n, str(it[0]), ("s" if n > 1 else ""), d.call(int(it[1])), d.call(paid)],
			"r": d.call(ch), "w": [d.call(ch + 100), d.call(w2)]}
	var opts: Array = sh.call([q.r] + (q.w as Array).filter(func(x): return str(x) != str(q.r)).slice(0, 2))
	while opts.size() < 3:
		opts.append("$0.00")
	return {"q": q.q, "icon": "🧾", "opts": opts, "ans": opts.find(q.r)}


# ── The mission ──
func _init() -> void:
	id = "9-experiences"
	title = "Pitch It: Theo’s Rules"
	unit_label = "CEFL Grade 9 · Experiences and Employment · Project: Pitch It"
	i_can = "I can plan a small venture with costs, break-even and risks, name the skills it needs, and prepare an application and my digital identity."
	blurb = "This is a model. Venture prices and customers are samples. Bilingualism (2021 Census) and RAP are real. The people are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "osei"
	guide_place = "the Community Centre"


func chapters() -> Array:
	return [
		{"name": "Experiences that open doors", "step": "Step 1", "moment": "Moment 1: experiences that open doors"},
		{"name": "The numbers", "step": "Step 2", "moment": "Moment 2: a simple business plan"},
		{"name": "Skills and roles", "step": "Step 3", "moment": "Moment 3: formal, informal and transferable skills"},
		{"name": "Apply for a role", "step": "Step 4", "moment": "Moment 4: cover letters and digital identity"}]


func init_state(m: Dictionary) -> void:
	m.merge({"venture": "", "days": [], "rushes": {}, "scene": "", "story": {}})


var _patched := false

func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if p.k == "desk":
				p.id = "table"
				p.label = "Kitchen table"
		m.downtown.props.append({"k": "crate", "x": 39, "y": 30, "id": "stall", "label": "Your market stall"})
	return m


func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.osei = {"name": "Mr. Osei", "role": "Youth Ventures", "map": "community", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 5, "hair": "#231a14", "hair_style": 0, "shirt": "#4caf7a", "pants": "#2f3a5c"}}
	out.theo = {"name": "Theo", "role": "Sticker seller", "map": "downtown", "x": 38, "y": 30, "dir": "up",
		"look": {"skin": 2, "hair": "#3f6fd2", "hair_style": 1, "shirt": "#e8913a", "pants": "#2f2f38"}}
	out.mgr = {"name": "Ms. Dubois", "role": "Market manager", "map": "community", "x": 6, "y": 3, "dir": "down",
		"look": {"skin": 4, "hair": "#b8b8b8", "hair_style": 0, "shirt": "#8a63c4", "pants": "#3b3f5c"}}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "panel":
		match pid:
			"osei":
				return {"map": "community", "x": 4, "y": 3, "dir": "down"}
			"mgr":
				return {"map": "community", "x": 6, "y": 3, "dir": "down"}
			"theo":
				return {"map": "community", "x": 2, "y": 3, "dir": "down"}
			"sam":
				return {"map": "community", "x": 7, "y": 3, "dir": "down"}
	match pid:
		"osei":
			return {"map": "community", "x": 4, "y": 3, "dir": "down"}
		"mgr":
			return null
		"theo":
			if s.has("theoOut"):
				return {"map": "downtown", "x": 38, "y": 30, "dir": "up"}
			return null
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"story": {}}}, {"ms": {"story": {"theoOut": 1}}}, {"ms": {"scene": "panel", "story": {"theoOut": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	if str(m.get("venture", "")) == "":
		return [{"label": "Venture", "value": "—"}]
	var x: Dictionary = VENTURES[m.venture]
	var out := [{"label": "Venture", "value": str(x.name)}]
	if not (m.days as Array).is_empty():
		var tp := total_profit(str(m.venture), m.days)
		out.append({"label": "Profit", "value": "%s / %s" % [Kit.fmt(tp), Kit.fmtW(int(x.target))], "warn": tp < 0, "title": "After the start-up cost. Goal: " + Kit.fmtW(int(x.target))})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "venture", "hunch", "end1", "gate:1",
		"chapter:1", "zoe", "mine", "day1", "theo2", "end2", "gate:2",
		"chapter:2", "skills", "roles", "rules", "end3", "gate:3",
		"chapter:3", "apply", "profile", "day2", "panel", "finale"]


func V(S: Dictionary) -> Dictionary:
	return VENTURES.get(str(ms(S).get("venture", "")), {})


func _venture_line(S: Dictionary) -> String:
	var x: Dictionary = V(S)
	return "%s · %s (fixed, once) %s · %s %s · prices %s · goal %s profit after costs · careers: %s" % [
		str(x.name), str(x.fixedName), Kit.fmt(int(x.fixed)), str(x.varName), Kit.fmt(int(x.v)),
		" · ".join((x.prices as Array).map(func(p): return Kit.fmt(int(p)))), Kit.fmtW(int(x.target)), str(x.careers)]


func _market_day(T, n: int) -> void:
	var S: Dictionary = T.S
	var m := ms(S)
	var vk := str(m.venture)
	var x: Dictionary = VENTURES[vk]
	if (m.days as Array).size() < n:
		var opts := []
		for i in (x.prices as Array).size():
			opts.append({"k": str(i), "title": "%s a %s" % [Kit.fmt(int(x.prices[i])), str(x.unit)], "icon": x.icon,
				"lines": [["Customers (usual day)", str(int(x.demand[i]))], ["Profit each", Kit.fmt(profit_each(vk, i))],
					["Break-even", "%d %ss" % [break_even(vk, i), str(x.unit)]]]})
		var pick: Dictionary = await Kit.pick(T, {"id": "price%d" % n, "title": "Market Day %d: set your price" % n, "kind": "pickprice", "noReason": true, "bot": "1", "botWrong": "2",
			"intro": "A higher price earns more on each %s, but fewer people buy. Customers on a usual market day:" % str(x.unit), "options": opts})
		var pi := int(str(pick.pick))
		var model = load("res://games/pitchit/stall.gd").new()
		var tier: String = await play_floor(T, model, n, "osei", {"title": "Stall Rush: Market Day %d" % n,
			"stakes": "How accurately you serve changes how many customers you get today. Skipping is okay."})
		var sc := int(last_floor.get("good", 0)) if tier != "skip" else 0
		var d := day_result(vk, pi, tier)
		m.days.resize(n)
		m.days[n - 1] = d
		m.rushes["day%d" % n] = {"tier": tier, "grade": GAME_TIER.get(tier, ""), "score": sc}
		T.log_line("Stall Rush (Market Day %d): %s, %d served." % [n, Kit.TIER_WORD.get(tier, tier), sc])
		T.save()
		T.refresh()
	var dd: Dictionary = m.days[n - 1]
	var before: int = total_profit(vk, (m.days as Array).slice(0, n - 1)) if n > 1 else -int(x.fixed)
	var served_note := ""
	if str(dd.tier) == "great":
		served_note = " (a careful stall brought more)"
	elif str(dd.tier) == "poor" or str(dd.tier) == "skip":
		served_note = " (mistakes or a closed stall lost some)"
	await Kit.timeline(T, {"title": "Market Day %d: how it went" % n, "kicker": "Saturday Market",
		"rows": [
			{"label": "Price", "html": "%s a %s" % [Kit.fmt(int(x.prices[dd.pi])), str(x.unit)]},
			{"label": "Served", "html": "%d customers%s" % [int(dd.served), served_note]},
			{"label": "Sales", "html": Kit.fmt(int(dd.sales))},
			{"label": "Costs", "html": "−%s (%s)" % [Kit.fmt(int(dd.costs)), str(x.varName).to_lower()]},
			{"label": "Day’s profit", "html": "[b]%s[/b]" % Kit.fmt(int(dd.profit))}],
		"total": {"label": "Profit so far, after the %s:" % str(x.fixedName).to_lower(), "from": before, "to": total_profit(vk, (m.days as Array).slice(0, n)), "fmt": func(c): return Kit.fmt(c)}})


# ── Chapter 1: experiences that open doors ──
func meet(T) -> void:
	await quest(T, "Go to the Community Centre and see Mr. Osei", "osei")
	await T.say("osei", ["Welcome! This term, the Community Centre runs Youth Ventures: you plan a small stall for the Saturday Market in Town Square.",
		"By Grade 9, you can create real experiences. Aiden volunteers at a seniors’ centre. Sofia joined RAP and works in a cabinet shop for credit and pay. Zoe runs a bike repair service."])
	var items := []
	var slice: Array = KIND_ITEMS.slice(0, 6)
	for i in slice.size():
		items.append({"id": "i%d" % i, "text": slice[i][0], "bin": slice[i][1], "why": slice[i][2]})
	await Kit.sort(T, {"title": "What kind of experience?", "kind": "kinds", "key": "q-kinds", "label": "Volunteering, work-integrated learning, or entrepreneurship",
		"intro": "Sort each one.", "bins": KINDS, "items": items})
	await T.ask("osei", BIZ_QS[2], "q-try", "Why try an experience before choosing a program")


func venture(T) -> void:
	await T.say("osei", "Now your venture. Pick one that connects to careers you’re curious about.")
	var opts := []
	for k in VENTURE_KEYS:
		var x: Dictionary = VENTURES[k]
		opts.append({"k": k, "title": x.name, "icon": x.icon, "lines": [["Start-up cost", Kit.fmt(int(x.fixed))], ["Careers it connects to", x.careers]]})
	var r: Dictionary = await Kit.pick(T, {"id": "venture", "title": "Our venture", "kind": "pickventure",
		"intro": "Each venture is small, safe and real. (Prices are samples.)", "options": opts,
		"reason": "Which career interests does it connect to, and what problem does it solve for customers?"})
	ms(T.S).venture = str(r.pick)
	T.give("venture_card")
	T.refresh()


func hunch(T) -> void:
	story(T.S).theoOut = 1
	T.refresh()
	await quest(T, "Theo is packing up his sticker table in Town Square", "theo")
	await T.say("theo", ["Hey! Theo. I sell stickers here every Saturday. Business is easy money!",
		"Sold 40 today. But my bank account is empty. Every week. Weird, right?"])
	await T.say("you", ["That is weird. I don’t know enough about business numbers yet.",
		"Let me learn, and I’ll take a look. I’ll keep notes."])
	story(T.S).theo1 = 1
	T.give("venture_notes")
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Mr. Osei about Theo", "osei")
	await T.say("osei", ["“Easy money” and an empty account. I’ve heard that before.",
		"Now do Step 1 of your project: your team’s venture idea.",
		"Next time: the numbers. Costs, profit, and break-even."])


# ── Chapter 2: the numbers ──
func zoe(T) -> void:
	await quest(T, "Mr. Osei wants to show you Zoe’s numbers", "osei")
	await T.say("osei", ["Zoe buys $150 of tools once: a fixed cost. Each tune-up uses $5 of parts: a variable cost. She charges $25."])
	await Kit.calc2(T, {"title": "Zoe’s bike business", "key": "q-zoe", "label": "Zoe’s break-even and profit",
		"intro": "Fixed: [b]$150[/b]. Per tune-up: [b]$5[/b]. Price: [b]$25[/b].",
		"fields": [
			{"name": "Profit per tune-up", "ans": ZOE.price - ZOE.v, "hint": "$25 − $5."},
			{"name": "Break-even (tune-ups, round up)", "unit": "tune-up", "ans": 800, "alts": [750], "hint": "$150 ÷ $20 = 7.5, so…"},
			{"name": "Profit after 20 tune-ups", "ans": 20 * (ZOE.price - ZOE.v) - ZOE.fixed, "hint": "20 × $20 − $150."}]})


func mine(T) -> void:
	await quest(T, "Go home and work out your venture’s numbers", "table")
	var vk := str(ms(T.S).venture)
	var x: Dictionary = VENTURES[vk]
	var mid := 1
	await Kit.calc2(T, {"title": "My venture: " + str(x.name), "key": "q-mine", "label": "Break-even for my venture",
		"show": func(body): body.add_child(T.ui.label(_venture_line(T.S), "Muted")),
		"intro": "At the middle price, [b]%s[/b] a %s." % [Kit.fmt(int(x.prices[mid])), str(x.unit)],
		"fields": [
			{"name": "Profit per " + str(x.unit), "ans": profit_each(vk, mid), "hint": "%s − %s." % [Kit.fmt(int(x.prices[mid])), Kit.fmt(int(x.v))]},
			{"name": "Break-even (round up)", "unit": str(x.unit), "ans": break_even(vk, mid) * 100,
				"alts": [roundi(float(x.fixed) / float(profit_each(vk, mid)) * 100.0)], "hint": "%s ÷ %s, then round up." % [Kit.fmt(int(x.fixed)), Kit.fmt(profit_each(vk, mid))]}]})
	await Kit.chips(T, {"id": "risks", "title": "Risks", "kind": "risks",
		"intro": "What could go wrong at the market? Pick the risks you’ll plan for.",
		"groups": [{"k": "r", "label": "Risks", "min": 2, "max": 4, "opts": [
			{"k": "rain", "label": "Rain on market day"}, {"k": "unsold", "label": "Not selling enough"},
			{"k": "break", "label": "Tools or stock break"}, {"k": "rival", "label": "Another stall sells the same thing"},
			{"k": "sick", "label": "A team member is sick"}, {"k": "cash", "label": "Running out of change"}]}],
		"texts": [{"k": "manage", "label": "How you’ll manage one of them", "min": 6}], "save": "Save"})


func day1(T) -> void:
	await quest(T, "It’s Market Day! Set up your stall in Town Square.", "stall")
	await _market_day(T, 1)


func theo2(T) -> void:
	await quest(T, "Theo wants you to look at his numbers", "theo")
	await T.say("theo", ["Okay. I bought a sticker printer for $90. Each sticker costs me $3 in vinyl. I sell them for $2.50. Sold 40 this week!"])
	await Kit.calc2(T, {"title": "Theo’s sticker table", "key": "story-theo", "label": "Theo’s numbers: profit per sticker and for the week",
		"intro": "Printer: [b]$90[/b] (fixed). Vinyl: [b]$3.00[/b] a sticker. Price: [b]$2.50[/b]. Sold: [b]40[/b].",
		"fields": [
			{"name": "Profit per sticker (a loss gets a minus)", "ans": THEO.price - THEO.v, "hint": "$2.50 − $3.00."},
			{"name": "Profit or loss for the week, after the printer", "ans": THEO.sold * (THEO.price - THEO.v) - THEO.fixed, "hint": "40 × (−$0.50) − $90."}]})
	await T.say("you", ["Theo, every sticker loses 50 cents. And you never counted the printer.",
		"The more you sell, the more you lose. You can never break even at $2.50."])
	await T.say("theo", "I priced them cheap so everyone would buy. Everyone did. Oh no.")
	story(T.S).theo2 = 1
	T.toast("Added to your Venture notes: Theo’s numbers")
	T.save()


func end2(T) -> void:
	await quest(T, "Check in with Mr. Osei", "osei")
	await T.say("osei", ["Now do Step 2 of your project: costs, price, break-even and risks.",
		"Next time: skills. Who does what in a venture?"])


# ── Chapter 3: skills and roles ──
func skills(T) -> void:
	await quest(T, "Mr. Osei wants to talk about skills", "osei")
	await T.say("osei", ["Skills come from formal learning (courses, training, certificates) and informal learning (teaching yourself, family, practice).",
		"Sofia learned measuring and safety in RAP (formal) and fixing furniture from her grandfather (informal). She also speaks English and French."])
	var formal_bins := [{"id": "formal", "label": "Formal", "icon": "📜"}, {"id": "informal", "label": "Informal", "icon": "🏡"}]
	var li := []
	var ls: Array = LEARN.slice(0, 6)
	for i in ls.size():
		li.append({"id": "i%d" % i, "text": ls[i][0], "bin": ls[i][1]})
	await Kit.sort(T, {"title": "Formal or informal?", "kind": "learn", "key": "q-learn", "label": "Formal or informal learning",
		"intro": "Where was each skill learned?", "bins": formal_bins, "items": li})
	var ki := []
	for i in SKILLKIND.size():
		ki.append({"id": "i%d" % i, "text": SKILLKIND[i][0], "bin": SKILLKIND[i][1]})
	await Kit.sort(T, {"title": "Job-specific or employability?", "kind": "skillkind", "key": "q-skillkind", "label": "Job-specific or employability skills",
		"intro": "[b]Job-specific[/b]: mostly for one kind of job. [b]Employability[/b]: helps in almost any job.",
		"bins": [{"id": "job", "label": "Job-specific", "icon": "🔧"}, {"id": "emp", "label": "Employability", "icon": "🧳"}], "items": ki})
	await T.ask("osei", {"text": "About 18% of Canadians can hold a conversation in English and French (2021 Census). In a class of 30, about how many is that?", "opts": [
		["About 5 students (18% of 30 is 5.4).", true, "Right: 0.18 × 30 = 5.4."],
		["About 18 students.", false, "18% isn’t 18 people. It’s 18 out of every 100."],
		["About 2 students.", false, "0.18 × 30 = 5.4."]]}, "q-bilingual", "Bilingualism: 18% of 30")


func roles(T) -> void:
	await quest(T, "Go home and plan the roles for your venture", "table")
	await Kit.chips(T, {"id": "roles", "title": "Roles for our venture", "kind": "roles",
		"intro": "Every venture needs clear roles. Pick the ones yours needs.",
		"groups": [{"k": "r", "label": "Roles", "min": 3, "max": 5, "opts": [
			{"k": "lead", "label": "Leader"}, {"k": "money", "label": "Money person (cash box and records)"},
			{"k": "maker", "label": "Maker (builds or grows the product)"}, {"k": "sales", "label": "Salesperson (talks to customers)"},
			{"k": "design", "label": "Designer (signs and posts)"}, {"k": "safety", "label": "Safety and rules checker"}]}],
		"texts": [{"k": "lang", "label": "Would another language help your venture? Why?", "min": 6}], "save": "Save our roles"})


func rules(T) -> void:
	await quest(T, "Theo’s helpers quit. Go see him in Town Square.", "theo")
	await T.say("theo", ["My helpers quit. They said nobody knew whose job anything was.",
		"I run everything by my rules. Here, look. I wrote them down."])
	await Kit.inspect(T, {"title": "Theo’s Rules", "kind": "theorules", "key": "story-rules", "label": "Theo’s Rules: find the ones that sink a venture",
		"find": "Find the 4 rules that sink his business", "cols": 3, "intro": "Tap every rule that would make a venture fail.",
		"spots": [
			{"id": "cost", "label": "Rule 1: “If I already bought it, it doesn’t count as a cost.”", "bad": true, "why": "Fixed costs count. You have to earn them back.", "hint": "What about the printer?"},
			{"id": "cheap", "label": "Rule 2: “Cheapest price wins.”", "bad": true, "why": "A price below cost loses money on every sale."},
			{"id": "roles", "label": "Rule 3: “Everyone does every job.”", "bad": true, "why": "Without clear roles, things get missed and helpers quit."},
			{"id": "posts", "label": "Rule 4: “My posts are private. Nobody checks.”", "bad": true, "why": "Employers and organizers often search your name."},
			{"id": "smile", "label": "Rule 5: “Smile at every customer.”", "fine": "Great rule, honestly."},
			{"id": "count", "label": "Rule 6: “Count the cash box at the end of the day.”", "fine": "A good habit."}]})
	await T.say("theo", ["Rule 4... The market manager emailed me. She found my posts. I might lose my summer spot."])
	story(T.S).rules = 1
	T.toast("Added to your Venture notes: Theo’s Rules")
	T.save()


func end3(T) -> void:
	await quest(T, "Tell Mr. Osei about Theo’s Rules", "osei")
	await T.say("osei", ["Four rules that sink a venture. Theo isn’t alone. Lots of new businesses think that way.",
		"Now do Step 3 of your project: the roles and skills your venture needs.",
		"Next time: applying for a role, and your digital identity. Then the pitch panel."])


# ── Chapter 4: apply, and the pitch panel ──
func apply(T) -> void:
	await quest(T, "Mr. Osei wants to talk about applying for a role", "osei")
	await T.say("osei", ["Aiden applied for a summer job at a care home: a résumé, a cover letter, and an online application.",
		"Before the interview, the manager searched his name. That’s his digital identity."])
	await T.ask("osei", ID_QS[0], "q-private", "“My posts are private”")
	await T.typed({"id": "cover", "title": "My short cover letter", "prompt": "Apply for a role in your venture. 3 to 5 sentences: the role, why you fit, and thank you.", "min": 40, "rows": 5})


func profile(T) -> void:
	await quest(T, "Help Theo clean up his online profile", "theo")
	await Kit.inspect(T, {"title": "Theo’s public profile", "kind": "profile", "key": "story-profile", "label": "Theo’s profile: what an organizer would see",
		"find": "Find the 4 things to fix", "cols": 3, "intro": "The market manager searched Theo’s name. Tap everything he should fix.",
		"spots": [
			{"id": "rude", "label": "Post: “The Saturday Market is for losers lol”", "bad": true, "why": "Rude about the very market he wants a spot at."},
			{"id": "email", "label": "Contact: stickerlord420@mail.com", "bad": true, "why": "Unprofessional email."},
			{"id": "home", "label": "His home address, posted publicly", "bad": true, "why": "Personal information should stay private, for safety."},
			{"id": "setting", "label": "Account setting: everything public", "bad": true, "why": "Set accounts to private."},
			{"id": "stickers", "label": "Photos of his sticker designs", "fine": "That’s a portfolio! Keep it."},
			{"id": "vol", "label": "A post about helping at the food bank", "fine": "That helps his digital identity."}]})
	await T.say("theo", ["Private account. New email. Deleted the market post, and my address.",
		"And I wrote the manager an apology. A real one."])
	story(T.S).profile = 1
	T.save()


func day2(T) -> void:
	await quest(T, "Market Day 2! Your stall is ready in Town Square.", "stall")
	await _market_day(T, 2)
	var S: Dictionary = T.S
	var o := outcome(str(ms(S).venture), ms(S).days)
	ms(S).win = bool(o.win)
	T.save()
	T.refresh()
	await T.say("you", ["After both days: %s profit, after every cost. We beat our goal of %s!" % [Kit.fmt(int(o.profit)), Kit.fmtW(int(V(S).target))]] if o.win else
		(["After both days: %s profit. We broke even, but missed our goal of %s." % [Kit.fmt(int(o.profit)), Kit.fmtW(int(V(S).target))]] if o.brokeEven else
		["After both days, we’re at %s. We didn’t break even yet." % Kit.fmt(int(o.profit))]))


func panel(T) -> void:
	var m := ms(T.S)
	m.scene = "panel"
	T.refresh()
	await quest(T, "The pitch panel is meeting at the Community Centre", "osei")
	await T.say("osei", ["Welcome to the Youth Ventures pitch panel! Today: a venture with real numbers, and a comeback."])
	await T.ask("mgr", {"text": "Your break-even. How did you work it out?", "opts": [
		["Fixed costs divided by profit per item: price minus the cost of each one.", true, "Exactly how I’d do it."],
		["Price times customers.", false, "That’s sales. Break-even needs costs."],
		["We guessed.", false, "Guessing is how stalls close."]]}, "q-panel-be", "Pitch panel: break-even")
	await T.ask("sam", {"text": "Why not just charge the lowest price, so everyone buys?", "opts": [
		["If the price is below cost, every sale loses money. We picked a price that breaks even sooner and still brings customers.", true, "That’s a trade-off, well made."],
		["Lowest price always wins.", false, "That was Theo’s Rule 2."],
		["Price doesn’t matter.", false, "It changes profit and customers."]]}, "q-panel-price", "Pitch panel: pricing")
	await T.say("theo", ["Can I pitch too? New prices: $4 a sticker. I count the printer. Two helpers, two real jobs. And my profile is fixed.",
		"I learned all of that from %s." % T.player_name()])
	await T.say("mgr", ["Theo, your spot at the summer market is yours again. And I want every new stall to plan like this."])
	story(T.S).panel = 1
	T.save()
	await Kit.hero(T, {"who": "osei", "lines": ["From now on, every new market stall fills in one page before opening day: costs, break-even, risks and roles.",
		"It’s {name}’s plan. So it’s the {name} Plan."], "medal": "Pitch It medal", "kicker": "Pitch panel", "title": "The {name} Plan",
		"thanks": [["theo", "First week with real prices: I made money! Actual money!"]], "reply": ["Thanks! Count every cost. Then go sell."]})
	story(T.S).hero = 1
	ms(T.S).scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your venture to your My Plan wall", "plan_wall")
	var S: Dictionary = T.S
	var m := ms(S)
	var o := outcome(str(m.venture), m.days)
	await finish(T, bool(o.win))
	var x: Dictionary = V(S)
	await T.say("osei", ["Goal reached, and a plan named after you!" if o.win else "A plan named after you! Next time, reach your stall’s goal too. You can replay this chapter from the Menu.",
		"Your closet has a new Market stall apron, and your My Plan wall has a new page.",
		"Now do Step 4 of your project: apply for a role, and check your digital identity.",
		"Show your teacher your report: Menu, then Report for my teacher."])


# ── The My Plan page and the report ──
func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var k := str(m.get("venture", ""))
	if k == "":
		return ["Pitch It", "A venture plan."]
	var x: Dictionary = VENTURES[k]
	var o := outcome(k, m.days)
	return ["Pitch It", "%s: %s profit after costs over two market days. Careers it connects to: %s." % [str(x.name), Kit.fmt(int(o.profit)), str(x.careers)]]


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	if str(m.get("venture", "")) == "":
		return [{"title": "Pitch It", "text": "Not started yet."}]
	var k := str(m.venture)
	var x: Dictionary = VENTURES[k]
	var o := outcome(k, m.days)
	var head := [["Venture", str(x.name)]]
	if (m.days as Array).size() == 2:
		head.append(["Profit after costs", "%s (%s)" % [Kit.fmt(int(o.profit)), "goal reached" if o.win else "goal not reached"]])
	var out := [{"title": "Pitch It", "rows": head}]
	var rows := []
	for i in (m.days as Array).size():
		var d: Dictionary = m.days[i]
		rows.append(["Market Day %d" % (i + 1), "%s · %d served · %s · %s" % [Kit.fmt(int(x.prices[d.pi])), int(d.served),
			str(Kit.TIER_WORD.get(str(d.tier), "")), Kit.fmt(int(d.profit))]])
	if rows.size():
		out.append({"title": "Market days", "rows": rows})
	if S.typed.has("risks"):
		var rr: Dictionary = S.typed.risks
		out.append({"title": "Risks", "text": "%s. Managing one: %s" % [", ".join(rr.get("r", [])), str(rr.get("manage", ""))]})
	out.append({"title": "Theo’s Rules", "text": ("Solved: Theo pitched a real plan and got his market spot back, and the new-stall plan was named after them." if story(S).has("hero") else ("Found Theo’s Rules." if story(S).has("rules") else ("Collecting clues." if story(S).has("theo1") else "Not started.")))})
	return out


func items() -> Dictionary:
	var it: Dictionary = super.items()
	it.venture_card = {"name": "Venture card", "about": "Costs, prices and goal"}
	it.venture_notes = {"name": "Venture notes", "about": "Theo’s Rules"}
	it.pitch_it_medal = {"name": "Pitch It medal", "about": "Your plan"}
	return it


func bag(S: Dictionary) -> Array:
	var m := ms(S)
	var T = Engine.get_main_loop().root.get_node("Town")
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	var out := []
	if str(m.get("venture", "")) != "":
		var k := str(m.venture)
		var x: Dictionary = VENTURES[k]
		var tail := ""
		if not (m.days as Array).is_empty():
			tail = "\nProfit so far (after the %s): %s." % [str(x.fixedName).to_lower(), Kit.fmt(total_profit(k, m.days))]
		out.append({"name": "Venture card: " + str(x.name), "about": "Costs, prices and goal",
			"view": rich.call("%s\n%s (fixed, once): %s\n%s: %s\nPrices: %s\nGoal: %s profit after costs\nCareers: %s%s" % [
				str(x.name), str(x.fixedName), Kit.fmt(int(x.fixed)), str(x.varName), Kit.fmt(int(x.v)),
				" · ".join((x.prices as Array).map(func(p): return Kit.fmt(int(p)))), Kit.fmtW(int(x.target)), str(x.careers), tail])})
	if story(S).has("theo1"):
		out.append({"name": "Venture notes", "about": "Theo’s Rules", "view": rich.call("\n\n".join(_notes(S)))})
	if story(S).has("hero"):
		out.append({"name": "Pitch It medal", "about": "Your plan", "view": rich.call("Pitch It\nCosts, break-even, risks and roles.")})
	return out


func _notes(S: Dictionary) -> Array:
	var s := story(S)
	var li := []
	if s.has("theo1"): li.append("Theo: sells 40 stickers a week, but his bank account is always empty. “Business is easy money!”")
	if s.has("theo2"): li.append("Theo’s numbers: a $90 printer, $3.00 of vinyl per sticker, sold at $2.50. Every sale loses 50 cents, and the printer was never counted.")
	if s.has("rules"): li.append("Theo’s Rules: own it = no cost; cheapest wins; everyone does every job; posts are private. His helpers quit.")
	if s.has("profile"): li.append("Theo’s profile: a rude post about the market, an unprofessional email, his home address in public. Fixed, with an apology.")
	if s.has("hero"): li.append("The Plan: costs, break-even, risks and roles, for every new stall.")
	return li


# ── Idle talk (v1's lines) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	match pid:
		"osei": return "Count every cost. Then go sell." if done else "Your next goal is on the gold line at the top."
		"theo": return "Stickers are $4 now. I count the printer. I MAKE money!" if s.has("hero") else ("Profile fixed. Apology sent. Fingers crossed." if s.has("profile") else ("My rules sank me. All four of them." if s.has("rules") else ("Every sticker loses 50 cents. The more I sell, the more I lose." if s.has("theo2") else "Business is easy money!")))
		"mgr": return "Every stall needs a plan. Every one."
		"sam": return "Fixed costs: the part of the plan everyone forgets."
		"avery": return "Theo’s stickers are cool. Are they $4 now? Worth it."
		"grandpa": return "Worms were free. My time wasn’t."
		"okafor": return "Youth Ventures! Mr. Osei’s project is a good one."
		"jas": return "A cover letter for each job. That’s the trick."
		"rosa": return "Formal or informal, both kinds of learning count."
		"dev": return "Fixed ÷ (price − cost per item). That’s break-even."
		"librarian": return "About 18% of Canadians can hold a conversation in English and French."
		"worker": return "Count the cash box every day. Trust me."
		"vendor": return "The teen tables at the Saturday Market are my favourite."
		"table": return "The kitchen table. Good for business plans."
	return null


func use(thing: String, T) -> void:
	if thing == "table":
		await T.say("", "The kitchen table. Good for business plans.")
		return
	if thing == "stall":
		var m := ms(T.S)
		if str(m.get("venture", "")) == "":
			await T.say("", "An empty market table.")
		else:
			var x: Dictionary = V(T.S)
			var tail := ("Profit so far: %s." % Kit.fmt(total_profit(str(m.venture), m.days))) if not (m.days as Array).is_empty() else "Ready for market day."
			await T.say("", "Your %s stall. %s" % [str(x.name).to_lower(), tail])
		return
	await super.use(thing, T)


# ── Between lessons (v1's HELPS, GOSSIP and mail) ──
func helps() -> Array:
	return [
		{"id": "ex9-kind", "who": "avery", "after": 0, "pay": 600, "label": "Kinds of experiences", "ask": "I’m filling in a form about experiences. Can you sort these?"},
		{"id": "ex9-try", "who": "grandpa", "after": 0, "pay": 500, "label": "Experiences and choices", "ask": "Can I ask you something about trying things out?"},
		{"id": "ex9-be", "who": "dev", "after": 1, "pay": 1000, "label": "Break-even", "ask": "I want to sell something at the market. When do I break even?"},
		{"id": "ex9-biz", "who": "sam", "after": 1, "pay": 500, "label": "Small business questions", "ask": "Customer question about a small business. Can you answer?"},
		{"id": "ex9-learn", "who": "rosa", "after": 2, "pay": 800, "label": "Formal or informal learning", "ask": "I’m updating my résumé. Where did I learn these, formally or informally?"},
		{"id": "ex9-id", "who": "jas", "after": 3, "pay": 500, "label": "Applications and digital identity", "ask": "Can I ask you about applying for jobs?"},
		{"id": "ex9-rush", "who": "worker", "after": 1, "pay": 800, "label": "An extra Stall Rush", "ask": "My niece’s stall is swamped. Can you work the cash box for an hour?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"ex9-kind":
			var t := kind_task(seed)
			var items := []
			for i in t.size():
				items.append({"id": "i%d" % i, "text": t[i][0], "bin": t[i][1], "why": t[i][2]})
			var g: String = await Kit.sort(T, {"title": "Help Avery: what kind of experience?", "kind": "help-sort",
				"intro": "Volunteering, work-integrated learning, or entrepreneurship?", "bins": KINDS, "items": items})
			await T.say("avery", "RAP sounds amazing. Credits AND pay?")
			return g
		"ex9-try":
			var r: Dictionary = await T.ask("grandpa", BIZ_QS[2 - seed % 2 * 2], "help-try-%d" % seed, "Help: experiences and choices")
			return str(r.tier)
		"ex9-be":
			var t := be_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Dev: break-even", "key": "help-be-%d" % seed, "label": "Break-even",
				"intro": "Fixed cost: [b]%s[/b] (once). Cost per item: [b]%s[/b]. Price: [b]%s[/b]. (Sample.)" % [Kit.fmt(int(t.fixed)), Kit.fmt(int(t.v)), Kit.fmt(int(t.price))],
				"fields": [
					{"name": "Profit per item", "ans": int(t.each), "hint": "Price − cost per item."},
					{"name": "Break-even (items, round up)", "unit": "item", "ans": int(t.be) * 100, "alts": [roundi(float(t.fixed) / float(t.each) * 100.0)], "hint": "Fixed cost ÷ profit per item, then round up."}]})
			await T.say("dev", "%d sales to break even. Then it’s profit. Okay!" % int(t.be))
			return g
		"ex9-biz":
			var r: Dictionary = await T.ask("sam", BIZ_QS[seed % 2], "help-biz-%d" % seed, "Help: small business questions")
			return str(r.tier)
		"ex9-learn":
			var t := learn_task(seed)
			var items := []
			for i in t.size():
				items.append({"id": "i%d" % i, "text": t[i][0], "bin": t[i][1]})
			var g: String = await Kit.sort(T, {"title": "Help Rosa: formal or informal?", "kind": "help-sort",
				"intro": "[b]Formal[/b]: courses, training, certificates. [b]Informal[/b]: teaching yourself, learning from family, practice.",
				"bins": [{"id": "formal", "label": "Formal", "icon": "📜"}, {"id": "informal", "label": "Informal", "icon": "🏡"}], "items": items})
			await T.say("rosa", "Both kinds count on a résumé. Good.")
			return g
		"ex9-id":
			var r: Dictionary = await T.ask("jas", ID_QS[seed % ID_QS.size()], "help-id-%d" % seed, "Help: applications and digital identity")
			return str(r.tier)
		"ex9-rush":
			var model = load("res://games/pitchit/stall.gd").new()
			var t: String = await play_floor(T, model, 3, "osei", {"title": "Stall Rush: an extra market hour",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func gossip() -> Array:
	return [
		{"id": "g-pat-0", "who": "vendor", "after": -1, "lines": ["The teen tables at the Saturday Market are my favourite.", "Some do great. Some... learn things."]},
		{"id": "g-avery-0", "who": "avery", "after": -1, "lines": ["Theo runs a sticker table every Saturday.", "He says business is easy money. He looks tired, though."]},
		{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I sold worms to fishermen when I was 12.", "Worms were free. My time wasn’t. Took me a while to figure that out."]},
		{"id": "g-theo-1", "who": "theo", "after": 0, "lines": ["Sold 40 stickers today! I’m crushing it.", "Why is my bank account empty though?"]},
		{"id": "g-sam-1", "who": "sam", "after": 0, "lines": ["A business plan has three parts people forget: customers, risks and roles.", "And a fourth they forget even more: fixed costs."]},
		{"id": "g-theo-2", "who": "theo", "after": 1, "lines": ["My two helpers quit. They said nobody knew what their job was.", "I said: everyone does everything! They said: exactly."]},
		{"id": "g-osei-2", "who": "osei", "after": 1, "lines": ["RAP lets high school students start an apprenticeship for credits and pay.", "Sofia from the cabinet shop started that way."]},
		{"id": "g-lin-3", "who": "librarian", "after": 2, "lines": ["About 18% of Canadians can hold a conversation in English and French (2021).", "Our bilingual story time is always full."]},
		{"id": "g-pat-3", "who": "vendor", "after": 2, "lines": ["The market manager almost banned Theo from the summer market.", "Something about his posts online. Ouch."]},
		{"id": "g-theo-4", "who": "theo", "after": 3, "lines": ["New rules: count every cost, price for break-even, give everyone a real job, and think before I post.", "Also, stickers are $4 now. People still buy them!"]},
		{"id": "g-osei-4", "who": "osei", "after": 3, "lines": ["Every new market stall fills in the {name} Plan now. Costs, break-even, risks, roles.", "Three new teen stalls opened this month. All in the black!"]}]


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	match k:
		"kind":
			var t := kind_task(seed)
			var items := []
			for i in t.size():
				items.append({"id": "i%d" % i, "text": t[i][0], "bin": t[i][1], "why": t[i][2]})
			await T.say("", "A letter from Mr. Osei.")
			return await Kit.sort(T, {"title": "Town Mail", "kicker": "Mr. Osei", "intro": "“What kind of experience is each one?”", "bins": KINDS, "items": items})
		"be":
			var b := be_task(seed)
			await T.say("", "A letter from Mr. Osei.")
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Mr. Osei", "key": "mail-be-%d" % ch,
				"intro": "“Fixed cost %s, cost per item %s, price %s. Break-even?”" % [Kit.fmt(int(b.fixed)), Kit.fmt(int(b.v)), Kit.fmt(int(b.price))],
				"fields": [{"name": "Break-even (round up)", "unit": "item", "ans": int(b.be) * 100, "alts": [roundi(float(b.fixed) / float(b.each) * 100.0)], "hint": "Fixed ÷ (price − cost per item)."}]})
		"learn":
			var l := learn_task(seed)
			var items := []
			for i in l.size():
				items.append({"id": "i%d" % i, "text": l[i][0], "bin": l[i][1]})
			await T.say("", "A letter from Mr. Osei.")
			return await Kit.sort(T, {"title": "Town Mail", "kicker": "Mr. Osei", "intro": "“Formal or informal learning?”",
				"bins": [{"id": "formal", "label": "Formal", "icon": "📜"}, {"id": "informal", "label": "Informal", "icon": "🏡"}], "items": items})
	var q: Dictionary = ID_QS[seed % ID_QS.size()]
	await T.say("", "A letter from Mr. Osei. He has a question.")
	var r: Dictionary = await T.ask("osei", q, "mail-id-%d-%s" % [ch, str(q.id)], "Town Mail: " + str(q.label))
	return str(r.tier)
