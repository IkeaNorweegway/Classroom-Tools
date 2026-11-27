# Job Offer Showdown: The Bracket Myth — CEFL Grade 8 Income and Tax, LO 8-IT.
# The v1 mission (public/materials/cefl/town/missions/8-income-tax.js) on the v2 town. Four chapters, one after each
# project step: Tax brackets · Three ways to tax (progressive, flat, regressive) · Total compensation · Taxes and the
# social contract (decide). Sam, the bank teller, is finishing college and has two job offers. You advise him.
# Model: 2026 federal brackets (14% to $58,523; 20.5% to $117,045; 26%; 29%; 33%) and the basic personal credit
# ($2,303.28); 2026 Alberta (8% to $61,200; 10% to $154,259) and its credit ($1,821.52). Tax = bracket tax − the credit
# (income tax only, as in the workbook). Sam's offers: A $45,000 salary only; B $42,000 + $2,500 benefits + a 4% RRSP
# match. Goal: Sam takes your advice (at least 3 of 4 first-try answers). Bracket Blitz is a live floor
# (games/jobshowdown/blitz.gd); it counts right answers and never changes the goal.
# Side story, "The bracket myth": Mo turned down a raise because TaxZapper said it would cost him money → the app's
# screen taxes ALL his income at 20.5% → it also forgets the basic personal credit (Avery) and compares offers by
# salary only (Sam); Zane, who made it, thinks "find your bracket and multiply everything" → at the Tax Forum you prove
# each mistake and fix the app; Mo takes his raise, and the app's new slice view is named after you.
# Simplifications (v1's): income tax only (no CPP, EI or other credits); Alberta's top brackets are beyond this unit;
# benefit values are samples. Not in v2 yet: the Advisor's blazer for the closet.
extends "res://games/cefl_town/mission.gd"

const GameKit = preload("res://games/cefl_town/panelgames/g8inc.gd")


static func fmt(c) -> String:
	return Kit.fmt(c)


static func fmtW(c) -> String:
	return Kit.fmtW(c)


# ── Model (no nodes). Money in cents. ──
const FED := [[5852300, 0.14], [11704500, 0.205], [18144000, 0.26], [25848200, 0.29], [INF, 0.33]]
const FED_CREDIT := 230328
const AB := [[6120000, 0.08], [15425900, 0.10], [INF, 0.12]]
const AB_CREDIT := 182152


static func bracketTax(inc: int, br: Array) -> int:
	var t := 0
	var lo := 0.0
	var f := float(inc)
	for i in br.size():
		if f <= lo:
			break
		var top := minf(f, float(br[i][0]))
		t += roundi((top - lo) * float(br[i][1]))
		lo = float(br[i][0])
	return t


static func slices(inc: int, br: Array) -> Array:
	var out := []
	var lo := 0.0
	var f := float(inc)
	for i in br.size():
		if f <= lo:
			break
		var top := minf(f, float(br[i][0]))
		out.append({"from": int(lo), "to": int(top), "rate": float(br[i][1]), "tax": roundi((top - lo) * float(br[i][1]))})
		lo = float(br[i][0])
	return out


static func fedTax(inc: int) -> int:
	return maxi(0, bracketTax(inc, FED) - FED_CREDIT)


static func abTax(inc: int) -> int:
	return maxi(0, bracketTax(inc, AB) - AB_CREDIT)


static func incomeTax(inc: int) -> int:
	return fedTax(inc) + abTax(inc)


static func flatTax(inc: int, rate: float) -> int:
	return roundi(float(inc) * rate)


const OFFERS := {
	"A": {"salary": 4500000, "benefits": 0, "rrspPct": 0.0, "bonus": 0, "vacation": "2 weeks", "commute": "10 minutes", "up": "Low"},
	"B": {"salary": 4200000, "benefits": 250000, "rrspPct": 0.04, "bonus": 0, "vacation": "3 weeks", "commute": "45 minutes", "up": "Good (training program)"}
}


static func rrspOf(o: Dictionary) -> int:
	return roundi(float(o.salary) * float(o.rrspPct))


static func compOf(o: Dictionary) -> int:
	return int(o.salary) + int(o.benefits) + rrspOf(o) + int(o.bonus)


const MO := {"from": 5800000, "to": 6000000}


static func raiseGain(a: int, b: int) -> int:
	return (b - a) - (incomeTax(b) - incomeTax(a))


## TaxZapper: ALL income at the top bracket it reaches.
static func mythFed(inc: int) -> int:
	var rate := 0.14
	var f := float(inc)
	for i in FED.size():
		var lo := 0.0 if i == 0 else float(FED[i - 1][0])
		if f > lo:
			rate = float(FED[i][1])
	return roundi(float(inc) * rate) - FED_CREDIT


const AVERY_INC := 3000000
const BUDGET := {"total": 84, "health": 34.4, "edu": 10.8}

const SYSTEMS := [{"id": "prog", "label": "Progressive"}, {"id": "flat", "label": "Flat"}, {"id": "regr", "label": "Regressive"}]

const SYSTEM_ITEMS := [
	["Everyone pays 10% of their income", "flat", "The same share for everyone."],
	["Higher incomes are taxed at higher rates", "prog", "A bigger share from higher incomes."],
	["A tax that takes a bigger share of a low income than a high income", "regr", "A bigger share from lower incomes."],
	["Canada’s income tax brackets", "prog", "Higher slices are taxed at higher rates."],
	["A 5% sales tax on things people buy (GST)", "regr", "People who earn less spend more of their income, so it takes a bigger share of it."],
	["A 15% tax on every dollar of income, for everyone", "flat", "One rate for all."],
	["A fixed $500 fee that every adult pays", "regr", "The same dollars are a much bigger share of a small income."],
	["Rates of 0%, then 10%, then 20% as income goes up", "prog", "Rates rise with income."]
]

const POINTS_TO_WIN := 3

const MYTH_QS := [
	{"id": "raise", "label": "Does a raise ever cost money?", "text": "My raise moves me into a higher bracket. Will I take home less?", "opts": [
		["No. Only the dollars above the line are taxed at the higher rate. You keep most of the raise.", true, "So I keep the raise. Nice."],
		["Yes. All your income is taxed at the higher rate now.", false, "That’s the bracket myth. Only the slice above the line."],
		["Yes, so turn it down.", false, "Turning it down loses you money."]]},
	{"id": "twice", "label": "Twice the income, how much tax?", "text": "If someone earns twice as much as me, do they pay exactly twice as much tax?", "opts": [
		["More than twice, because more of their income is in higher brackets.", true, "Right. That’s what progressive means."],
		["Exactly twice.", false, "That would be a flat tax."],
		["Less than twice.", false, "With brackets, it’s more than twice."]]},
	{"id": "average", "label": "Average tax rate", "text": "I earn $70,000 and pay about $12,197 in income tax. Is my tax rate 20.5%?", "opts": [
		["No. 20.5% is only on the top slice. My average rate is about 17%.", true, "12,197 ÷ 70,000 ≈ 17.4%."],
		["Yes, 20.5% on everything.", false, "Only the top slice."],
		["It’s 14% on everything.", false, "The slice above $58,523 is taxed at 20.5%."]]}
]

const CONTRACT_QS := [
	{"id": "pool", "label": "The social contract", "text": "Why should I pay taxes for a hospital I might never use?", "opts": [
		["Everyone’s taxes pool together for things no one could pay for alone, and anyone can use them when they need to.", true, "Fair. I hope I never need it, but I’m glad it’s there."],
		["You shouldn’t. Only users should pay.", false, "Then a single emergency could cost more than most people have."],
		["Taxes go to the hospital owner.", false, "Public hospitals are paid for by everyone, together."]]},
	{"id": "stop", "label": "If people stopped paying", "text": "What could happen if many people stopped paying their taxes?", "opts": [
		["Schools, hospitals and roads would get less money, and services would get worse for everyone.", true, "Yeah. That’s the deal we all share."],
		["Nothing. The government has plenty.", false, "Services run on taxes."],
		["Taxes would go down.", false, "Services would shrink, or others would pay more."]]},
	{"id": "gstcredit", "label": "Why the GST credit", "text": "Why does Canada give a GST credit back to people with low incomes?", "opts": [
		["Because sales tax takes a bigger share of a low income, so the credit balances it out.", true, "Makes sense."],
		["To reward people for shopping.", false, "It’s about fairness, not shopping."],
		["Everyone gets the same credit.", false, "It’s for low incomes."]]}
]

const GST_Q := {"text": "Sam earns $20,000 and pays $750 GST. Taylor earns $200,000 and pays $3,000 GST. Why is GST regressive?", "opts": [
	["Sam’s $750 is 3.75% of his income. Taylor’s $3,000 is only 1.5% of hers. A bigger share of the lower income.", true, "Exactly. Same 5% on purchases, different share of income."],
	["Because Taylor pays more dollars.", false, "More dollars, but a smaller share of income."],
	["It isn’t. Everyone pays 5%.", false, "5% of what they buy. Compare it to what they earn."]]}

const GOSSIP := [
	{"id": "g-sam-0", "who": "sam", "after": -1, "lines": ["I finish college in May. Two companies want to hire me!", "Offer A pays $3,000 more. Easy choice. Right?"]},
	{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["In 1975 my boss offered me a raise. I said yes so fast I knocked over my coffee.", "Who turns down a raise?"]},
	{"id": "g-mo-1", "who": "worker", "after": 0, "lines": ["That TaxZapper app is everywhere. Bright yellow. Very fast.", "Fast isn’t the same as right. I’m learning that."]},
	{"id": "g-avery-1", "who": "avery", "after": 0, "lines": ["TaxZapper says I owe tax on my summer job. A lot.", "But my friend with the same job owes way less. Weird."]},
	{"id": "g-zane-2", "who": "zane", "after": 1, "lines": ["Taxes are SO simple. Find your bracket. Multiply. Done.", "Why does everyone keep emailing me?"]},
	{"id": "g-mayor-2", "who": "mayor", "after": 1, "lines": ["Council is holding a Tax Forum next month.", "People keep asking if raises cost money. Somebody needs to explain brackets."]},
	{"id": "g-sam-3", "who": "sam", "after": 2, "lines": ["TaxZapper says Offer A wins by $3,000.", "But Offer B has benefits and an RRSP match. Does the app even look at those?"]},
	{"id": "g-nurse-3", "who": "nurse", "after": 2, "lines": ["Taxes pay for this whole hospital. The beds, the scans, me.", "People don’t think about that until they need us."]},
	{"id": "g-mo-4", "who": "worker", "after": 3, "lines": ["I took the raise! $1,463.99 more a year, after tax.", "I’m buying the crew donuts. Slices, like the brackets."]},
	{"id": "g-zane-4", "who": "zane", "after": 3, "lines": ["TaxZapper 2.0 shows every slice now. The {name} Slice View.", "Downloads are up. Angry emails are down. Who knew math helps?"]},
	{"id": "g-sam-4", "who": "sam", "after": 3, "lines": ["I start my new job in June. I picked it with total compensation, not just salary.", "And yes, I still tell puns. Some things don’t change."]}
]

const BLITZ_PAY := 800


# ── The mission ──
func _init() -> void:
	id = "8-income-tax"
	title = "Job Offer Showdown: The Bracket Myth"
	unit_label = "CEFL Grade 8 · Income and Tax · Project: Job Offer Showdown"
	i_can = "I can calculate income tax with brackets, compare tax systems, and judge a job offer by after-tax pay and total compensation."
	blurb = "This is a model. Tax rates and credits are 2026 federal and Alberta figures; calculations show income tax only. Benefit values are samples. The people are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "okafor"
	guide_place = "the Job Centre"


func chapters() -> Array:
	return [
		{"name": "Tax brackets", "step": "Step 1", "moment": "Moment 1: tax brackets"},
		{"name": "Is the tax fair?", "step": "Step 2", "moment": "Moment 2: three ways to tax"},
		{"name": "Total compensation", "step": "Step 3", "moment": "Moment 3: total compensation"},
		{"name": "Decide", "step": "Step 4", "moment": "Moment 4: taxes and the social contract"}]


func init_state(m: Dictionary) -> void:
	m.merge({"blitzes": {}, "advice": {}, "scene": "", "offer_pick": "", "fair_pick": ""})


var _patched := false


func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if str(p.k) == "desk":
				p.id = "table"
				p.label = "Kitchen table"
	return m


const ZANE_LOOK := {"skin": 2, "hair": "#d9b46a", "hair_style": 0, "shirt": "#e8c23a", "pants": "#2f3a5c"}


func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.zane = {"name": "Zane", "role": "Made TaxZapper", "map": "library", "x": 2, "y": 4, "dir": "right", "look": ZANE_LOOK}
	return out


const FORUM := {"worker": [2, 4, "right"], "avery": [1, 3, "right"], "sam": [6, 4, "left"], "zane": [7, 3, "left"]}


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "forum" and FORUM.has(pid):
		var f: Array = FORUM[pid]
		return {"map": "townhall", "x": f[0], "y": f[1], "dir": f[2]}
	if pid == "zane":
		return {"map": "library", "x": 2, "y": 4, "dir": "right"} if s.has("zane") else null
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"zane": 1}}}, {"ms": {"scene": "forum", "story": {"zane": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Offer A", "value": fmtW(OFFERS["A"].salary)}, {"label": "Offer B", "value": fmtW(OFFERS["B"].salary)}]
	if m.get("advice") is Dictionary and not (m.advice as Dictionary).is_empty():
		out.append({"label": "Sam", "value": "%d / 4" % int(m.advice.got), "title": "3 good answers and Sam takes your advice"})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "hunch", "brackets", "sam", "end1", "gate:1",
		"chapter:1", "systems", "flat", "zap", "end2", "gate:2",
		"chapter:2", "priya", "samcomp", "comparer", "blitz3", "gate:3",
		"chapter:3", "contract", "decide", "advise", "forum", "finale"]


# ── Small formatting helpers ──
static func _rate_pct(rate: float) -> String:
	var r := roundi(rate * 1000)
	if r % 10 == 0:
		return "%d%%" % (r / 10)
	return "%.1f%%" % (r / 10.0)


static func _pct_text(c: int) -> String:
	var v := float(c) / 100.0
	if v == floor(v):
		return "%d%%" % int(v)
	var s := "%.2f" % v
	s = s.rstrip("0").rstrip(".")
	return s + "%"


# ── The tax card and the offer sheet (the v1 reference panels) ──
func _tax_card(T, body: VBoxContainer) -> void:
	body.add_child(T.ui.label("2026 federal", "Strong"))
	body.add_child(T.ui.rich("14% on the first $58,523 · 20.5% on the next slice, to $117,045 · then 26%, 29%, 33%.\nBasic personal credit: 14% × $16,452 = [b]$2,303.28[/b] off."))
	body.add_child(T.ui.label("2026 Alberta", "Strong"))
	body.add_child(T.ui.rich("8% on the first $61,200 · 10% on the next slice, to $154,259.\nBasic personal credit: 8% × $22,769 = [b]$1,821.52[/b] off."))
	body.add_child(T.ui.label("Tax = (each slice × its rate, added up) − the credit. Income tax only.", "Muted"))


func _offers_table(T, body: VBoxContainer) -> void:
	var A: Dictionary = OFFERS["A"]
	var B: Dictionary = OFFERS["B"]
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 6)
	grid.add_child(T.ui.label("", "Strong"))
	grid.add_child(T.ui.label("Offer A", "Strong"))
	grid.add_child(T.ui.label("Offer B", "Strong"))
	var rows := [["Salary", fmtW(int(A.salary)), fmtW(int(B.salary))],
		["Health and dental benefits", "none", "worth " + fmtW(int(B.benefits)) + " a year"],
		["RRSP match", "none", "employer adds 4% of salary"],
		["Vacation", str(A.vacation), str(B.vacation)],
		["Commute", str(A.commute), str(B.commute)],
		["Chance to move up", str(A.up), str(B.up)]]
	for r in rows:
		for c in r:
			grid.add_child(T.ui.label(str(c)))
	body.add_child(grid)
	body.add_child(T.ui.label("Benefit values are samples.", "Muted"))


func _slice_table(T, body: VBoxContainer, inc: int, br: Array, credit: int) -> void:
	var s := slices(inc, br)
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 6)
	for h in ["Slice", "Rate", "Tax"]:
		grid.add_child(T.ui.label(str(h), "Strong"))
	for x in s:
		grid.add_child(T.ui.label(fmtW(int(x.from)) + " to " + fmtW(int(x.to))))
		grid.add_child(T.ui.label(_rate_pct(float(x.rate))))
		grid.add_child(T.ui.label(fmt(int(x.tax))))
	grid.add_child(T.ui.label("Credit"))
	grid.add_child(T.ui.label(""))
	grid.add_child(T.ui.label("−" + fmt(credit)))
	body.add_child(grid)


func _mini_doc(T, body: VBoxContainer, rows: Array) -> void:
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 4)
	for r in rows:
		grid.add_child(T.ui.label(str(r[0]), "Muted"))
		grid.add_child(T.ui.label(str(r[1]), "Muted"))
		var v: Label = T.ui.label(str(r[2]), "Strong")
		if str(r[3]) == "ded":
			Kit.col(v, Kit.UI.BAD)
		elif str(r[3]) == "net":
			Kit.col(v, Kit.UI.GOOD)
		grid.add_child(v)
	body.add_child(grid)


# ── The help tasks' model (v1's HELP block, ported 1:1) ──
static func _pick_n(r: Dictionary, a: Array, n: int) -> Array:
	var b := a.duplicate()
	var out := []
	while out.size() < n and not b.is_empty():
		var i := int(GameKit.gkRnd(r) * b.size()) % b.size()
		out.append(b[i])
		b.remove_at(i)
	return out


static func incomeTask(seed: int, lo: int, hi: int) -> int:
	var rr := GameKit.gkRng(seed * 13 + 1)
	GameKit.gkRnd(rr)
	return int(floor(float(lo) + GameKit.gkRnd(rr) * float(hi - lo) / 1000.0) * 1000.0) * 100


static func compTask(seed: int) -> Dictionary:
	var rr := GameKit.gkRng(seed * 17 + 3)
	GameKit.gkRnd(rr)
	var sal := (38 + int(floor(GameKit.gkRnd(rr) * 15.0))) * 100000
	var ben: int = [0, 150000, 200000, 250000, 300000][int(floor(GameKit.gkRnd(rr) * 5.0)) % 5]
	var rrsp: float = [0.0, 0.03, 0.04, 0.05][int(floor(GameKit.gkRnd(rr) * 4.0)) % 4]
	var bon: int = [0, 50000, 100000, 200000][int(floor(GameKit.gkRnd(rr) * 4.0)) % 4]
	return {"salary": sal, "benefits": ben, "rrspPct": rrsp, "bonus": bon}


static func systemTask(seed: int) -> Array:
	var rr := GameKit.gkRng(seed * 19 + 5)
	GameKit.gkRnd(rr)
	var out := []
	for k in ["prog", "flat", "regr"]:
		var pool := []
		for x in SYSTEM_ITEMS:
			if str(x[1]) == k:
				pool.append(x)
		out.append_array(_pick_n(rr, pool, 1))
	var rest := []
	for x in SYSTEM_ITEMS:
		if not out.has(x):
			rest.append(x)
	out.append_array(_pick_n(rr, rest, 1))
	return _pick_n(rr, out, 4)


static func mailKind(seed: int, last: int) -> String:
	var k := ["fed"]
	if last >= 1:
		k.append_array(["flat", "system"])
	if last >= 2:
		k.append("comp")
	if last >= 3:
		k.append("contract")
	var rr := GameKit.gkRng(seed * 7 + 3)
	return str(k[int(GameKit.gkRnd(rr) * k.size()) % k.size()])


func _sort_items(list: Array) -> Array:
	var out := []
	for i in list.size():
		out.append({"id": "i%d" % i, "text": str(list[i][0]), "bin": str(list[i][1]), "why": str(list[i][2])})
	return out


func _fed_fields(inc: int, k: String) -> Array:
	var out := []
	var s := slices(inc, FED)
	for i in s.size():
		var x: Dictionary = s[i]
		out.append({"k": "%ss%d" % [k, i], "name": "Federal: %s at %s" % [fmtW(int(x.to) - int(x.from)), _rate_pct(float(x.rate))], "ans": int(x.tax), "hint": "%s × %s." % [str(x.rate), fmtW(int(x.to) - int(x.from))]})
	out.append({"k": k + "f", "name": "Federal tax", "sub": "slices added, minus $2,303.28", "ans": fedTax(inc), "hint": "Add the slices, then subtract $2,303.28.", "net": true})
	return out


# ── Bracket Blitz ──
static func _dollars(n: int) -> String:
	var s := str(n)
	var out := ""
	var c := 0
	for i in range(s.length() - 1, -1, -1):
		out = s[i] + out
		c += 1
		if c % 3 == 0 and i > 0:
			out = "," + out
	return "$" + out


static func _pick(r: Dictionary, a: Array):
	return a[int(GameKit.gkRnd(r) * a.size()) % a.size()]


static func _shuffle(r: Dictionary, a: Array) -> Array:
	var out := a.duplicate()
	for i in range(out.size() - 1, 0, -1):
		var j := int(GameKit.gkRnd(r) * (i + 1))
		if j > i:
			j = i
		var t = out[i]
		out[i] = out[j]
		out[j] = t
	return out


static func _blitz_make(r: Dictionary) -> Dictionary:
	var labels := {"prog": "Progressive", "flat": "Flat", "regr": "Regressive"}
	var qs := [
		func(): return {"q": "Federal tax: the first $58,523 is taxed at…", "r": "14%", "w": ["20.5%", "8%"]},
		func(): return {"q": "Alberta tax: the first $61,200 is taxed at…", "r": "8%", "w": ["10%", "14%"]},
		func():
			var x: int = _pick(r, [60000, 62000, 65000, 70000])
			return {"q": "Income " + _dollars(x) + ". Which part is taxed at 20.5% (federal)?", "r": "Only the " + _dollars(x - 58523) + " above $58,523", "w": ["All " + _dollars(x), "None of it"]},
		func():
			var x: int = _pick(r, [20000, 30000, 40000, 50000])
			var t: float = _pick(r, [0.1, 0.15])
			return {"q": "A flat %d%% tax on %s is…" % [roundi(t * 100.0), _dollars(x)], "r": _dollars(roundi(x * t)), "w": [_dollars(roundi(x * t * 2.0)), _dollars(roundi(x * t / 2.0))]},
		func():
			var s: Array = _pick(r, SYSTEM_ITEMS)
			var right: String = labels[s[1]]
			var wrongs := []
			for kk in ["prog", "flat", "regr"]:
				if labels[kk] != right:
					wrongs.append(labels[kk])
			return {"q": "“" + str(s[0]) + "”: which system?", "r": right, "w": wrongs},
		func():
			var s: int = _pick(r, [40000, 45000, 50000])
			var b: int = _pick(r, [1500, 2500, 3000])
			var bo: int = _pick(r, [0, 1000, 2000])
			return {"q": _dollars(s) + " salary + " + _dollars(b) + " benefits + " + _dollars(bo) + " bonus = total compensation?", "r": _dollars(s + b + bo), "w": [_dollars(s), _dollars(s + b + bo + 1000)]},
		func():
			var s: int = _pick(r, [40000, 45000, 50000])
			var p: int = _pick(r, [3, 4, 5])
			return {"q": "A %d%% RRSP match on a %s salary is…" % [p, _dollars(s)], "r": _dollars(int(s * p / 100)), "w": [_dollars(s * p / 10), _dollars(p * 100)]},
		func(): return {"q": "A raise moves you into a higher bracket. Your take-home pay…", "r": "Goes up", "w": ["Goes down", "Stays the same"]},
		func(): return {"q": "Everyone gets a basic personal credit. It means…", "r": "Some income is tax-free", "w": ["Rich people pay no tax", "Tax doubles"]}
	]
	var x: Dictionary = qs[int(GameKit.gkRnd(r) * qs.size()) % qs.size()].call()
	var opts := [x.r]
	opts.append_array((x.w as Array).slice(0, 2))
	opts = _shuffle(r, opts)
	return {"q": x.q, "opts": opts, "ans": opts.find(x.r), "why": ""}


func _blitz(T, S: Dictionary, key: String, n: int) -> String:
	var m := ms(S)
	if not (m.blitzes as Dictionary).has(key):
		var model = load("res://games/jobshowdown/blitz.gd").new()
		var tier: String = await play_floor(T, model, 1, "okafor", {"title": "Bracket Blitz: the Tax Forum",
			"stakes": "It never changes Sam’s decision. Skipping is okay."})
		var score := int(last_floor.get("good", 0)) if tier != "skip" else 0
		m.blitzes[key] = {"tier": tier, "score": score}
		T.log_line("Bracket Blitz (Chapter 3): %s, %d right." % [Kit.TIER_WORD.get(tier, tier), score])
		T.save()
	var t := str(m.blitzes[key].tier)
	var line := "Another time!"
	if t == "great":
		line = "Big play! You’d make a great tax volunteer."
	elif t == "ok":
		line = "Nice round!"
	elif t == "poor":
		line = "Brackets trip up adults too. Practise the slices."
	await T.say("okafor", line)
	return t


# ── A percentage answer (v1's api.calc with fmt: pFmt and alts) ──
func _pct_calc(T, o: Dictionary) -> String:
	var st := {"tries": 0, "tier": "", "finished": false, "e": null, "check": null, "go": null}
	var maxt: int = Kit.max_tries(T)
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		var foot: HFlowContainer = p.foot
		if str(o.get("intro", "")) != "":
			body.add_child(T.ui.rich(str(o.intro)))
		body.add_child(T.ui.label(str(o.get("name", "")), "Strong"))
		if o.has("sub"):
			body.add_child(T.ui.label(str(o.sub), "Muted"))
		var row: HBoxContainer = T.ui.hbox(8)
		var e: LineEdit = LineEdit.new()
		e.custom_minimum_size = Vector2(150, 44)
		e.placeholder_text = "…%"
		row.add_child(e)
		row.add_child(T.ui.label("%", "Strong"))
		body.add_child(row)
		var fb: Label = T.ui.label("", "Strong")
		body.add_child(fb)
		var check: Button = T.ui.button("Check", true)
		var go: Button = T.ui.button("Continue", true)
		go.visible = false
		foot.add_child(check)
		foot.add_child(go)
		st.e = e
		st.check = check
		st.go = go
		var check_fn := func() -> void:
			var txt := str(e.text).replace("%", "").strip_edges()
			if not txt.is_valid_float():
				fb.text = "Type a number first, like 13."
				Kit.col(fb, Kit.UI.BAD)
				return
			var v: int = int(round(txt.to_float() * 100.0))
			var ans: int = int(o.get("ans", 0))
			var ok: bool = absi(v - ans) <= 2
			for a in o.get("alts", []):
				if absi(v - int(a)) <= 2:
					ok = true
			st.tries = int(st.tries) + 1
			if ok or int(st.tries) >= maxt:
				st.finished = true
				var g := "later"
				if ok:
					g = "first" if int(st.tries) == 1 else "second"
				st.tier = g
				if o.has("key"):
					T.record(str(o.key), str(o.get("label", o.title)), g)
				check.visible = false
				go.visible = true
				var shown := str(o.get("fmt_text", _pct_text(ans)))
				fb.text = ("Right: " if ok else "The answer is ") + shown + "."
				Kit.col(fb, Kit.UI.GOOD if ok else Kit.UI.MUTED)
				if not ok:
					e.text = shown.replace("%", "")
				go.call_deferred("grab_focus")
			else:
				fb.text = "Not yet. " + str(o.get("hint", "Try again."))
				Kit.col(fb, Kit.UI.BAD)
		check.pressed.connect(check_fn)
		go.pressed.connect(func(): done.call(str(st.tier)))
	var solve := func(how: String) -> void:
		if st.get("check") == null:
			return
		if bool(st.get("finished", false)) and (st.go as Button).visible:
			(st.go as Button).pressed.emit()
			return
		var ans: int = int(o.get("ans", 0))
		var v := ans
		if how == "wrong":
			v = ans + 1500
		elif how == "second" and int(st.tries) == 0:
			v = ans + 1500
		(st.e as LineEdit).text = _pct_text(v)
		(st.check as Button).pressed.emit()
		if bool(st.get("finished", false)) and (st.go as Button).visible:
			(st.go as Button).pressed.emit()
	await T.box(str(o.get("kind", "calc")), str(o.get("title", "Type the answer")), build, solve, str(o.get("kicker", "")), true)
	return str(st.get("tier", "later"))


# ── Chapter 1: tax brackets; Mo's hunch; tax Sam's offers ──
func meet(T) -> void:
	await quest(T, "Go to the Job Centre and see Ms. Okafor", "okafor")
	await T.say("okafor", ["Hey, hey! You know Sam from the bank? He’s finishing college, and two employers want to hire him!", "Offer A: $45,000 a year. Offer B: $42,000 a year. Sam says, “Easy. Offer A pays $3,000 more.”"])
	var i: int = await T.choose("okafor", "Is Sam right?", ["Yes, A pays more", "Not sure yet", "No, there’s more to it"])
	T.S.typed["entry"] = {"prompt": "Is Sam right?", "text": ["Yes, A pays more", "Not sure yet", "No, there’s more to it"][i]}
	T.toast("Added to your Bag: Sam’s two offers")
	await T.say("okafor", ["Keep that answer. You’ll check it at the end.", "First, taxes. Let’s see what Sam really takes home from each offer."])


func hunch(T) -> void:
	await quest(T, "Mo is outside the Job Centre, staring at his phone", "worker")
	await T.say("worker", ["My boss offered me a raise. $58,000 to $60,000.", "But TaxZapper says $60,000 puts me in the 20.5% bracket, so ALL my income gets taxed more. It says I’d lose money!", "So I said no thanks. That’s right... right?"])
	await T.say("you", ["I don’t know how brackets work yet. Ms. Okafor is about to teach me.", "Don’t sign anything else yet. I’ll keep notes."])
	story(T.S)["mo1"] = 1
	T.toast("Added to your Bag: Tax notes")
	T.refresh()


func brackets(T) -> void:
	await quest(T, "Learn tax brackets with Ms. Okafor", "okafor")
	await T.say("okafor", ["Canada taxes income in brackets: slices taxed at different rates. In 2026, the first $58,523 is taxed at 14% federally. The next slice, up to $117,045, at 20.5%.", "Then everyone subtracts a credit for the tax-free basic personal amount: $2,303.28.", "Someone earning $70,000: 14% of $58,523 is $8,193.22. 20.5% of the other $11,477 is $2,352.79. Add, then subtract the credit: $8,242.73."])
	var fields := [{"name": "Federal tax on $50,000", "sub": "all in the first bracket, minus the credit", "ans": fedTax(5000000), "hint": "0.14 × $50,000 − $2,303.28."}]
	for f in _fed_fields(9000000, "b"):
		f.name = str(f.name).replace("Federal:", "$90,000:")
		if f.get("net", false):
			f.name = "Federal tax on $90,000"
		fields.append(f)
	var g: String = await Kit.calc2(T, {"title": "Federal tax with brackets", "key": "q-fed", "label": "Federal tax with brackets ($50,000 and $90,000)", "show": func(body): _tax_card(T, body), "intro": "Two people: one earns [b]$50,000[/b], one earns [b]$90,000[/b].", "fields": fields})
	T.record("q-fed", "Federal tax with brackets ($50,000 and $90,000)", g)


func sam(T) -> void:
	await quest(T, "Go to the bank and tax Sam’s two offers", "sam")
	await T.say("sam", ["You’re doing my taxes? I’d tell you a joke about income tax, but it’s too taxing.", "Here are my offers."])
	var A: Dictionary = OFFERS["A"]
	var B: Dictionary = OFFERS["B"]
	var af := fedTax(int(A.salary))
	var aa := abTax(int(A.salary))
	var bf := fedTax(int(B.salary))
	var ba := abTax(int(B.salary))
	var fields := [
		{"name": "Offer A ($45,000): federal tax", "ans": af, "hint": "0.14 × $45,000 − $2,303.28."},
		{"name": "Offer A: Alberta tax", "ans": aa, "hint": "0.08 × $45,000 − $1,821.52."},
		{"name": "Offer A: salary after income tax", "ans": int(A.salary) - incomeTax(int(A.salary)), "hint": "$45,000 − both taxes.", "net": true},
		{"name": "Offer B ($42,000): federal tax", "ans": bf, "hint": "0.14 × $42,000 − $2,303.28."},
		{"name": "Offer B: Alberta tax", "ans": ba, "hint": "0.08 × $42,000 − $1,821.52."},
		{"name": "Offer B: salary after income tax", "ans": int(B.salary) - incomeTax(int(B.salary)), "hint": "$42,000 − both taxes.", "net": true}]
	var g: String = await Kit.calc2(T, {"title": "Tax Sam’s two offers", "key": "q-samtax", "label": "Tax on Sam’s two offers", "show": func(body): _tax_card(T, body), "intro": "Both salaries are in the first federal bracket (14%) and the first Alberta bracket (8%).", "fields": fields})
	T.record("q-samtax", "Tax on Sam’s two offers", g)
	await T.say("sam", ["So after tax, A is " + fmt(int(A.salary) - incomeTax(int(A.salary))) + " and B is " + fmt(int(B.salary) - incomeTax(int(B.salary))) + ".", "A still looks bigger. But Ms. Okafor says that’s not the whole story."])


func end1(T) -> void:
	await quest(T, "Tell Ms. Okafor about Mo’s raise", "okafor")
	await T.ask("okafor", MYTH_QS[0], "q-myth", "Does a raise into a higher bracket cost money?")
	await T.say("okafor", ["Only part of Mo’s raise is above the line. Keep that in your notes!", "Now do Step 1 of your project: tax both offers.", "Next time: is the tax fair? Three ways to tax."])
	story(T.S)["mo1b"] = 1


# ── Chapter 2: three ways to tax; TaxZapper's screen ──
func systems(T) -> void:
	await quest(T, "Ms. Okafor wants to talk about fairness", "okafor")
	await T.say("okafor", ["A progressive tax takes a bigger share from people who earn more. A flat tax takes the same share from everyone.", "A regressive tax ends up taking a bigger share from people who earn less. Like GST, the 5% sales tax."])
	await T.ask("okafor", GST_Q, "q-gst", "Why GST is regressive")
	await Kit.sort(T, {"title": "Progressive, flat or regressive?", "kind": "systems", "intro": "Sort each tax.", "bins": SYSTEMS, "items": _sort_items((SYSTEM_ITEMS as Array).slice(0, 6)), "key": "q-systems", "label": "Progressive, flat or regressive"})


func flat(T) -> void:
	var A: Dictionary = OFFERS["A"]
	var B: Dictionary = OFFERS["B"]
	var g: String = await Kit.calc2(T, {"title": "What if Canada had a 15% flat tax?", "key": "q-flat", "label": "A 15% flat tax on Sam’s offers", "intro": "Under a [b]15% flat tax[/b], everyone pays 15% of their income. Compare with the real system from Chapter 1.", "fields": [
		{"name": "Offer A ($45,000): flat tax", "ans": flatTax(int(A.salary), 0.15), "hint": "0.15 × $45,000."},
		{"name": "Offer B ($42,000): flat tax", "ans": flatTax(int(B.salary), 0.15), "hint": "0.15 × $42,000."}]})
	T.record("q-flat", "A 15% flat tax on Sam’s offers", g)
	await T.say("okafor", ["Under the real system, Sam pays " + fmt(incomeTax(int(A.salary))) + " on Offer A. Under a flat 15%, he’d pay $6,750. The basic personal credit makes a big difference at his income."])
	var opts := []
	for s in SYSTEMS:
		opts.append({"k": str(s.id), "title": str(s.label)})
	var res: Dictionary = await Kit.pick(T, {"id": "fair", "title": "Which system is fairest?", "kind": "pickfair", "intro": "There’s no wrong answer. You need a reason and a trade-off.", "options": opts, "reason": "Why is it fairest?", "tradeoff": "The trade-off (what someone gives up with this system):"})
	ms(T.S)["fair_pick"] = str(res.get("pick", ""))


func zap(T) -> void:
	await quest(T, "Mo wants you to look at TaxZapper", "worker")
	await T.say("worker", ["Here’s what TaxZapper showed me for $60,000. Can you check it?"])
	var right := fedTax(int(MO.to))
	var wrong := mythFed(int(MO.to))
	var o := {"title": "TaxZapper: federal tax on $60,000", "name": "zapscreen", "story": true, "key": "story-zap", "label": "TaxZapper’s screen: find the mistake",
		"intro": "TaxZapper’s federal tax screen for Mo’s $60,000 raise.", "ref": func(body): _tax_card(T, body), "refLabel": "Show the 2026 tax card",
		"head": "TaxZapper — Mo · $60,000",
		"rows": [
			{"k": "inc", "name": "Income", "val": fmt(int(MO.to))},
			{"k": "rate", "name": "Your bracket", "sub": "$58,523 to $117,045", "val": "20.5%"},
			{"k": "tax", "name": "Bracket tax", "sub": "TaxZapper: 20.5% × $60,000", "val": fmt(roundi(int(MO.to) * 0.205)), "tone": "ded"},
			{"k": "cr", "name": "Basic personal credit", "val": "−$2,303.28", "tone": "ded"},
			{"k": "fed", "name": "Federal tax", "val": fmt(wrong), "tone": "net"}],
		"root": "tax", "follows": {"fed": true},
		"explain": {"inc": "That’s Mo’s new salary.", "rate": "$60,000 does reach the 20.5% bracket. But only for part of it.", "cr": "That’s the right credit."},
		"signLabel": "It’s all right", "disputeLabel": "This line is wrong",
		"rightLine": func(_root): return "Caught it! Only the $1,477 above $58,523 is taxed at 20.5%. The rest is taxed at 14%. Federal tax is really " + fmt(right) + ", not " + fmt(wrong) + ".",
		"gentleHint": "Which slices are taxed at which rates?"}
	await Kit.check(T, o)
	var g: String = await Kit.calc2(T, {"title": "Mo’s raise: the real numbers", "key": "q-moraise", "label": "Mo’s raise: extra tax and what he keeps", "show": func(body): _tax_card(T, body), "intro": "Total income tax (federal + Alberta): [b]%s[/b] on $58,000 and [b]%s[/b] on $60,000." % [fmt(incomeTax(int(MO.from))), fmt(incomeTax(int(MO.to)))], "fields": [
		{"name": "Extra tax from the raise", "ans": incomeTax(int(MO.to)) - incomeTax(int(MO.from)), "hint": fmt(incomeTax(int(MO.to))) + " − " + fmt(incomeTax(int(MO.from))) + "."},
		{"name": "How much of the $2,000 raise Mo keeps", "ans": raiseGain(int(MO.from), int(MO.to)), "hint": "$2,000 − the extra tax.", "net": true}]})
	T.record("q-moraise", "Mo’s raise: extra tax and what he keeps", g)
	await T.say("worker", ["I KEEP " + fmt(raiseGain(int(MO.from), int(MO.to))) + "? And I said no to that?", "I’m calling my boss tomorrow."])
	story(T.S)["zap"] = 1
	T.toast("Added to your Tax notes: TaxZapper’s mistake")
	T.save()


func end2(T) -> void:
	await quest(T, "Tell Ms. Okafor about TaxZapper", "okafor")
	await T.say("okafor", ["An app that taxes the whole cake instead of the slices. Yikes. How many people use it?", "Now do Step 2 of your project: which tax system is fairest?", "Next time: total compensation. Salary isn’t the whole offer."])


# ── Chapter 3: total compensation; the Offer Comparer ──
func priya(T) -> void:
	await quest(T, "Ms. Okafor has an example about job offers", "okafor")
	await T.say("okafor", ["Priya has two offers. Offer A: $52,000. Offer B: $48,000, plus $3,000 health and dental, a $2,000 bonus, and the employer adds 3% of salary to an RRSP.", "Total compensation is salary plus everything else the employer gives."])
	var g: String = await Kit.calc2(T, {"title": "Priya’s Offer B", "key": "q-priya", "label": "Total compensation (Priya’s Offer B)", "intro": "$48,000 salary + $3,000 benefits + $2,000 bonus + 3% RRSP match. (Sample amounts.)", "fields": [
		{"name": "RRSP match", "ans": 144000, "hint": "0.03 × $48,000."},
		{"name": "Total compensation for Offer B", "ans": 5444000, "hint": "$48,000 + $3,000 + $2,000 + the match."}]})
	T.record("q-priya", "Total compensation (Priya’s Offer B)", g)


func samcomp(T) -> void:
	await quest(T, "Work out Sam’s total compensation at the bank", "sam")
	var A: Dictionary = OFFERS["A"]
	var B: Dictionary = OFFERS["B"]
	var g: String = await Kit.calc2(T, {"title": "Sam’s total compensation", "key": "q-samcomp", "label": "Total compensation for Sam’s offers", "show": func(body): _offers_table(T, body), "intro": "Use the offer sheet.", "fields": [
		{"name": "Offer A: total compensation", "ans": compOf(A), "hint": "Salary only: nothing else."},
		{"name": "Offer B: RRSP match (4% of $42,000)", "ans": rrspOf(B), "hint": "0.04 × $42,000."},
		{"name": "Offer B: total compensation", "ans": compOf(B), "hint": "$42,000 + $2,500 + the match.", "net": true}]})
	T.record("q-samcomp", "Total compensation for Sam’s offers", g)
	await T.say("sam", ["Wait. Offer B is worth " + fmt(compOf(B) - compOf(A)) + " MORE in total? Even with a lower salary?", "But TaxZapper’s Offer Comparer said A wins by $3,000..."])
	await Kit.chips(T, {"id": "factors", "title": "Non-money factors for Sam", "intro": "Money isn’t everything. Which factors matter most to Sam? (He wants to grow, and hates long bus rides.)", "groups": [{"k": "f", "label": "Factors that matter most", "min": 2, "max": 3, "opts": [{"k": "vac", "label": "Vacation"}, {"k": "commute", "label": "Commute"}, {"k": "up", "label": "Chance to move up"}, {"k": "team", "label": "The team"}, {"k": "hours", "label": "Hours"}]}], "save": "Save"})


func comparer(T) -> void:
	await T.say("sam", "Here’s what TaxZapper’s Offer Comparer showed me.")
	await Kit.inspect(T, {"title": "TaxZapper Offer Comparer", "name": "comparer", "story": true, "key": "story-comparer", "label": "The Offer Comparer: what it leaves out",
		"find": "Find the 3 things the comparer leaves out or gets wrong", "cols": 3, "ref": func(body): _offers_table(T, body), "refLabel": "Show Sam’s offers",
		"intro": "Tap everything that makes the comparer’s answer wrong or incomplete.",
		"spots": [
			{"id": "ben", "label": "Benefits: “not counted”", "bad": true, "why": "Benefits worth $2,500 are real compensation.", "hint": "What else does Offer B give?"},
			{"id": "rrsp", "label": "RRSP match: “not counted”", "bad": true, "why": "A 4% match is money the employer adds."},
			{"id": "win", "label": "“WINNER: Offer A, by $3,000”", "bad": true, "why": "By total compensation, Offer B is worth more."},
			{"id": "sal", "label": "Salary A $45,000, Salary B $42,000", "fine": "Those salaries are right. They’re just not the whole offer."},
			{"id": "logo", "label": "“TaxZapper: taxes in a flash!”", "fine": "Just a slogan. Annoying, but not wrong."},
			{"id": "date", "label": "“Updated for 2026”", "fine": "The dates are fine."}]})
	await quest(T, "Avery has a TaxZapper problem too", "avery")
	await T.say("avery", ["TaxZapper says my tax on $30,000 is " + fmt(bracketTax(AVERY_INC, FED) + bracketTax(AVERY_INC, AB)) + ". My friend with the same pay owes way less!"])
	var aq := {"text": "What did TaxZapper forget?", "opts": [
		["The basic personal credits: $2,303.28 federal and $1,821.52 Alberta.", true, "So it should be " + fmt(incomeTax(AVERY_INC)) + ". Phew."],
		["Nothing. That’s right.", false, "Check: bracket tax minus the credits."],
		["It used the wrong year.", false, "The rates were right. Something else is missing."]]}
	await T.ask("avery", aq, "story-avery", "Avery: what TaxZapper forgot")
	story(T.S)["zane"] = 1
	T.refresh()
	await quest(T, "Find Zane, who made TaxZapper, at the library", "zane")
	await T.say("zane", ["TaxZapper! My app! Fast and simple. You find your bracket, and multiply everything by it. Then compare salaries. Done!", "People keep emailing me “it’s wrong.” Wrong how?"])
	await T.say("you", ["I’ll show you. At the Tax Forum."])
	story(T.S)["comparer"] = 1
	T.toast("Added to your Tax notes: three mistakes")
	T.save()


func blitz3(T) -> void:
	await quest(T, "Ms. Okafor is running a Bracket Blitz", "okafor")
	await _blitz(T, T.S, "ch3", 3)
	await T.say("okafor", ["Now do Step 3 of your project: total compensation and non-money factors.", "Next time: where taxes go. Then you advise Sam, and the Tax Forum!"])


# ── Chapter 4: where taxes go; advise Sam; the Tax Forum ──
func contract(T) -> void:
	await quest(T, "Ms. Okafor wants to talk about where taxes go", "okafor")
	await T.say("okafor", ["People pay taxes, and governments use them for services everyone shares. That’s the social contract.", "In 2026–27, Alberta planned to spend about $84 billion: about $34.4 billion on health and $10.8 billion on education."])
	var g: String = await _pct_calc(T, {"title": "Alberta’s budget", "name": "Share of spending on education", "sub": "10.8 ÷ 84 × 100", "intro": "[b]$10.8 billion of about $84 billion went to education.[/b]", "ans": roundi(float(BUDGET.edu) / float(BUDGET.total) * 10000.0), "alts": [1290, 1300], "hint": "10.8 ÷ 84, then × 100.", "key": "q-budget", "label": "Share of Alberta’s budget for education", "fmt_text": "12.86%"})
	T.record("q-budget", "Share of Alberta’s budget for education", g)
	await T.ask("okafor", CONTRACT_QS[0], "q-pool", "The social contract")


func decide(T) -> void:
	await quest(T, "Go home and decide which offer to recommend", "table")
	var opts := []
	for k in ["A", "B"]:
		var o: Dictionary = OFFERS[k]
		opts.append({"k": k, "title": "Offer " + k, "lines": [
			["Salary after income tax", fmt(int(o.salary) - incomeTax(int(o.salary)))],
			["Total compensation", fmt(compOf(o))],
			["Vacation", str(o.vacation)],
			["Commute", str(o.commute)],
			["Chance to move up", str(o.up)]]})
	var res: Dictionary = await Kit.pick(T, {"id": "offer", "title": "Our recommendation for Sam", "intro": "Use after-tax pay, total compensation and the non-money factors.", "options": opts, "reason": "Our money reason, and our non-money reason:", "tradeoff": "What Sam gives up with this offer (the trade-off):"})
	ms(T.S)["offer_pick"] = str(res.get("pick", "B"))
	T.save()


func advise(T) -> void:
	await quest(T, "Advise Sam at the bank", "sam")
	var m := ms(T.S)
	if not (m.get("advice") is Dictionary) or (m.advice as Dictionary).is_empty():
		m.advice = {"got": 0, "asked": {}}
	var pick := str(m.get("offer_pick", "B"))
	var A: Dictionary = OFFERS["A"]
	var B: Dictionary = OFFERS["B"]
	var trade_right := "A longer commute and $3,000 less salary, for more total compensation, more vacation and a chance to move up." if pick == "B" else "Benefits, an RRSP match, a week of vacation and a training program, for a higher salary and a short commute."
	var qs := [
		["q-adv-more", {"text": "Offer A pays $3,000 more. How is it not the better deal?", "opts": [
			["By total compensation, Offer B is worth " + fmt(compOf(B) - compOf(A)) + " more, once you count benefits and the RRSP match.", true, "Huh. I only looked at salary."],
			["It is. Salary is all that matters.", false, "Salary isn’t the whole offer."],
			["Because Offer B has more tax.", false, "B actually has less tax. Its salary is lower."]]}],
		["q-adv-bracket", {"text": "If I earn more later and hit the 20.5% bracket, will I lose money?", "opts": [
			["No. Only the dollars above the line are taxed at 20.5%. You always keep most of a raise.", true, "Like Mo! Got it."],
			["Yes. Turn down raises near the line.", false, "That’s the myth Mo believed."],
			["Yes, everything gets taxed at 20.5%.", false, "Only the top slice."]]}],
		["q-adv-tax", {"text": "Where does my income tax even go?", "opts": [
			["Into services everyone shares, like hospitals, schools and roads. About $34.4 billion of Alberta’s budget is health.", true, "So my tax helps pay for Nurse Kaur’s hospital."],
			["To my boss.", false, "Your employer sends it to the government."],
			["Into a savings account for me.", false, "That’s an RRSP. Tax pays for shared services."]]}],
		["q-adv-trade", {"text": "What do I give up with Offer " + pick + "?", "opts": [
			[trade_right, true, "Okay. I can live with that."],
			["Nothing. It’s perfect.", false, "Every choice has a trade-off."],
			["All my taxes.", false, "Both offers are taxed."]]}]]
	for q in qs:
		var qid := str(q[0])
		if (m.advice.asked as Dictionary).has(qid):
			continue
		var r: Dictionary = await T.ask("sam", q[1], qid, "Advising Sam: " + str((q[1] as Dictionary).text))
		m.advice.asked[qid] = 1
		if bool(r.get("first", false)):
			m.advice.got = int(m.advice.got) + 1
		T.save()
	m.win = int(m.advice.got) >= POINTS_TO_WIN
	T.save()
	if bool(m.win):
		await T.say("sam", ["You convinced me. Offer " + pick + ". And I know exactly what I’m giving up.", "I owe you a pun. Here’s one: you really earned your interest. ...I’ll stop."])
	else:
		await T.say("sam", ["Thanks. I’m still not sure. Can you go over it again sometime?", "You can replay this chapter from the Menu."])


func _face_all(T, toward: Vector2i) -> void:
	for pid in T.people_def:
		var w = where(pid, T.S)
		if w != null and str(w.map) == str(T.world.map.id):
			T.world.face(pid, toward)


func forum(T) -> void:
	var m := ms(T.S)
	m.scene = "forum"
	T.refresh()
	await quest(T, "The Tax Forum is starting at Town Hall", "mayor")
	_face_all(T, T.world.me.tile)
	await T.say("mayor", ["Order! Welcome to the Tax Forum. Half the town uses TaxZapper, and half the town is upset.", "Can anyone show us what’s actually wrong?"])
	var choices := [{"k": "top", "label": "It taxed all the income at the top bracket rate"}, {"k": "credit", "label": "It forgot the basic personal credit"}, {"k": "salary", "label": "It compared salary only, not total compensation"}]
	await Kit.proof(T, {"title": "The Tax Forum: what TaxZapper got wrong", "name": "proof", "intro": "For each screen, show council [b]what TaxZapper got wrong[/b].", "keyPrefix": "proof-", "labelPrefix": "Tax Forum: ", "ref": func(body): _tax_card(T, body), "refLabel": "Show the 2026 tax card",
		"choices": choices,
		"hint": {"top": "Look at the bracket math.", "credit": "Where are the credits?", "salary": "What’s missing from the comparison?"},
		"items": [
			{"id": "mo", "title": "Mo’s raise", "facts": "$60,000 salary", "html": func(body): _mini_doc(T, body, [["Bracket tax", "20.5% × $60,000", fmt(roundi(int(MO.to) * 0.205)), "ded"]]), "ans": "top"},
			{"id": "avery", "title": "Avery’s summer job", "facts": "$30,000 a year", "html": func(body): _mini_doc(T, body, [["Income tax", "no credits subtracted", fmt(bracketTax(AVERY_INC, FED) + bracketTax(AVERY_INC, AB)), "ded"]]), "ans": "credit"},
			{"id": "sam", "title": "Sam’s offers", "facts": "A: $45,000. B: $42,000 + benefits + RRSP match", "html": func(body): _mini_doc(T, body, [["WINNER", "by salary", "Offer A", "net"]]), "ans": "salary"}]})
	await T.say("zane", ["Okay. Okay. Slices, not the whole cake. And credits. And total compensation.", "Will you help me fix it?"])
	await Kit.fix(T, {"title": "Fix TaxZapper", "name": "fix", "intro": "Zane: “These are the rules I typed in. Set them right.”", "docTitle": "TaxZapper", "docSub": "Settings", "keyPrefix": "fix-", "labelPrefix": "Fix TaxZapper: ",
		"settings": [
			{"k": "br", "name": "How brackets work", "opts": ["Tax all income at the top bracket you reach", "Tax each slice at its own rate"], "right": 1, "start": 0, "hint": "Slices, not the whole cake."},
			{"k": "cr", "name": "Basic personal credit", "opts": ["Ignore it", "Subtract it from the bracket tax"], "right": 1, "start": 0, "hint": "Everyone gets the credit."},
			{"k": "cmp", "name": "Offer Comparer", "opts": ["Compare salary only", "Compare total compensation, and show non-money factors"], "right": 1, "start": 0, "hint": "What is an offer really worth?"}],
		"doneHtml": "[b]Test run:[/b] Mo, $60,000: federal tax " + fmt(fedTax(int(MO.to))) + ". The raise keeps " + fmt(raiseGain(int(MO.from), int(MO.to))) + ". ✓"})
	await T.say("worker", ["I called my boss. The raise is still mine! " + fmt(raiseGain(int(MO.from), int(MO.to))) + " a year, after tax."])
	await T.say("zane", "Downloads are up. Angry emails are down. Thank you.")
	await Kit.hero(T, {"who": "mayor", "lines": ["A raise never costs you money. Council wants every tax app in town to show the slices.", "TaxZapper 2.0 has a new screen that does just that. Zane wants to call it the {name} Slice View."],
		"medal": "Bracket Buster medal", "kicker": "Tax Forum", "title": "The {name} Slice View", "reply": ["Thanks! Remember: slices, credits, and the whole offer."]})
	story(T.S)["hero"] = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your advice to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await finish(T, bool(m.win))
	await T.say("you", ["At the start, I answered: " + str(T.S.typed.get("entry", {}).get("text", "—")) + ".", "Now I know a job offer is more than a salary. And a raise never costs you money."])
	await T.say("okafor", ["Sam took your advice, and the town got its math fixed. Big play!" if bool(m.win) else "A slice view named after you! Next time, convince Sam too.", "Your My Plan wall has a new page.", "Now do Step 4 of your project: decide, and say where Sam’s taxes go.", "Show your teacher your report: Menu, then Report for my teacher."])


# ── Between lessons (v1's HELPS, GOSSIP and Town Mail) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	var done: bool = m.get("finished", false)
	match pid:
		"okafor":
			return "Slices, credits and the whole offer. You’ve got it." if done else "Your next goal is on the gold line at the top."
		"sam":
			return "New job in June! Picked by total compensation. And I still tell puns." if s.has("hero") else "Two offers! I’d tell you a joke about taxes, but it’s too taxing."
		"worker":
			return "Took the raise! Donuts for the crew." if s.has("hero") else ("I keep most of the raise? I said no to that?" if s.has("zap") else "TaxZapper says a raise would cost me money.")
		"zane":
			return "TaxZapper 2.0: slices, credits, and the whole offer." if s.has("hero") else "Find your bracket, multiply everything. Simple! Right?"
		"avery":
			return "My real tax was way less. Thanks!" if s.has("hero") else "TaxZapper says I owe a lot on my summer job."
		"mayor":
			return "Town Hall: where the town decides things. Slowly."
		"nurse":
			return "Taxes pay for this whole hospital."
		"grandpa":
			return "Who turns down a raise?"
	return null


func use(thing: String, T) -> void:
	if thing == "table":
		await T.say("", "The kitchen table. Good for big decisions.")
		return
	await super.use(thing, T)


func helps() -> Array:
	return [
		{"id": "it8-fed", "who": "rosa", "after": 0, "pay": 1000, "label": "Federal tax with brackets", "ask": "Can you work out my federal tax? Brackets confuse me."},
		{"id": "it8-myth", "who": "grandpa", "after": 0, "pay": 500, "label": "The bracket myth", "ask": "My friend says raises can cost you money. Is that true?"},
		{"id": "it8-flat", "who": "dev", "after": 1, "pay": 800, "label": "Flat tax", "ask": "My friends are arguing about a flat tax. Can you do the math?"},
		{"id": "it8-system", "who": "jas", "after": 1, "pay": 800, "label": "Progressive, flat or regressive", "ask": "Can you sort these taxes for my study group?"},
		{"id": "it8-comp", "who": "avery", "after": 2, "pay": 800, "label": "Total compensation", "ask": "I got a job offer with extras. What’s it really worth?"},
		{"id": "it8-ab", "who": "librarian", "after": 2, "pay": 1000, "label": "Alberta tax", "ask": "Can you check my Alberta tax?"},
		{"id": "it8-contract", "who": "worker", "after": 3, "pay": 500, "label": "The social contract", "ask": "Can I ask you something about taxes?"},
		{"id": "it8-blitz", "who": "nurse", "after": 1, "pay": BLITZ_PAY, "label": "An extra Bracket Blitz", "game": true, "ask": "Break time! Want to quiz me on brackets? I mean, quiz yourself."}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"it8-fed":
			var inc := incomeTask(seed, 40000, 110000)
			var g: String = await Kit.calc2(T, {"title": "Help Rosa: federal tax", "key": "help-fed", "label": "Help: federal tax", "show": func(body): _tax_card(T, body), "refLabel": "Show the 2026 tax card", "intro": "Rosa earns [b]%s[/b] a year." % fmtW(inc), "fields": _fed_fields(inc, "r")})
			if g != "":
				await T.say("rosa", "Slices! Not the whole cake. Got it.")
			return g
		"it8-myth":
			var q: Dictionary = MYTH_QS[seed % MYTH_QS.size()]
			return str((await T.ask("grandpa", q, "help-myth", "Help: " + str(q.label))).get("tier", "later"))
		"it8-flat":
			var a := incomeTask(seed, 20000, 40000)
			var b := incomeTask(seed + 9, 90000, 160000)
			var g: String = await Kit.calc2(T, {"title": "Help Dev: a 15% flat tax", "key": "help-flat", "label": "Help: flat tax", "intro": "A 15%% flat tax. Person 1 earns [b]%s[/b]. Person 2 earns [b]%s[/b]." % [fmtW(a), fmtW(b)], "fields": [
				{"name": "Tax for person 1", "ans": flatTax(a, 0.15), "hint": "0.15 × " + fmtW(a) + "."},
				{"name": "Tax for person 2", "ans": flatTax(b, 0.15), "hint": "0.15 × " + fmtW(b) + "."}]})
			if g != "":
				await T.say("dev", "Same 15% each. Is that fair? Now we’re arguing about THAT.")
			return g
		"it8-system":
			var t := systemTask(seed)
			var g: String = await Kit.sort(T, {"title": "Help Jas: which kind of tax?", "kind": "help-sort", "leave": true, "intro": "Progressive, flat or regressive?", "bins": SYSTEMS, "items": _sort_items(t)})
			if g != "":
				await T.say("jas", "The GST one surprised me. Same 5%, different share.")
			return g
		"it8-comp":
			var o := compTask(seed)
			var fields := []
			if float(o.rrspPct) > 0.0:
				fields.append({"name": "RRSP match", "ans": rrspOf(o), "hint": "%d%% of %s." % [roundi(float(o.rrspPct) * 100.0), fmtW(int(o.salary))]})
			fields.append({"name": "Total compensation", "ans": compOf(o), "hint": "Salary + everything else."})
			var intro := "Salary [b]%s[/b]" % fmtW(int(o.salary))
			if int(o.benefits) > 0:
				intro += ", benefits worth [b]%s[/b]" % fmtW(int(o.benefits))
			if float(o.rrspPct) > 0.0:
				intro += ", an RRSP match of [b]%d%%[/b] of salary" % roundi(float(o.rrspPct) * 100.0)
			if int(o.bonus) > 0:
				intro += ", a [b]%s[/b] bonus" % fmtW(int(o.bonus))
			intro += ". (Sample amounts.)"
			var g: String = await Kit.calc2(T, {"title": "Help Avery: total compensation", "key": "help-comp", "label": "Help: total compensation", "intro": intro, "fields": fields})
			if g != "":
				await T.say("avery", "So it’s worth more than the salary says. Sneaky good!")
			return g
		"it8-ab":
			var inc := incomeTask(seed, 35000, 110000)
			var s := slices(inc, AB)
			var fields := []
			for i in s.size():
				var x: Dictionary = s[i]
				fields.append({"k": "s%d" % i, "name": "Alberta: %s at %s" % [fmtW(int(x.to) - int(x.from)), _rate_pct(float(x.rate))], "ans": int(x.tax), "hint": "%s × %s." % [str(x.rate), fmtW(int(x.to) - int(x.from))]})
			fields.append({"k": "t", "name": "Alberta tax", "sub": "slices added, minus $1,821.52", "ans": abTax(inc), "hint": "Add the slices, then subtract $1,821.52.", "net": true})
			var g: String = await Kit.calc2(T, {"title": "Help Mx. Lin: Alberta tax", "key": "help-ab", "label": "Help: Alberta tax", "show": func(body): _tax_card(T, body), "refLabel": "Show the 2026 tax card", "intro": "Mx. Lin earns [b]%s[/b]." % fmtW(inc), "fields": fields})
			if g != "":
				await T.say("librarian", "Shelved and sorted. Like my taxes.")
			return g
		"it8-contract":
			var q: Dictionary = CONTRACT_QS[seed % CONTRACT_QS.size()]
			return str((await T.ask("worker", q, "help-contract", "Help: " + str(q.label))).get("tier", "later"))
		"it8-blitz":
			var model = load("res://games/jobshowdown/blitz.gd").new()
			var t: String = await play_floor(T, model, 3, "nurse", {"title": "Bracket Blitz: an extra round",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func gossip() -> Array:
	return GOSSIP


func mail(T, ch: int, seed: int) -> String:
	var k := mailKind(seed, ch)
	await T.say("", "A letter from Ms. Okafor.")
	match k:
		"fed":
			var inc := incomeTask(seed, 30000, 58000)
			return await Kit.calc2(T, {"title": "Town Mail", "key": "mail-fed-%d" % ch, "label": "Town Mail: federal tax", "show": func(body): _tax_card(T, body), "refLabel": "Show the 2026 tax card", "kicker": "Ms. Okafor", "intro": "A friend earns [b]%s[/b] (all in the first bracket). What’s the federal tax?" % fmtW(inc), "fields": [{"name": "Federal tax", "ans": fedTax(inc), "hint": "0.14 × " + fmtW(inc) + ", minus $2,303.28."}]})
		"flat":
			var a := incomeTask(seed, 20000, 150000)
			return await Kit.calc2(T, {"title": "Town Mail", "key": "mail-flat-%d" % ch, "label": "Town Mail: flat tax", "kicker": "Ms. Okafor", "intro": "A 15%% flat tax on [b]%s[/b]?" % fmtW(a), "fields": [{"name": "Flat tax", "ans": flatTax(a, 0.15), "hint": "0.15 × " + fmtW(a) + "."}]})
		"system":
			var t := systemTask(seed)
			return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Ms. Okafor", "leave": true, "intro": "A letter from Ms. Okafor: “Progressive, flat or regressive?”", "bins": SYSTEMS, "items": _sort_items(t)})
		"comp":
			var o := compTask(seed)
			var intro := "Salary [b]%s[/b]" % fmtW(int(o.salary))
			if int(o.benefits) > 0:
				intro += ", benefits [b]%s[/b]" % fmtW(int(o.benefits))
			if float(o.rrspPct) > 0.0:
				intro += ", RRSP match [b]%d%%[/b]" % roundi(float(o.rrspPct) * 100.0)
			if int(o.bonus) > 0:
				intro += ", bonus [b]%s[/b]" % fmtW(int(o.bonus))
			intro += ". Total compensation?"
			return await Kit.calc2(T, {"title": "Town Mail", "key": "mail-comp-%d" % ch, "label": "Town Mail: total compensation", "kicker": "Ms. Okafor", "intro": intro, "fields": [{"name": "Total compensation", "ans": compOf(o), "hint": "Salary + everything else."}]})
	var q: Dictionary = CONTRACT_QS[seed % CONTRACT_QS.size()]
	return str((await T.ask("okafor", q, "mail-contract-%d" % ch, "Town Mail: " + str(q.label))).get("tier", "later"))


# ── The Bag and the report ──
func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("mo1"):
		li.append("[b]Mo:[/b] turned down a raise from $58,000 to $60,000. TaxZapper said the 20.5% bracket would make him lose money.")
	if s.has("zap"):
		li.append("[b]TaxZapper’s screen:[/b] it taxed all $60,000 at 20.5%. Really, only $1,477 is above $58,523. Mo would keep " + fmt(raiseGain(int(MO.from), int(MO.to))) + " of the $2,000 raise.")
	if s.has("comparer"):
		li.append("[b]Avery:[/b] TaxZapper forgot the basic personal credits. [b]Sam:[/b] the Offer Comparer counted salary only, so it missed Offer B’s benefits and RRSP match.")
	if s.has("zane"):
		li.append("[b]Zane[/b] made TaxZapper: “Find your bracket, multiply everything.”")
	if s.has("hero"):
		li.append("[b]The %s Slice View:[/b] TaxZapper 2.0 shows every slice, the credits, and total compensation." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var s := story(S)
	var it := []
	it.append({"name": "Sam’s two offers", "about": "From the project brief", "wide": true, "view": func(body): _offers_table(T, body)})
	it.append({"name": "2026 tax card", "about": "Brackets and credits", "wide": true, "view": func(body):
		_tax_card(T, body)
		body.add_child(T.ui.label("Example: $70,000", "Strong"))
		_slice_table(T, body, 7000000, FED, FED_CREDIT)})
	if s.has("mo1"):
		it.append({"name": "Tax notes", "about": "The bracket myth", "wide": true, "view": func(body):
			for line in _notes(S, T.player_name()):
				body.add_child(T.ui.rich(line))})
	if s.has("hero"):
		it.append({"name": "Bracket Buster medal", "about": "The %s Slice View" % T.player_name(), "view": func(body):
			body.add_child(T.ui.label("Bracket Buster", "Strong"))
			body.add_child(T.ui.label("Slices, not the whole cake.", "Muted"))})
	return it


func plan_page(S: Dictionary) -> Array:
	return ["Job Offer Showdown", "I’d check total compensation and after-tax pay, not just salary. I advised Offer %s." % str(ms(S).get("offer_pick", "?"))]


func _grade_word(g: String) -> String:
	var w := str({"first": "great", "second": "ok", "later": "poor", "": "skip"}.get(g, g))
	return str(Kit.TIER_WORD.get(w, w))


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	var entry := str(S.typed.get("entry", {}).get("text", "—"))
	var pick := str(m.get("offer_pick", ""))
	var head := [["First answer about Sam", entry]]
	if pick != "":
		head.append(["Recommended", "Offer " + pick])
	if bool(m.get("finished", false)):
		var adv: Dictionary = m.get("advice", {}) if m.get("advice") is Dictionary else {}
		head.append(["Advising Sam", "%d of 4 (%s)" % [int(adv.get("got", 0)), "Sam took the advice" if bool(m.win) else "goal not reached"]])
	var A: Dictionary = OFFERS["A"]
	var B: Dictionary = OFFERS["B"]
	var out := [{"title": "Job Offer Showdown", "rows": head}]
	out.append({"title": "The two offers", "rows": [
		["After income tax (A / B)", fmt(int(A.salary) - incomeTax(int(A.salary))) + " / " + fmt(int(B.salary) - incomeTax(int(B.salary)))],
		["Total compensation (A / B)", fmt(compOf(A)) + " / " + fmt(compOf(B))]]})
	if not (m.get("blitzes", {}) as Dictionary).is_empty():
		var rows := []
		for k in m.blitzes:
			rows.append([str(k), _grade_word(str(m.blitzes[k].tier))])
		out.append({"title": "Bracket Blitz", "rows": rows})
	var wrote := []
	if str(m.get("fair_pick", "")) != "":
		var lab := str(m.fair_pick)
		for x in SYSTEMS:
			if str(x.id) == str(m.fair_pick):
				lab = str(x.label)
		wrote.append(["The fairest tax system", lab])
	if pick != "":
		wrote.append(["Recommendation for Sam", "Offer " + pick])
	if wrote.size():
		out.append({"title": "What I wrote", "rows": wrote})
	var myth := "Not started."
	if s.has("hero"):
		myth = "Solved: proved TaxZapper’s mistakes at the Tax Forum, fixed it with Zane, and Mo took his raise."
	elif s.has("comparer"):
		myth = "Found all three mistakes."
	elif s.has("mo1"):
		myth = "Collecting clues."
	out.append({"title": "The bracket myth", "text": myth})
	return out
