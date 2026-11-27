# Debt Detective: The 15-Minute Loan — CEFL Grade 9 Money, Interest and Credit, companion to the project Debt Detective. LO 9-MM.
# The v1 mission (public/materials/cefl/town/missions/9-money-management.js) on the five-area 3D town. Four chapters, one after each
# project step: the debts · the cost · credit score check · the plan. You help Ms. Delgado, the town's free credit counsellor, with
# the brief's case (Jordan, 22) step by step.
# Model (month by month): interest = balance × APR ÷ 12; every minimum is paid, then the rest of the monthly budget goes to one debt
# at a time in the chosen order (a paid-off debt's minimum rolls into the next). This reproduces the workbook: avalanche 17 months /
# $509.31, snowball 17 months / $566.43, minimums only ($170 a month, rolled over) 46 months / $1,712.29, and Sam's $1,000 card at the
# minimum (2.5% of the balance or $10) 185 months / $1,613.90. Utilization = balance ÷ limit; debt-to-income = monthly minimums ÷ gross
# monthly income; payday cost up to $14 per $100 (the total cost, fees included); a line of credit for two weeks = amount × rate ×
# 14 ÷ 365. Goal: the Grade 8 Debt Talk (at least 3 of 4 first-try answers). The Score It game is a live floor
# (games/debtdetective/scoreit.gd); it never changes the goal.
# Side story, "The 15-minute loan": Rosa borrows $300 at Quick Cash (Ch 1) → three paydays in a row, $67 each, vs about $5 a month on a
# card (Ch 2) → Mr. Quill's "Credit Booster" flyer and Rosa's $25 "fast-cash fee" receipt (Ch 3) → you prove every receipt broke the
# $14-per-$100 cap at Town Hall, Quick Cash refunds the town, and the Know-the-Cost Rule is named after you (Ch 4).
# Not in v2 yet: the "detective" coat for the closet (v1's outfit reward).
extends "res://games/cefl_town/mission.gd"

# ── Model (no nodes). Money in cents. ──
const JORDAN := {"income": 300000, "budget": 40000, "debts": [
	{"id": "card", "name": "Credit card", "b": 240000, "r": 0.2099, "m": 6000, "lim": 250000},
	{"id": "phone", "name": "Phone financing", "b": 60000, "r": 0.0, "m": 5000},
	{"id": "loc", "name": "Line of credit", "b": 300000, "r": 0.095, "m": 6000}]}
const ROSA := {"amt": 30000, "fee": 4200, "fast": 2500, "loans": 3}
const RECEIPTS := [{"who": "worker", "name": "Mo", "amt": 20000}, {"who": "dev", "name": "Dev", "amt": 50000}]
const KINDS := [["A $600 phone, paid over 12 months", "later"], ["Borrowing for college", "loan"], ["A used car with monthly payments", "loan"],
	["Tap now; no interest if you pay the full balance by the due date", "card"], ["Borrow up to a limit, usually at a lower rate than a card", "loc"],
	["Split a $200 jacket into 4 payments", "later"]]
const HABITS := [["Pay every bill on time", "help"], ["Pay the card’s full balance each month", "help"], ["Keep the balance low compared with the limit", "help"],
	["Keep your oldest account open", "help"], ["Check your credit report for errors", "help"], ["Set up automatic payments", "help"], ["Use one card lightly and pay it off", "help"],
	["Miss a payment", "hurt"], ["Max out your credit card", "hurt"], ["Apply for five cards in one month", "hurt"], ["Pay the phone bill two months late", "hurt"], ["Use 95% of your limit every month", "hurt"]]
const POINTS_TO_WIN := 3
const RATES := [0.1999, 0.2099, 0.2199, 0.0899, 0.095, 0.1299]
const WHO_QS := [
	{"id": "ask", "label": "Questions before borrowing", "text": "A store says I can buy a TV now and pay later. What should I ask first?", "opts": [
		["What will it cost in total? Can I make every payment on time? Do I need it now?", 1, "Three good questions. Writing them down."],
		["Only how soon I can take it home.", 0, "Speed is not the cost."],
		["Nothing. “Pay later” means free.", 0, "Late fees or high interest can apply."]]},
	{"id": "full", "label": "Paying in full", "text": "How do people use a credit card without paying any interest?", "opts": [
		["Pay the full statement balance by the due date, every month.", 1, "No balance carried, no interest. Smart."],
		["Pay the minimum.", 0, "The minimum leaves a balance that grows with interest."],
		["Never look at the statement.", 0, "Not looking is how interest piles up."]]},
	{"id": "none", "label": "No credit at all", "text": "If I never use credit, I’ll have a perfect score, right?", "opts": [
		["Not quite. With no history, lenders have nothing to judge. Use a little credit well, over time.", 1, "Huh. So a little, used well, beats none."],
		["Yes. No credit means 900.", 0, "No history usually means no score or a weak one."],
		["Yes, and you can buy a score later.", 0, "Scores can’t be bought."]]},
	{"id": "apply", "label": "Many applications", "text": "Should I apply for five store cards this month to get the discounts?", "opts": [
		["No. Lots of applications at once can lower your score and look risky.", 1, "One card, used well. Fine."],
		["Yes, more cards means a better score.", 0, "Many new applications can lower it."],
		["Yes, and max them all out.", 0, "High utilization hurts too."]]},
	{"id": "cycle", "label": "The payday cycle", "text": "Why do people get stuck with payday loans?", "opts": [
		["The cost is so high that paying it back leaves them short, so they borrow again.", 1, "A cycle. That explains a lot."],
		["They like the shop.", 0, "It’s the cost, not the shop."],
		["Payday loans are cheaper than everything else.", 0, "$14 per $100 for two weeks is about 364% a year."]]}]
const SUPER_SPOTS := [
	{"id": "erase", "label": "“We erase late payments from your report!”", "bad": true, "why": "True late payments stay on a credit report. No one can erase them for a fee.", "hint": "Can anyone remove true information?"},
	{"id": "apply", "label": "“Apply for 5 cards this week to build credit fast!”", "bad": true, "why": "Many applications at once can lower a score."},
	{"id": "max", "label": "“Max out your cards to show you use credit!”", "bad": true, "why": "High utilization hurts a score."},
	{"id": "guar", "label": "“A 900 score in 30 days, guaranteed! Only $99”", "bad": true, "why": "Scores build slowly, from good habits. No one can guarantee one."},
	{"id": "ontime", "label": "“Pay your bills on time”", "fine": "True! It’s the most important habit."},
	{"id": "report", "label": "“Check your credit report”", "fine": "True! You can check it for free."}]
const GOSSIP := [
	{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["In my day, you borrowed from the bank or you didn’t borrow.", "Now there’s a shop that gives you cash in 15 minutes. Nothing that fast is cheap."]},
	{"id": "g-sam-0", "who": "sam", "after": -1, "lines": ["A student card can build credit, if you pay it off every month.", "If you don’t, 20.99% adds up fast."]},
	{"id": "g-avery-0", "who": "avery", "after": -1, "lines": ["Is “buy now, pay later” free money?", "Asking because I want very nice headphones."]},
	{"id": "g-rosa-1", "who": "rosa", "after": 0, "lines": ["I paid back Quick Cash, and then I was short again. So I borrowed again.", "It’s only one fee each time. Right?"]},
	{"id": "g-quill-1", "who": "quill", "after": 0, "lines": ["Quick Cash! Cash in 15 minutes! Borrow $300 today!", "The fee? You’ll barely notice it."]},
	{"id": "g-mo-2", "who": "worker", "after": 1, "lines": ["I borrowed $200 from Quick Cash last month. Paid back $253.", "Is that normal? It felt like a lot for two weeks."]},
	{"id": "g-dev-2", "who": "dev", "after": 1, "lines": ["I paid Quick Cash $95 to borrow $500 for two weeks.", "Mr. Quill said that’s the legal fee. Is it?"]},
	{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["Mr. Quill handed out flyers at the market. “Credit Booster: a 900 score in 30 days!”", "Can anyone really do that?"]},
	{"id": "g-nurse-3", "who": "nurse", "after": 2, "lines": ["My credit score went up when I set up automatic payments.", "No magic. Just never late."]},
	{"id": "g-rosa-4", "who": "rosa", "after": 3, "lines": ["Quick Cash paid me back $75. The fast-cash fees were never allowed.", "And I opened a small emergency fund. $20 a payday."]},
	{"id": "g-mayor-4", "who": "mayor", "after": 3, "lines": ["The {name} Know-the-Cost Rule: every lender in town posts the full cost in dollars.", "Before you sign, not after."]},
	{"id": "g-avery-4", "who": "avery", "after": 3, "lines": ["I didn’t use “pay later” for the headphones.", "I saved for six weeks. They sound even better paid for."]}]


static func _any(d: Array) -> bool:
	for x in d:
		if float(x.b) > 0.5:
			return true
	return false


static func _find(d: Array, id: String):
	for x in d:
		if str(x.id) == id:
			return x
	return null


static func sim(debts: Array, budget: int, order) -> Dictionary:
	var d := []
	for x in debts:
		d.append({"id": str(x.id), "b": float(x.b), "r": float(x.r), "m": float(x.m)})
	var month := 0
	var interest := 0.0
	var off := {}
	while _any(d) and month < 600:
		month += 1
		for x in d:
			if float(x.b) > 0.0:
				var i: float = float(x.b) * float(x.r) / 12.0
				x.b = float(x.b) + i
				interest += i
		var left := float(budget)
		for x in d:
			if float(x.b) > 0.0:
				var p: float = minf(float(x.b), float(x.m))
				x.b = float(x.b) - p
				left -= p
		if order != null:
			for id in order:
				var x = _find(d, str(id))
				if x != null and float(x.b) > 0.0 and left > 0.0:
					var p2: float = minf(float(x.b), left)
					x.b = float(x.b) - p2
					left -= p2
		for x in d:
			if float(x.b) <= 0.5 and not off.has(x.id):
				x.b = 0.0
				off[x.id] = month
	return {"months": month, "interest": roundi(interest), "off": off}


static func avalanche(debts: Array) -> Array:
	var c := debts.duplicate(true)
	c.sort_custom(func(a, b): return float(a.r) > float(b.r))
	return c.map(func(x): return str(x.id))


static func snowball(debts: Array) -> Array:
	var c := debts.duplicate(true)
	c.sort_custom(func(a, b): return int(a.b) < int(b.b))
	return c.map(func(x): return str(x.id))


static func min_total(debts: Array) -> int:
	var s := 0
	for x in debts:
		s += int(x.m)
	return s


static func plan_of(order) -> Dictionary:
	if order == null:
		return sim(JORDAN.debts, min_total(JORDAN.debts), avalanche(JORDAN.debts))
	return sim(JORDAN.debts, int(JORDAN.budget), order)


static func month_int(b: int, r: float) -> int:
	return roundi(b * r / 12.0)


static func min_pay(b: int) -> int:
	return maxi(1000, roundi(b * 0.025))


static func sam_min(bal0: int, pay := 0) -> Dictionary:
	var bal := float(bal0)
	var m := 0
	var I := 0.0
	while bal > 0.5 and m < 1000:
		m += 1
		var i: float = bal * 0.2099 / 12.0
		bal += i
		I += i
		var p: float = minf(float(pay if pay > 0 else maxf(1000.0, bal * 0.025)), bal)
		bal -= p
	return {"months": m, "interest": roundi(I)}


static func pct(a: int, b: int) -> int:
	return roundi(float(a) / float(b) * 10000.0)


static func payday_max(amt: int) -> int:
	return roundi(amt * 0.14)


static func loc_cost(amt: int, r: float, days := 14) -> int:
	return roundi(float(amt) * r * float(days) / 365.0)


static func charged(amt: int) -> int:
	return payday_max(amt) + int(ROSA.fast)


static func over_total() -> int:
	return int(ROSA.loans) * int(ROSA.fast) + RECEIPTS.size() * int(ROSA.fast)


static func _pct(c: int) -> String:
	var v := float(roundi(c)) / 100.0
	if is_equal_approx(v, roundf(v)):
		return "%d%%" % roundi(v)
	return "%s%%" % str(v)


static func _rate(r: float) -> String:
	return _pct(roundi(r * 10000.0))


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


static func int_task(seed: int) -> Dictionary:
	var r := rng(seed * 13 + 1)
	rnd(r)
	var b := (4 + int(rnd(r) * 46)) * 10000
	var rate: float = RATES[int(rnd(r) * RATES.size())]
	return {"b": b, "r": rate, "i": month_int(b, rate)}


static func min_task(seed: int) -> Dictionary:
	var r := rng(seed * 17 + 3)
	rnd(r)
	var b := (1 + int(rnd(r) * 3)) * 10000 if rnd(r) < 0.2 else (6 + int(rnd(r) * 50)) * 10000
	return {"b": b, "m": min_pay(b)}


static func util_task(seed: int) -> Dictionary:
	var r := rng(seed * 19 + 5)
	rnd(r)
	var lim: int = [50000, 100000, 150000, 200000, 250000, 300000][int(rnd(r) * 6)]
	var b := roundi(float(lim) * (0.05 + float(int(rnd(r) * 18)) * 0.05) / 100.0) * 100
	return {"b": b, "lim": lim, "u": pct(b, lim)}


static func dti_task(seed: int) -> Dictionary:
	var r := rng(seed * 23 + 7)
	rnd(r)
	var inc := (20 + int(rnd(r) * 41)) * 10000
	var pay := (6 + int(rnd(r) * 40)) * 1000
	return {"inc": inc, "pay": pay, "d": pct(pay, inc)}


static func payday_task(seed: int) -> Dictionary:
	var r := rng(seed * 29 + 11)
	rnd(r)
	var amt := (2 + int(rnd(r) * 9)) * 5000
	return {"amt": amt, "pd": payday_max(amt), "loc": loc_cost(amt, 0.095, 14)}


static func mail_kind(seed: int, last: int) -> String:
	var k := ["ask"]
	if last >= 1:
		k.append("int")
		k.append("min")
	if last >= 2:
		k.append("util")
	if last >= 3:
		k.append("dti")
		k.append("payday")
	return k[int(rnd(rng(seed * 7 + 3)) * k.size())]


static func score_cfg(seed: int, leave: bool) -> Dictionary:
	var items := []
	for x in HABITS:
		items.append({"t": x[0], "bin": x[1], "why": "Lenders like on-time payments, low balances and a long, steady history." if x[1] == "help" else "Late payments, maxed-out cards and lots of new applications look risky to lenders."})
	return {"id": "score", "name": "Score It" + (": an extra round" if leave else ""), "kind": "sortRush", "score_word": "Sorted", "win": [6500, 4800], "think": 1300,
		"th": [[15, 6], [15, 6]],
		"how": "<p><b>Score It.</b> Habits drop in, one at a time. Does each one <b>help</b> a credit score or <b>hurt</b> it?</p><p>A wrong pick costs 2 points.</p>",
		"bins": [{"id": "help", "label": "Helps"}, {"id": "hurt", "label": "Hurts"}], "items": items, "seed": seed, "leave": leave, "out": {}}


# ── The mission ──
func _init() -> void:
	id = "9-money-management"
	title = "Debt Detective: The 15-Minute Loan"
	unit_label = "CEFL Grade 9 · Money, Interest and Credit · Project: Debt Detective"
	i_can = "I can work out what debt costs, check a credit score, compare avalanche and snowball, and spot a predatory loan."
	blurb = "This is a model. Jordan’s debts and the 9.5% rate are samples; card terms are typical. Payday rule: up to $14 per $100 (Alberta). The people and businesses are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "delgado"
	guide_place = "the Community Centre"


func chapters() -> Array:
	return [
		{"name": "The debts", "step": "Step 1", "moment": "Moment 1: debt and credit"},
		{"name": "The cost", "step": "Step 2", "moment": "Moment 2: the minimum-payment trap"},
		{"name": "Credit score check", "step": "Step 3", "moment": "Moment 3: your credit score"},
		{"name": "The plan", "step": "Step 4", "moment": "Moment 4: getting out of debt, and avoiding traps"}]


func init_state(m: Dictionary) -> void:
	m.merge({"rounds": {}, "plans": [], "talk": null, "scene": "", "entry": "", "method": ""})


var _patched := false

func maps() -> Dictionary:
	var m: Dictionary = super.maps()
	if not _patched:
		_patched = true
		for p in m.home.props:
			if p.k == "desk":
				p.id = "table"
				p.label = "Kitchen table"
	return m


const DELGADO_LOOK := {"skin": 3, "hair": "#1b1b1b", "hair_style": 2, "shirt": "#7a3fa0", "pants": "#2f2f38"}
const QUILL_LOOK := {"skin": 2, "hair": "#b9b3a8", "hair_style": 0, "shirt": "#c0392b", "pants": "#2f2f38"}
const KIDS := {"g8lily": ["Lily", {"skin": 3, "hair": "#1b1b1b", "hair_style": 2, "shirt": "#e07aa0", "pants": "#3b3f5c"}],
	"g8omar": ["Omar", {"skin": 4, "hair": "#1b1b1b", "hair_style": 0, "shirt": "#2f6fb0", "pants": "#2f2f38"}],
	"g8zoe": ["Zoe", {"skin": 1, "hair": "#a5542a", "hair_style": 2, "shirt": "#3f9a5a", "pants": "#3b3f5c"}],
	"g8ben": ["Ben", {"skin": 2, "hair": "#5a3a22", "hair_style": 0, "shirt": "#e08a3a", "pants": "#2f2f38"}]}

func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.delgado = {"name": "Ms. Delgado", "role": "Credit counsellor", "map": "community", "x": 4, "y": 3, "dir": "down", "look": DELGADO_LOOK}
	out.quill = {"name": "Mr. Quill", "role": "Quick Cash", "map": "quickcash", "x": 4, "y": 3, "dir": "down", "look": QUILL_LOOK}
	for k in KIDS:
		out[k] = {"name": KIDS[k][0], "role": "Grade 8", "map": "school", "x": 4, "y": 3, "dir": "down", "look": KIDS[k][1]}
	return out


const KID_SPOTS := {"g8lily": 1, "g8omar": 3, "g8zoe": 5, "g8ben": 7}

func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	var talk := str(m.get("scene", "")) == "talk"
	match pid:
		"delgado":
			return {"map": "school" if talk else "community", "x": 4, "y": 3, "dir": "down"}
		"quill":
			if s.has("quillOut"):
				return {"map": "quickcash", "x": 4, "y": 3, "dir": "down"}
			return null
		"rosa":
			if s.has("rosaIn") and not s.has("proof"):
				return {"map": "quickcash", "x": 6, "y": 3, "dir": "left"}
		"g8lily", "g8omar", "g8zoe", "g8ben":
			if talk:
				return {"map": "school", "x": int(KID_SPOTS[pid]), "y": 3, "dir": "down"}
			return null
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"rosaIn": 1, "quillOut": 1}}},
		{"ms": {"scene": "talk", "story": {"rosaIn": 1, "quillOut": 1}}}]


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	var out := [{"label": "Case", "value": "Jordan"}]
	if str(m.get("method", "")) != "":
		out.append({"label": "Plan", "value": "Avalanche" if str(m.method) == "avalanche" else "Snowball"})
	if m.get("talk") != null:
		out.append({"label": "Grade 8s", "value": "%d / 4" % int(m.talk.got)})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "hunch", "kinds", "jordan1", "rosaq", "end1", "gate:1",
		"chapter:1", "cost", "trap", "rosa2", "end2", "gate:2",
		"chapter:2", "score", "flyer", "rnd3", "gate:3",
		"chapter:3", "tools", "plan", "proof", "debt_talk", "finale"]


# ── Documents ──
func _case_doc(T, body) -> void:
	Kit.doc(T, body, "Jordan, 22 (sample)  ·  Earns $3,000 a month before deductions", [
		["Credit card", "%s, minimum %s, limit %s" % [_rate(float(JORDAN.debts[0].r)), Money.fmt_w(int(JORDAN.debts[0].m)), Money.fmt_w(int(JORDAN.debts[0].lim))], Money.fmt_w(int(JORDAN.debts[0].b))],
		["Phone financing", "%s, minimum %s" % [_rate(float(JORDAN.debts[1].r)), Money.fmt_w(int(JORDAN.debts[1].m))], Money.fmt_w(int(JORDAN.debts[1].b))],
		["Line of credit", "%s, minimum %s" % [_rate(float(JORDAN.debts[2].r)), Money.fmt_w(int(JORDAN.debts[2].m))], Money.fmt_w(int(JORDAN.debts[2].b))]])
	body.add_child(T.ui.label("Late on the credit card twice this year. Can put $400 a month toward debt. Needs $300 for a car repair next week.", "Muted"))


func _tools_card(T, body) -> void:
	body.add_child(T.ui.label("Debt Detective tools", "Strong"))
	body.add_child(T.ui.rich("• One month’s interest = balance × rate ÷ 12.\n• Credit utilization = balance ÷ limit.\n• Debt-to-income = monthly debt payments ÷ gross monthly income.\n• Payday loans: up to $14 per $100 borrowed, total cost, fees included (Alberta).\n• A line of credit for 2 weeks ≈ amount × rate × 14 ÷ 365."))


func _receipt_doc(T, body, name: String, amt: int) -> void:
	Kit.doc(T, body, "QUICK CASH · Loan receipt  ·  %s · due in 2 weeks" % name, [
		["Borrowed", "", Money.fmt_w(amt)],
		["Fee: $14 per $100", "", Money.fmt(payday_max(amt))],
		["Fast-cash fee", "for getting it in 15 minutes", Money.fmt(int(ROSA.fast))],
		["Total to repay", "", Money.fmt(amt + charged(amt))]])


func _order_name(order) -> String:
	if order == null:
		return "Minimums only"
	var names := {"card": "Credit card", "phone": "Phone", "loc": "Line of credit"}
	var bits := []
	for id in order:
		bits.append(str(names.get(str(id), str(id))))
	return " → ".join(bits)


# ── Steps ──
func meet(T) -> void:
	await quest(T, "Go to the Community Centre and meet Ms. Delgado, the credit counsellor", "delgado")
	await T.say("delgado", ["Hi! I’m Ms. Delgado. I help people make sense of their debts, for free.", "Every case is a little mystery: what’s owed, what it costs, and the way out."])
	var o := ["“Cash in 15 minutes! Borrow $300 today!”", "“Build your credit with a student card.”", "Neither, until I know what each one costs"]
	var i: int = await T.choose("delgado", "Two signs on Main Street. Which would you trust more?", o)
	ms(T.S).entry = o[i]


func hunch(T) -> void:
	story(T.S).rosaIn = 1
	story(T.S).quillOut = 1
	T.refresh()
	await quest(T, "Rosa waved at you from Quick Cash. Go see her.", "rosa")
	await T.say("rosa", ["My car needs a $300 repair, and I need it for work on Monday.", "Mr. Quill says I can have the cash in 15 minutes!"])
	await T.say("quill", ["Fifteen minutes! No credit check! Just sign here.", "The fee? Small. You’ll barely notice it."])
	await T.say("you", ["I don’t know enough about loans yet to tell you if this is a good deal.", "Ms. Delgado is about to teach me. Can you wait?"])
	await T.say("rosa", "I can’t wait. Monday is Monday. I’m signing.")
	story(T.S).rosa1 = 1
	T.toast("Added to your Bag: Case file")
	T.save()
	T.refresh()


func kinds(T) -> void:
	await quest(T, "Back to Ms. Delgado: kinds of credit", "delgado")
	await T.say("delgado", ["Debt is money you borrowed and must pay back, usually with interest. Credit is the ability to borrow.", "At 18, the offers start: cards, phone financing, “buy now, pay later,” loans."])
	var items := []
	for i in KINDS.size():
		items.append({"id": "i%d" % i, "text": KINDS[i][0], "bin": KINDS[i][1]})
	await Kit.sort(T, {"title": "What kind of credit?", "kind": "kinds", "key": "q-kinds", "label": "Kinds of credit", "intro": "Match each one to a kind of credit.",
		"bins": [{"id": "card", "label": "Credit card"}, {"id": "loc", "label": "Line of credit"}, {"id": "loan", "label": "Loan"}, {"id": "later", "label": "Pay later"}], "items": items})


func jordan1(T) -> void:
	await quest(T, "Open Jordan’s case with Ms. Delgado", "delgado")
	await T.say("delgado", "Our first case: Jordan, 22. Three debts. Let’s list them.")
	await Kit.calc2(T, {"title": "Jordan’s debts", "key": "q-jordan1", "label": "Jordan’s debts: total owing and minimums",
		"show": func(body): _case_doc(T, body), "intro": "List the three debts.",
		"fields": [
			{"name": "Total owing", "ans": int(JORDAN.debts[0].b) + int(JORDAN.debts[1].b) + int(JORDAN.debts[2].b), "hint": "$2,400 + $600 + $3,000."},
			{"name": "Total minimums each month", "ans": min_total(JORDAN.debts), "hint": "$60 + $50 + $60."}]})
	await T.ask("delgado", {"text": "Which of Jordan’s debts hurts most?", "opts": [
		["The credit card: the highest rate, and almost at its limit.", 1, "Right. 20.99%, and $2,400 of $2,500 used."],
		["The phone: it’s 0%.", 0, "0% costs nothing extra. It’s the gentlest one."],
		["The line of credit, because it’s the biggest.", 0, "Biggest, but at 9.5%, less than half the card’s rate."]]}, "q-hurts", "Which debt hurts most")


func rosaq(T) -> void:
	await quest(T, "Rosa is back. She has a question.", "rosa")
	await T.say("rosa", ["I got the $300. The car is fixed!", "But I never asked Mr. Quill much. What should I have asked first?"])
	await T.ask("rosa", {"text": "What should I ask before I borrow?", "opts": [
		["What will it cost in total? Can I pay it back on time? Do I really need it now?", 1, "The total cost… I never asked that."],
		["How fast can I get it?", 0, "Fast is what he sold. Cost is what matters."],
		["Nothing. A loan is a loan.", 0, "Loans can cost very different amounts."]]}, "story-rosaq", "Rosa: questions before borrowing")
	await T.say("rosa", ["The paper says “Total cost: $67.” For two weeks. Is that a lot?", "I really don’t know."])
	await T.say("you", "Next class is about the cost of borrowing. I’ll find out.")
	story(T.S).rosa2 = 1
	T.toast("Added to your Case file: Rosa’s loan")
	T.save()


func end1(T) -> void:
	await quest(T, "Check in with Ms. Delgado", "delgado")
	await T.say("delgado", ["Now do Step 1 of your project: list your client’s debts.", "Next time: what those debts really cost."])


func cost(T) -> void:
	await quest(T, "Ms. Delgado wants to show you what debt costs", "delgado")
	await T.say("delgado", ["One month’s interest = balance × rate ÷ 12. Let’s do Jordan’s three debts."])
	var d: Array = JORDAN.debts
	var fields := []
	var total := 0
	for x in d:
		var i := month_int(int(x.b), float(x.r))
		total += i
		fields.append({"name": str(x.name), "sub": "%s × %s ÷ 12" % [Money.fmt_w(int(x.b)), _rate(float(x.r))], "ans": i, "hint": "%s × %s ÷ 12." % [Money.fmt_w(int(x.b)), str(x.r)]})
	fields.append({"name": "Total interest this month", "ans": total, "hint": "Add the three."})
	await Kit.calc2(T, {"title": "One month’s interest", "key": "q-cost", "label": "One month’s interest on each debt",
		"show": func(body): _case_doc(T, body), "intro": "One month’s interest = balance × rate ÷ 12.", "fields": fields})


func trap(T) -> void:
	await quest(T, "Sam from the bank has a story about minimum payments", "sam")
	await T.say("sam", ["I had $1,000 on a card at 20.99%. Minimum: 2.5% of the balance or $10.", "I stopped using the card and paid only the minimum. Guess how long it took."])
	var A := sam_min(100000)
	var B := sam_min(100000, 10000)
	await Kit.calc2(T, {"title": "The minimum-payment trap", "key": "q-trap", "label": "The minimum-payment trap",
		"intro": "Minimum only: %d months. $100 a month: %d months.\nInterest paid: minimum only %s; $100 a month %s." % [int(A.months), int(B.months), Money.fmt(int(A.interest)), Money.fmt(int(B.interest))],
		"fields": [
			{"name": "First month’s interest on $1,000", "ans": month_int(100000, 0.2099), "hint": "$1,000 × 0.2099 ÷ 12."},
			{"name": "Interest saved by paying $100 a month", "ans": int(A.interest) - int(B.interest), "alts": [150500], "hint": "%s − %s." % [Money.fmt(int(A.interest)), Money.fmt(int(B.interest))]}]})
	await T.ask("sam", {"text": "A student says: “As long as I pay the minimum, I’m keeping up.” What’s wrong with that?", "opts": [
		["Most of each minimum is interest. $1,000 took 15 years and cost more than $1,000 in interest.", 1, "Fifteen years. I was keeping up with the bank’s profits."],
		["Nothing. The minimum is enough.", 0, "It keeps the account in good standing, but barely moves the debt."],
		["The minimum gets bigger every month.", 0, "It gets smaller as the balance shrinks. That’s why it takes so long."]]}, "q-keepup", "Minimum payments: “keeping up”?")


func rosa2(T) -> void:
	await quest(T, "Rosa has her Quick Cash receipts. Take a look.", "rosa")
	await T.say("rosa", ["I paid back the $300 plus $67. Then I was short for rent, so I borrowed again. Then again.", "Three loans, three paydays in a row."])
	await Kit.calc2(T, {"title": "What Rosa’s loans cost", "key": "story-rosacost", "label": "Rosa’s loans: the fees vs. a card",
		"intro": "Three Quick Cash loans of $300, two weeks each. Total cost each time: $67.",
		"fields": [
			{"name": "Total Rosa paid in fees", "ans": int(ROSA.loans) * charged(int(ROSA.amt)), "hint": "3 × $67."},
			{"name": "One month’s interest on $300 on a 20.99% card", "ans": month_int(int(ROSA.amt), 0.2099), "hint": "$300 × 0.2099 ÷ 12."}]})
	await T.say("you", ["You paid %s in six weeks, and you still owe $300." % Money.fmt(int(ROSA.loans) * charged(int(ROSA.amt))), "Even a 20.99%% card would cost about %s a month. Paying the loan back leaves you short, so you borrow again." % Money.fmt(month_int(int(ROSA.amt), 0.2099))])
	await T.say("rosa", "A cycle. I’m stuck in a cycle.")
	story(T.S).cycle = 1
	T.toast("Added to your Case file: the cycle")
	T.save()


func end2(T) -> void:
	await quest(T, "Tell Ms. Delgado about Rosa", "delgado")
	await T.say("delgado", ["$67 for two weeks on $300? Hmm. Keep that receipt. We’ll come back to it.", "Now do Step 2 of your project: what your client’s debts cost.", "Next time: credit scores."])


func score(T) -> void:
	await quest(T, "Ms. Delgado wants to talk about credit scores", "delgado")
	await T.say("delgado", ["A credit score runs from 300 to 900. Lenders use it to decide whether to lend to you, and at what rate.", "Five things shape it: payment history, utilization, length of history, types of credit, and new applications."])
	await Kit.sort(T, {"title": "Jordan’s credit check", "kind": "factors", "key": "q-factors", "label": "Jordan’s score: helping or hurting",
		"show": func(body): _case_doc(T, body), "intro": "Is each one helping or hurting Jordan’s score?",
		"bins": [{"id": "help", "label": "Helping"}, {"id": "hurt", "label": "Hurting"}],
		"items": [
			{"id": "i0", "text": "Late on the credit card twice this year", "bin": "hurt", "why": "Payment history matters most."},
			{"id": "i1", "text": "Using $2,400 of a $2,500 limit", "bin": "hurt", "why": "That’s 96% utilization."},
			{"id": "i2", "text": "A card, a line of credit and financing, all open", "bin": "help", "why": "A mix of credit, used well, helps."},
			{"id": "i3", "text": "No new credit applications this year", "bin": "help", "why": "Few applications look steady."}]})
	await Kit.calc2(T, {"title": "Credit utilization", "key": "q-util", "label": "Credit utilization", "intro": "Utilization = balance ÷ limit.",
		"fields": [
			{"name": "Jordan: $2,400 of $2,500", "ans": pct(240000, 250000), "fmt": func(c): return _pct(int(c)), "hint": "2,400 ÷ 2,500 × 100.", "placeholder": "like 96"},
			{"name": "Morgan: $300 of $2,000", "ans": pct(30000, 200000), "fmt": func(c): return _pct(int(c)), "hint": "300 ÷ 2,000 × 100.", "placeholder": "like 15"}]})
	await T.ask("delgado", WHO_QS[2], "q-nocredit", "Avoiding credit: a great score?")



func flyer(T) -> void:
	await quest(T, "Mr. Quill is handing out flyers at Quick Cash. Take a look.", "quill")
	await T.say("quill", ["Bad credit? Quick Cash has a NEW service: the Credit Booster!"])
	await Kit.inspect(T, {"title": "The Credit Booster flyer", "kind": "flyer", "key": "story-flyer", "label": "The Credit Booster: what is wrong", "find": "Find the 4 problems", "cols": 3,
		"intro": "Tap every line that is false, or that would hurt a credit score.", "spots": SUPER_SPOTS})
	await T.say("quill", ["Well. The Booster is… still in development. Excuse me."])
	await T.say("rosa", ["Look, my receipt. “Fee: $14 per $100.” Then a “fast-cash fee,” $25. I didn’t see that part.", "Is that extra fee even allowed?"])
	story(T.S).flyer = 1
	T.toast("Added to your Case file: the flyer and the fast-cash fee")
	T.save()


func _score_round(T, key: String, n: int) -> void:
	var m := ms(T.S)
	if not (m.rounds as Dictionary).has(key):
		var model = load("res://games/debtdetective/scoreit.gd").new()
		var t: String = await play_floor(T, model, 1, "delgado", {"title": "Score It: credit check night",
			"stakes": "It never changes your plan. Skipping is okay."})
		var sc := int(last_floor.get("good", 0)) if t != "skip" else 0
		m.rounds[key] = {"tier": t, "score": sc}
		T.log_line("Score It (Chapter 3): %s, %d sorted." % [Kit.TIER_WORD.get(t, t), sc])
		T.save()
		T.refresh()
	var t := str(m.rounds[key].tier)
	await T.say("delgado", "Faster than my credit report loads. Impressive." if t == "great" else ("Nicely done." if t == "ok" else ("Another time!" if t == "skip" else "Paying on time and keeping balances low matter most.")))


func rnd3(T) -> void:
	await quest(T, "Ms. Delgado is making a credit-habits poster. Help her sort.", "delgado")
	await _score_round(T, "ch3", 3)
	await T.say("delgado", ["Now do Step 3 of your project: your client’s credit score check.", "Next time: the plan. And we look at that receipt."])


func tools(T) -> void:
	await quest(T, "Ms. Delgado has two more tools for you", "delgado")
	await T.say("delgado", ["Debt-to-income: monthly debt payments ÷ gross monthly income. Lenders look at it.", "And payday loans: in Alberta they can cost up to $14 per $100 for about two weeks. That’s the total cost, fees included. $42 on $300 is about 364% a year."])
	await Kit.calc2(T, {"title": "Jordan: ratio and the car repair", "key": "q-tools", "label": "Debt-to-income and the car repair",
		"show": func(body): _tools_card(T, body); _case_doc(T, body), "intro": "Use the tools card and Jordan’s case.",
		"fields": [
			{"name": "Debt-to-income ratio", "sub": "$170 ÷ $3,000", "ans": pct(min_total(JORDAN.debts), int(JORDAN.income)), "fmt": func(c): return _pct(int(c)), "alts": [570], "hint": "170 ÷ 3,000 × 100.", "placeholder": "like 5.67"},
			{"name": "Payday loan for the $300 repair (2 weeks)", "ans": payday_max(30000), "hint": "$300 ÷ 100 × $14."},
			{"name": "Line of credit for the $300 repair (2 weeks, 9.5%)", "ans": loc_cost(30000, 0.095, 14), "hint": "$300 × 0.095 × 14 ÷ 365."}]})


func _plan_panel(T, m: Dictionary) -> void:
	var st := {"order": [], "tried": m.get("plans", []), "done_cb": Callable(), "done": false, "content": null}
	var add := func(order):
		var k := "min" if order == null else ",".join(order)
		for t in st.tried:
			if str(t.k) == k:
				return
		var r := plan_of(order)
		st.tried.append({"k": k, "order": order, "months": int(r.months), "interest": int(r.interest)})
		m.plans = st.tried
		T.save()
	var draw := func(content: VBoxContainer) -> void:
		for c in content.get_children():
			content.remove_child(c)
			c.queue_free()
		content.add_child(T.ui.rich("Every month Jordan pays all three minimums ($170). The other [b]$230[/b] goes to [b]one[/b] debt at a time. When a debt is gone, its money moves to the next one. Tap the debts in the order you would pay them off."))
		var flow := HFlowContainer.new()
		flow.add_theme_constant_override("h_separation", 8)
		flow.add_theme_constant_override("v_separation", 8)
		for x in JORDAN.debts:
			var idx: int = (st.order as Array).find(str(x.id))
			var b: Button = T.ui.button(("%d. " % (idx + 1) if idx >= 0 else "") + "%s  %s at %s" % [str(x.name), Money.fmt_w(int(x.b)), _rate(float(x.r))])
			b.custom_minimum_size = Vector2(220, 48)
			var did := str(x.id)
			b.pressed.connect(func():
				var j: int = (st.order as Array).find(did)
				if j >= 0:
					st.order.remove_at(j)
				else:
					st.order.append(did)
				st.draw.call(content))
			flow.add_child(b)
		content.add_child(flow)
		var acts := HFlowContainer.new()
		acts.add_theme_constant_override("h_separation", 8)
		var run: Button = T.ui.button("Run this plan", true)
		run.disabled = (st.order as Array).size() != 3
		run.pressed.connect(func():
			add.call((st.order as Array).duplicate())
			st.order = []
			st.draw.call(content))
		acts.add_child(run)
		var mins: Button = T.ui.button("Minimums only")
		mins.pressed.connect(func():
			add.call(null)
			st.draw.call(content))
		acts.add_child(mins)
		var clr: Button = T.ui.button("Clear")
		clr.disabled = (st.order as Array).is_empty()
		clr.pressed.connect(func():
			st.order = []
			st.draw.call(content))
		acts.add_child(clr)
		content.add_child(acts)
		if (st.tried as Array).size():
			content.add_child(T.ui.label("Plans you tried", "Strong"))
			var max_i := 1
			for t in st.tried:
				max_i = maxi(max_i, int(t.interest))
			for t in st.tried:
				var row: HBoxContainer = T.ui.hbox(10)
				var nm: Label = T.ui.label(_order_name(t.order), "")
				nm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				row.add_child(nm)
				var bar := ProgressBar.new()
				bar.max_value = float(max_i)
				bar.value = float(int(t.interest))
				bar.custom_minimum_size = Vector2(160, 18)
				bar.show_percentage = false
				row.add_child(bar)
				row.add_child(T.ui.label(Money.fmt(int(t.interest)), "Strong"))
				content.add_child(row)
			var rows := []
			for t in st.tried:
				rows.append([_order_name(t.order), "%d months" % int(t.months), Money.fmt(int(t.interest))])
			Kit.table(T, content, rows, ["Plan", "Debt-free in", "Total interest"])
		else:
			content.add_child(T.ui.label("No plans yet. Try at least two.", "Muted"))
		var done_b: Button = T.ui.button("Done comparing", true)
		done_b.disabled = (st.tried as Array).size() < 2
		done_b.pressed.connect(func():
			st.done = true
			st.done_cb.call(st.tried))
		content.add_child(done_b)
	var build := func(p: Dictionary, done: Callable) -> void:
		var content: VBoxContainer = T.ui.vbox(8)
		p.body.add_child(content)
		st.content = content
		st.done_cb = done
		st.draw = draw
		draw.call(content)
	var solve := func(_how: String) -> void:
		if st.done:
			return
		add.call(avalanche(JORDAN.debts))
		add.call(snowball(JORDAN.debts))
		add.call(null)
		st.draw.call(st.content)
		st.done = true
		st.done_cb.call(st.tried)
	await T.box("plan", "Jordan’s $400 a month", build, solve, "", true)


func plan(T) -> void:
	await quest(T, "Build Jordan’s repayment plan", "delgado")
	await T.say("delgado", ["Avalanche: extra money to the highest rate first. Snowball: to the smallest balance first.", "Try both. Try your own order too. Then compare."])
	await _plan_panel(T, ms(T.S))
	var A := plan_of(avalanche(JORDAN.debts))
	var B := plan_of(snowball(JORDAN.debts))
	var M := plan_of(null)
	await Kit.calc2(T, {"title": "Compare the plans", "key": "q-compare", "label": "Avalanche, snowball and minimums",
		"show": func(body): Kit.table(T, body, [["Avalanche (card first)", "%d months" % int(A.months), Money.fmt(int(A.interest))], ["Snowball (phone first)", "%d months" % int(B.months), Money.fmt(int(B.interest))], ["Minimums only", "%d months" % int(M.months), Money.fmt(int(M.interest))]], ["Plan", "Debt-free in", "Interest"]),
		"intro": "Compare the plans.",
		"fields": [
			{"name": "Avalanche saves vs. snowball", "ans": int(B.interest) - int(A.interest), "hint": "%s − %s." % [Money.fmt(int(B.interest)), Money.fmt(int(A.interest))]},
			{"name": "Avalanche saves vs. minimums only", "ans": int(M.interest) - int(A.interest), "hint": "%s − %s." % [Money.fmt(int(M.interest)), Money.fmt(int(A.interest))]}]})
	var adv: Dictionary = await Kit.pick(T, {"id": "method", "title": "Our advice for Jordan", "kind": "pickmethod",
		"intro": "Both plans take 17 months and save over $1,100 compared with minimums only.",
		"options": [
			{"k": "avalanche", "title": "Avalanche", "lines": [["First", "Credit card (20.99%)"], ["Interest", Money.fmt(int(A.interest))]]},
			{"k": "snowball", "title": "Snowball", "lines": [["First", "Phone ($600)"], ["Interest", Money.fmt(int(B.interest))], ["First win", "Month %d" % int(B.off.phone)]]}],
		"reason": "Why? Use cost and motivation."})
	ms(T.S).method = str(adv.pick)
	T.save()


func proof(T) -> void:
	await quest(T, "Check Rosa’s receipt against the payday rule", "rosa")
	await Kit.check(T, {"title": "Rosa’s Quick Cash receipt", "kind": "receipt", "key": "story-receipt", "label": "Rosa’s receipt: the fast-cash fee",
		"intro": "The rule: the total cost of a payday loan can be at most $14 per $100, fees included. Dispute the line that breaks it, or sign if it’s all fine.",
		"show": func(body): _tools_card(T, body),
		"head": "QUICK CASH · Loan receipt  ·  Rosa · due in 2 weeks",
		"rows": [
			{"k": "amt", "name": "Borrowed", "val": Money.fmt_w(int(ROSA.amt))},
			{"k": "fee", "name": "Fee: $14 per $100", "val": Money.fmt(payday_max(int(ROSA.amt)))},
			{"k": "fast", "name": "Fast-cash fee", "sub": "for getting it in 15 minutes", "val": Money.fmt(int(ROSA.fast))},
			{"k": "tot", "name": "Total to repay", "val": Money.fmt(int(ROSA.amt) + charged(int(ROSA.amt)))}],
		"root": "fast", "follows": {"tot": true},
		"explain": {"amt": "Rosa borrowed $300. That’s right.", "fee": "$300 ÷ 100 × $14 = $42. That’s the most allowed."},
		"rightLine": "The $14 per $100 is already the most it can cost. A $25 fee on top breaks the cap.",
		"signLabel": "Sign: it’s fine", "disputeLabel": "Dispute this line"})
	var fields := []
	for x in RECEIPTS:
		fields.append({"name": "%s: the most Quick Cash could charge" % str(x.name), "ans": payday_max(int(x.amt)), "hint": "%s ÷ 100 × $14." % Money.fmt_w(int(x.amt))})
	fields.append({"name": "Total overcharged", "sub": "Rosa’s 3 loans + Mo + Dev, $25 each", "ans": over_total(), "hint": "5 × $25."})
	await Kit.calc2(T, {"title": "Every receipt, proven", "key": "story-proof", "label": "Proving the overcharges",
		"show": func(body): _tools_card(T, body); _receipt_doc(T, body, "Mo", 20000); _receipt_doc(T, body, "Dev", 50000),
		"intro": "Mo and Dev brought their receipts too. Each one has the same $25 fast-cash fee.", "fields": fields})
	await quest(T, "Take the proof to Councillor Wright at Town Hall", "mayor")
	await T.say("mayor", ["Five receipts. Each one over the legal limit by $25. That’s %s." % Money.fmt(over_total()), "Mr. Quill will refund every dollar."])
	story(T.S).proof = 1
	T.save()
	await Kit.hero(T, {"who": "mayor", "lines": ["And from now on, every lender in town posts the full cost in dollars, before anyone signs.", "We’ll call it the %s Know-the-Cost Rule." % T.player_name()],
		"medal": "Debt Detective badge", "kicker": "Case closed", "title": "The %s Know-the-Cost Rule" % T.player_name(),
		"thanks": [["rosa", "My $75 came back. It’s the start of my emergency fund."]], "reply": ["Thanks! Ask what it costs. Every time."]})
	story(T.S).hero = 1
	story(T.S).quillOut = 0
	T.refresh()


func debt_talk(T) -> void:
	var m := ms(T.S)
	m.scene = "talk"
	T.refresh()
	await quest(T, "Go to the School for the Grade 8 Debt Talk", "delgado")
	await T.say("delgado", ["Welcome to “What we wish we knew about debt.” Grade 8s, ask our Debt Detective anything."])
	if m.get("talk") == null:
		m.talk = {"got": 0, "asked": {}}
	var Qs := [
		["q-talk-min", "g8lily", {"text": "If I just pay the minimum on my card, I’m fine, right?", "opts": [
			["Not really. $1,000 at the minimum took about 15 years and $1,614 in interest.", 1, "Fifteen YEARS? Okay. Pay more."],
			["Yes, the minimum is the safe choice.", 0, "Safe for the account, costly for you."],
			["Only if the minimum is $10.", 0, "It’s about the interest, not the size."]]}],
		["q-talk-score", "g8omar", {"text": "Should I avoid credit so my score stays perfect?", "opts": [
			["No history can mean no score. Use one card lightly and pay it in full every month.", 1, "So, a little credit, used well."],
			["Yes. No credit, perfect score.", 0, "Lenders need a history to judge."],
			["Get five cards at once instead.", 0, "Many applications can lower a score."]]}],
		["q-talk-fast", "g8zoe", {"text": "I need $300 fast. Payday loan or line of credit?", "opts": [
			["A line of credit: about $1 for two weeks, not $42. Better still, an emergency fund.", 1, "Forty times cheaper. Got it."],
			["A payday loan. It’s fastest.", 0, "Fast costs $42 here, and the cycle is real."],
			["Borrow from three payday shops.", 0, "That’s how the cycle starts."]]}],
		["q-talk-plan", "g8ben", {"text": "Avalanche or snowball, which is better?", "opts": [
			["Both beat minimums. Avalanche costs least; snowball gives a quick win. Pick one and stick with it.", 1, "Pick one and stick with it. Nice."],
			["Snowball always costs less.", 0, "For Jordan it cost about $57 more."],
			["Neither; pay minimums on everything.", 0, "Minimums took 46 months and $1,712."]]}]]
	for q in Qs:
		if (m.talk.asked as Dictionary).has(q[0]):
			continue
		var r: Dictionary = await T.ask(q[1], q[2], q[0], "Grade 8 Debt Talk: " + str(q[2].text))
		m.talk.asked[q[0]] = 1
		if r.first:
			m.talk.got = int(m.talk.got) + 1
		T.save()
		T.refresh()
	m.win = int(m.talk.got) >= POINTS_TO_WIN
	T.save()
	await T.say("delgado", "Every Grade 8 left with an answer they can use. Great talk." if m.win else "A good talk! A few answers need work. You can replay this chapter from the Menu.")
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your credit plan to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	await T.typed({"id": "rules", "title": "My credit rules from 18", "prompt": "Write your three credit rules from age 18. Add why for one of them.", "min": 20})
	await finish(T, bool(m.get("win", false)))
	await T.say("you", ["At the start I trusted: %s." % (str(m.get("entry", "")) if str(m.get("entry", "")) != "" else "—"), "Now I ask what it costs in dollars, every time."])
	await T.say("delgado", [("Case closed, and a rule named after you!" if m.win else "Case closed! Next time, answer every Grade 8."), "Your My Plan wall has a new page.", "Now do Step 4 of your project: your client’s plan.", "Show your teacher your report: Menu, then Report for my teacher."])


# ── Between lessons ──
func helps() -> Array:
	return [
		{"id": "mm9-kinds", "who": "dev", "after": 0, "pay": 600, "label": "Kinds of credit", "ask": "Card, loan, line of credit… which is which? Can you sort these?"},
		{"id": "mm9-q", "who": "grandpa", "after": 0, "pay": 500, "label": "Credit questions", "ask": "Help an old man with a question about credit?"},
		{"id": "mm9-int", "who": "avery", "after": 1, "pay": 800, "label": "One month’s interest", "ask": "How much interest will my card charge this month?"},
		{"id": "mm9-min", "who": "jas", "after": 1, "pay": 800, "label": "The minimum payment", "ask": "What’s the minimum payment on my card? The rule is 2.5% or $10."},
		{"id": "mm9-util", "who": "sam", "after": 2, "pay": 800, "label": "Credit utilization", "ask": "A customer asked about their credit utilization. Can you work it out?"},
		{"id": "mm9-habit", "who": "librarian", "after": 2, "pay": 600, "label": "Helps or hurts a score", "ask": "A patron asked which habits help a credit score. Can you sort these?"},
		{"id": "mm9-dti", "who": "worker", "after": 3, "pay": 800, "label": "Debt-to-income", "ask": "The bank asked for my debt-to-income ratio. What is it?"},
		{"id": "mm9-payday", "who": "nurse", "after": 3, "pay": 1000, "label": "Payday loan or line of credit", "ask": "My car needs a repair. Payday loan or my line of credit?"},
		{"id": "mm9-game", "who": "mayor", "after": 2, "pay": 800, "label": "An extra Score It round", "ask": "We’re making a credit poster for the library. Want to sort some habits?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"mm9-kinds":
			var r := rng(seed * 31 + 9)
			rnd(r)
			var t := pick_n(r, KINDS, 4)
			var items := []
			for i in t.size():
				items.append({"id": "i%d" % i, "text": t[i][0], "bin": t[i][1]})
			var g: String = await Kit.sort(T, {"title": "Help Dev: what kind of credit?", "kind": "help-sort", "leave": true, "label": "Help: kinds of credit",
				"intro": "Match each one to a kind of credit.",
				"bins": [{"id": "card", "label": "Credit card"}, {"id": "loc", "label": "Line of credit"}, {"id": "loan", "label": "Loan"}, {"id": "later", "label": "Pay later"}], "items": items})
			await T.say("dev", "So my phone plan is a kind of credit too. Huh.")
			return g
		"mm9-q":
			var q: Dictionary = WHO_QS[seed % 2]
			return str((await T.ask("grandpa", q, "", "")).tier)
		"mm9-int":
			var t2 := int_task(seed)
			var g2: String = await Kit.calc2(T, {"title": "Help Avery: one month’s interest", "key": "help-int", "label": "Help: one month’s interest",
				"intro": "Avery owes %s at %s a year." % [Money.fmt_w(int(t2.b)), _rate(float(t2.r))],
				"fields": [{"name": "Interest this month", "ans": int(t2.i), "hint": "%s × %s ÷ 12." % [Money.fmt_w(int(t2.b)), str(t2.r)]}]})
			await T.say("avery", "That’s just for one month? I’m paying more than the minimum.")
			return g2
		"mm9-min":
			var t3 := min_task(seed)
			var g3: String = await Kit.calc2(T, {"title": "Help Jas: the minimum payment", "key": "help-min", "label": "Help: the minimum payment",
				"intro": "Jas’s balance is %s. The minimum is 2.5%% of the balance or $10, whichever is more." % Money.fmt_w(int(t3.b)),
				"fields": [{"name": "Minimum payment", "ans": int(t3.m), "hint": "0.025 × %s. If that’s under $10, it’s $10." % Money.fmt_w(int(t3.b))}]})
			await T.say("jas", "And paying only that takes years. I’ll pay more.")
			return g3
		"mm9-util":
			var t4 := util_task(seed)
			var g4: String = await Kit.calc2(T, {"title": "Help Sam: credit utilization", "key": "help-util", "label": "Help: credit utilization",
				"intro": "Balance %s, limit %s." % [Money.fmt_w(int(t4.b)), Money.fmt_w(int(t4.lim))],
				"fields": [{"name": "Credit utilization (%)", "ans": int(t4.u), "fmt": func(c): return _pct(int(c)), "hint": "%s ÷ %s, then × 100." % [Money.fmt_w(int(t4.b)), Money.fmt_w(int(t4.lim))], "placeholder": "like 45"}]})
			await T.say("sam", "That’s high. I’ll suggest paying it down." if int(t4.u) > 3000 else "Nice and low. Good habit.")
			return g4
		"mm9-habit":
			var r2 := rng(seed * 37 + 13)
			rnd(r2)
			var help_items := HABITS.filter(func(x): return x[1] == "help")
			var hurt_items := HABITS.filter(func(x): return x[1] == "hurt")
			var t5 := pick_n(r2, pick_n(r2, help_items, 2) + pick_n(r2, hurt_items, 2), 4)
			var items2 := []
			for i in t5.size():
				items2.append({"id": "i%d" % i, "text": t5[i][0], "bin": t5[i][1]})
			var g5: String = await Kit.sort(T, {"title": "Help Mx. Lin: helps or hurts?", "kind": "help-sort", "leave": true, "label": "Help: helps or hurts a score",
				"intro": "Does each habit help or hurt a credit score?",
				"bins": [{"id": "help", "label": "Helps"}, {"id": "hurt", "label": "Hurts"}], "items": items2})
			await T.say("librarian", "I’ll make a display. “Pay on time” in very large letters.")
			return g5
		"mm9-dti":
			var t6 := dti_task(seed)
			var g6: String = await Kit.calc2(T, {"title": "Help Mo: debt-to-income ratio", "key": "help-dti", "label": "Help: debt-to-income",
				"intro": "Mo earns %s a month before deductions. His debt payments are %s a month." % [Money.fmt_w(int(t6.inc)), Money.fmt_w(int(t6.pay))],
				"fields": [{"name": "Debt-to-income ratio (%)", "ans": int(t6.d), "fmt": func(c): return _pct(int(c)), "alts": [roundi(float(t6.d) / 10.0) * 10], "hint": "%s ÷ %s, then × 100." % [Money.fmt_w(int(t6.pay)), Money.fmt_w(int(t6.inc))], "placeholder": "like 25"}]})
			await T.say("worker", "That’s what the bank will look at. Good to know first.")
			return g6
		"mm9-payday":
			var t7 := payday_task(seed)
			var g7: String = await Kit.calc2(T, {"title": "Help Nurse Kaur: compare the cost", "key": "help-payday", "label": "Help: payday loan or line of credit",
				"show": func(body): _tools_card(T, body), "intro": "She needs %s for two weeks." % Money.fmt_w(int(t7.amt)),
				"fields": [
					{"name": "Payday loan cost ($14 per $100)", "ans": int(t7.pd), "hint": "%s ÷ 100 × $14." % Money.fmt_w(int(t7.amt))},
					{"name": "Line of credit cost (9.5% a year, 14 days)", "ans": int(t7.loc), "hint": "%s × 0.095 × 14 ÷ 365." % Money.fmt_w(int(t7.amt))}]})
			await T.say("nurse", "The line of credit, then. And I’ll start an emergency fund.")
			return g7
		"mm9-game":
			var model = load("res://games/debtdetective/scoreit.gd").new()
			var t: String = await play_floor(T, model, 3, "delgado", {"title": "Score It: an extra round",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	await T.say("", "A letter from Ms. Delgado.")
	match k:
		"int":
			var t := int_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Delgado", "key": "mail-%d-int" % ch, "label": "Town Mail: one month’s interest",
				"intro": "“%s owing at %s. Interest this month?”" % [Money.fmt_w(int(t.b)), _rate(float(t.r))],
				"fields": [{"name": "Interest this month", "ans": int(t.i), "hint": "Balance × rate ÷ 12."}]})
		"min":
			var m := min_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Delgado", "key": "mail-%d-min" % ch, "label": "Town Mail: a minimum payment",
				"intro": "“A balance of %s. Minimum: 2.5%% or $10, whichever is more?”" % Money.fmt_w(int(m.b)),
				"fields": [{"name": "Minimum payment", "ans": int(m.m), "hint": "0.025 × the balance, at least $10."}]})
		"util":
			var u := util_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Delgado", "key": "mail-%d-util" % ch, "label": "Town Mail: credit utilization",
				"intro": "“%s used of a %s limit. Utilization?”" % [Money.fmt_w(int(u.b)), Money.fmt_w(int(u.lim))],
				"fields": [{"name": "Utilization (%)", "ans": int(u.u), "fmt": func(c): return _pct(int(c)), "hint": "Balance ÷ limit × 100.", "placeholder": "like 45"}]})
		"dti":
			var d := dti_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Delgado", "key": "mail-%d-dti" % ch, "label": "Town Mail: debt-to-income",
				"intro": "“Income %s a month, debt payments %s. Ratio?”" % [Money.fmt_w(int(d.inc)), Money.fmt_w(int(d.pay))],
				"fields": [{"name": "Debt-to-income (%)", "ans": int(d.d), "fmt": func(c): return _pct(int(c)), "alts": [roundi(float(d.d) / 10.0) * 10], "hint": "Payments ÷ income × 100.", "placeholder": "like 25"}]})
		"payday":
			var p := payday_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "kicker": "Ms. Delgado", "key": "mail-%d-payday" % ch, "label": "Town Mail: a payday loan’s cost",
				"intro": "“Borrowing %s for two weeks. Most a payday loan can cost?”" % Money.fmt_w(int(p.amt)),
				"fields": [{"name": "Payday cost ($14 per $100)", "ans": int(p.pd), "hint": "Amount ÷ 100 × $14."}]})
	var q: Dictionary = WHO_QS[seed % WHO_QS.size()]
	return str((await T.ask("grandpa", q, "", "")).tier)


func gossip() -> Array:
	return GOSSIP


func idle(pid: String, S: Dictionary, _T) -> Variant:
	var s := story(S)
	var done := bool(ms(S).get("finished", false))
	match pid:
		"delgado": return "Ask what it costs, in dollars. Every time." if done else "Your next goal is on the gold line at the top."
		"quill": return "Quick Cash! Cash in 15 minutes! Fees… apply."
		"rosa": return "My emergency fund: $95 and growing." if s.has("hero") else ("Three loans in a row. I need a way out." if s.has("cycle") else ("The car runs! The fee was “small,” he said." if s.has("rosa1") else "Hi neighbour!"))
		"worker": return "Quick Cash refunded my $25. Know the cost!" if s.has("hero") else "Hard hats on!"
		"dev": return "Refunded! The fast-cash fee was never allowed." if s.has("hero") else "Paid $95 to borrow $500. That’s normal, right?"
		"sam": return "Pay the full balance and a card costs nothing. Pay the minimum and it costs years."
		"grandpa": return "Nothing that fast is cheap."
		"avery": return "Pay later still means pay."
		"g8lily": return "Paying the minimum is fine, right?"
		"g8omar": return "Is no credit the best credit?"
		"g8zoe": return "What if I need money fast?"
		"g8ben": return "Avalanche? Snowball? Is this about winter?"
	return null


func use(thing: String, T) -> void:
	match thing:
		"table":
			await T.say("", "The kitchen table. Good for paperwork.")
		_:
			await super.use(thing, T)


# ── The Bag and the report ──
func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("rosa1"):
		li.append("Rosa: borrowed $300 at Quick Cash for a car repair. Mr. Quill said the fee was “small.”")
	if s.has("rosa2"):
		li.append("Rosa’s paper: “Total cost: $67” for two weeks.")
	if s.has("cycle"):
		li.append("The cycle: three loans in a row, %s in fees, and she still owes $300. A card would cost about %s a month." % [Money.fmt(int(ROSA.loans) * charged(int(ROSA.amt))), Money.fmt(month_int(int(ROSA.amt), 0.2099))])
	if s.has("flyer"):
		li.append("The Credit Booster: “erase late payments,” “apply for 5 cards,” “max out,” “900 guaranteed.” All false or harmful. And Rosa’s receipt has a $25 fast-cash fee on top of $14 per $100.")
	if s.has("proof"):
		li.append("Proof: five receipts, each $25 over the cap. %s refunded." % Money.fmt(over_total()))
	if s.has("hero"):
		li.append("The %s Know-the-Cost Rule: every lender posts the full cost in dollars, before you sign." % nm)
	return li


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var s := story(S)
	var it := []
	it.append({"name": "Jordan’s case", "about": "The brief’s case (sample)", "view": func(body): _case_doc(T, body)})
	it.append({"name": "Tools card", "about": "Interest, utilization, ratio, payday", "view": func(body): _tools_card(T, body)})
	if s.has("rosa1"):
		it.append({"name": "Case file", "about": "The 15-minute loan", "view": func(body):
			for l in _notes(S, T.player_name()):
				body.add_child(T.ui.rich(l))
			})
	if s.has("hero"):
		it.append({"name": "Debt Detective badge", "about": "The %s Know-the-Cost Rule" % T.player_name(),
			"view": func(body): body.add_child(T.ui.label("Debt Detective\nAsk what it costs, in dollars. Every time.", "Strong"))})
	return it


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	var head := [["Case", "Jordan"]]
	if str(m.get("method", "")) != "":
		head.append(["Advice", str(m.method)])
	if bool(m.get("finished", false)):
		head.append(["Grade 8 Debt Talk", "%d of 4 (%s)" % [int(m.talk.got), "every student helped" if m.win else "goal not reached"]])
	head.append(["First answer, which sign to trust", str(m.get("entry", "")) if str(m.get("entry", "")) != "" else "—"])
	var out := [{"title": "Debt Detective", "rows": head}]
	if (m.get("plans", []) as Array).size():
		var rows := []
		for t in m.plans:
			rows.append([_order_name(t.order), "%d months" % int(t.months), Money.fmt(int(t.interest))])
		out.append({"title": "Plans tried", "rows": rows})
	var rd := []
	for k in m.rounds:
		var x: Dictionary = m.rounds[k]
		rd.append(["Chapter 3", str(int(x.get("score", 0))), str(Kit.TIER_WORD.get(str(x.get("tier", "")), str(x.get("tier", ""))))])
	if rd.size():
		out.append({"title": "Score It", "rows": rd})
	out.append({"title": "The 15-minute loan", "text": ("Solved: proved every Quick Cash receipt broke the $14-per-$100 cap; the town got refunds and a rule named after them." if s.has("hero") else ("Found the Credit Booster’s problems." if s.has("flyer") else ("Collecting clues." if s.has("rosa1") else "Not started.")))})
	return out


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var method := str(m.get("method", ""))
	var rules := str(S.typed.get("rules", {}).get("text", ""))
	return ["Debt Detective", "Jordan: %s. My rules: %s" % [method if method != "" else "—", rules.substr(0, 140) if rules != "" else "—"]]
