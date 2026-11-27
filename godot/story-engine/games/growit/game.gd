# Grow It: The Sure Thing Fund — CEFL Grade 8 Money, Interest, and Credit, LO 8-MM.
# The v1 mission (public/materials/cefl/town/missions/8-money-management.js) on the v2 town. Four chapters, one after each
# project step: Fixed and variable costs (a budget) · Simple interest · Compound interest · Saving or investing (risk and
# return). You pick one of the project's income cards, build a budget that funds a short-term goal, and decide where two
# pots of money go.
# Model: the cards (A age 14 $180, B age 16 $511, C age 17 $767 a month) with fixed and variable costs; simple interest
# I = P × r × t and compound A = P(1 + r)^t, compounded yearly (workbook); sample rates: savings account 2%, a 5-year GIC
# 3.5% (locked in), an investment fund with seeded yearly returns from −15% to +20%. Pot 1 is your monthly savings for the
# short-term goal, needed in 1 year; Pot 2 is a lump sum for the long-term goal, needed in 5 years. Win = both goals met.
# Side story, "The Sure Thing Fund": Dev's cousin heard about a fund paying "50% a year, guaranteed, no risk" → the
# brochure's claim next to real interest → its "compound" table is wrong, Dev can't take his money out, and the flyer is
# full of red flags; the seller is Mr. Vance → at the Money Fair you show the town the red flags, Dev gets his money back,
# and the bank's red-flag card is named after you.
# Simplifications (v1's): rates and prices are samples; Pot 1 earns interest on about half its money for the year; no fees
# or taxes on interest. Not in v2 yet: the Money Fair lanyard for the closet.
# The Interest Sprint is a live floor (games/growit/sprint.gd); it never changes your goals.
extends "res://games/cefl_town/mission.gd"

const GameKit = preload("res://games/cefl_town/panelgames/g8inc.gd")


static func fmt(c) -> String:
	return Kit.fmt(c)


static func fmtW(c) -> String:
	return Kit.fmtW(c)


# ── Model (no nodes). Money in cents. ──
static func simpleInt(P: int, r: float, t: int) -> int:
	return roundi(float(P) * r * float(t))


## Year by year, rounded to the cent each year (the workbook's table).
static func compoundVal(P: int, r: float, t: int) -> int:
	var v := P
	for _i in t:
		v = roundi(float(v) * (1.0 + r))
	return v


const CARDS := {
	"A": {"label": "Card A: age 14, babysitting and yard work", "income": 18000,
		"fixed": [["phone", "Phone (your share)", 2500], ["rec", "Rec centre pass", 1500]],
		"variable": [["food", "Snacks and food out", 4000], ["games", "Games and apps", 3000], ["clothes", "Clothes", 2500]],
		"short": {"name": "new headphones", "price": 66000}, "long": {"name": "a used bike at 19", "lump": 100000, "from": "a gift from Grandpa"}},
	"B": {"label": "Card B: age 16, part-time job (10 hours a week)", "income": 51100,
		"fixed": [["phone", "Phone plan", 3500], ["bus", "Bus pass", 4000], ["music", "Music streaming", 1100], ["gym", "Gym", 3400]],
		"variable": [["food", "Food out", 12000], ["games", "Games", 7000], ["clothes", "Clothes", 8000]],
		"short": {"name": "a used bike", "price": 180000}, "long": {"name": "a car at 21", "lump": 200000, "from": "your savings so far"}},
	"C": {"label": "Card C: age 17, part-time job (15 hours a week)", "income": 76700,
		"fixed": [["phone", "Phone plan", 4500], ["bus", "Bus pass", 4000], ["music", "Music streaming", 1100]],
		"variable": [["food", "Food out", 15000], ["fun", "Fun and outings", 12000], ["clothes", "Clothes", 10000]],
		"short": {"name": "a laptop for school", "price": 420000}, "long": {"name": "college in 5 years", "lump": 300000, "from": "your savings so far"}}
}

const FLOOR := 0.5


static func sumOf(list: Array) -> int:
	var t := 0
	for x in list:
		t += int(x[2])
	return t


static func savingsOf(card: String, vars: Dictionary) -> int:
	var c: Dictionary = CARDS[card]
	var t := int(c.income) - sumOf(c.fixed)
	for k in vars:
		t -= int(vars[k])
	return t


static func neededOf(card: String) -> int:
	return int(ceil(float(CARDS[card].short.price) / 12.0))


const PLACES := {
	"save": {"name": "Savings account", "rate": 0.02, "risk": "Low", "locked": false},
	"gic": {"name": "5-year GIC", "rate": 0.035, "risk": "Low (locked in for 5 years)", "locked": true},
	"fund": {"name": "Investment fund", "rate": null, "risk": "Higher: some years go down", "locked": false}
}

const RET := [-0.15, -0.05, 0.04, 0.08, 0.11, 0.15, 0.20]
const RW := [0.08, 0.12, 0.15, 0.2, 0.2, 0.15, 0.10]


static func fundYears(seed: int) -> Array:
	var rr := GameKit.gkRng(seed * 31 + 7)
	GameKit.gkRnd(rr)
	var out := []
	for _i in 5:
		var x := GameKit.gkRnd(rr)
		var a := 0.0
		var j := RET.size() - 1
		for k in RET.size():
			a += float(RW[k])
			if x < a:
				j = k
				break
		out.append(float(RET[j]))
	return out


## What the GIC reaches, rounded down to the dollar.
static func longGoal(card: String) -> int:
	return int(floor(float(compoundVal(int(CARDS[card].long.lump), 0.035, 5)) / 100.0) * 100.0)


## Run the two pots. pot1: save|fund (12 monthly deposits; about half the money earns a year's return).
## pot2: save|gic|fund (the lump sum, 5 years). Returns each pot's value, year by year, and whether each goal is met.
static func runPots(card: String, monthly: int, p1: String, p2: String, seed: int) -> Dictionary:
	var c: Dictionary = CARDS[card]
	var fy := fundYears(seed)
	var dep := monthly * 12
	var r1 := float(fy[0]) if p1 == "fund" else float(PLACES["save"].rate)
	var v1 := dep + roundi(float(dep) * r1 / 2.0)
	var v2 := int(c.long.lump)
	var years := []
	for i in 5:
		var r := float(fy[i]) if p2 == "fund" else float(PLACES[p2].rate)
		v2 = roundi(float(v2) * (1.0 + r))
		years.append({"y": i + 1, "r": r, "v": v2})
	var goal2 := longGoal(card)
	var goal1 := int(c.short.price)
	return {"fy": fy, "v1": v1, "goal1": goal1, "ok1": v1 >= goal1, "years": years, "v2": v2, "goal2": goal2, "ok2": v2 >= goal2, "win": v1 >= goal1 and v2 >= goal2}


const ANA := {"at40": 1028600, "at50": 1842000}

const COSTS := [["Rent for an apartment", "fixed"], ["Groceries", "variable"], ["A music streaming subscription", "fixed"], ["Movies with friends", "variable"], ["A bus pass", "fixed"], ["Clothes", "variable"], ["Phone plan", "fixed"], ["Snacks", "variable"], ["Car insurance", "fixed"], ["Gifts", "variable"]]

const SAVEINV := [["Putting $200 in a high-interest savings account", "save"], ["Buying units of a fund that owns many companies", "invest"], ["A GIC at the bank", "save"], ["Buying shares of one company", "invest"], ["Money in a piggy bank", "save"], ["A fund that follows the stock market", "invest"]]

const RISK_QS := [
	{"id": "short", "label": "Short-term money", "text": "I need my savings for a trip in 8 months. Should I put it in an investment fund?", "opts": [
		["No. Money you need soon should be somewhere safe, like a savings account. A fund could drop right before the trip.", true, "Safe it is."],
		["Yes. Funds always go up.", false, "Funds can go down, sometimes for a year or more."],
		["Yes, the riskier the better.", false, "Risk is for money you won’t need for years."]]},
	{"id": "nofree", "label": "High return, no risk?", "text": "A guy says his fund pays 50% a year with no risk at all. Sound good?", "opts": [
		["No. You can’t get high returns without high risk. That’s a red flag.", true, "Right. Too good to be true."],
		["Yes! Sign up today.", false, "That’s exactly what scammers say."],
		["Only if he’s friendly.", false, "Friendly isn’t the same as honest."]]},
	{"id": "early", "label": "Why start early", "text": "Why does starting to save early matter so much?", "opts": [
		["Compound interest grows on itself, so more years means much more growth.", true, "Like a snowball. A long hill helps."],
		["It doesn’t. Starting late is the same.", false, "Ana and Ben show the difference."],
		["Banks charge less to young people.", false, "It’s about time for compound growth."]]}
]

const GOSSIP := [
	{"id": "g-dev-0", "who": "dev", "after": -1, "lines": ["My cousin says there’s a fund at Quick Cash that pays 50% a year.", "Guaranteed! No risk! I have $400 saved. Hmm."]},
	{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["I started saving at 15. A dollar a week.", "Now I have enough for a very nice retirement. And a very nice recliner."]},
	{"id": "g-sam-0", "who": "sam", "after": -1, "lines": ["Today’s savings rate is 2%. Boring? Maybe.", "But boring is safe. Boring is there when you need it."]},
	{"id": "g-vance-1", "who": "vance", "after": 2, "lines": ["Sure Thing Fund! 50% a year! Guaranteed!", "Why are you writing that down?"]},
	{"id": "g-rosa-1", "who": "rosa", "after": 0, "lines": ["I keep my emergency money in a plain savings account.", "My long-term money is in a GIC. Slow and steady."]},
	{"id": "g-dev-2", "who": "dev", "after": 1, "lines": ["I put my $400 in Sure Thing. My statement says I have $600 already!", "But when I asked to take some out, Mr. Vance said “not yet.”"]},
	{"id": "g-mayor-2", "who": "mayor", "after": 1, "lines": ["A man named Vance is selling “investments” out of Quick Cash.", "Three people asked me if it’s legit. I said: ask the bank."]},
	{"id": "g-lin-3", "who": "librarian", "after": 2, "lines": ["Someone asked for a book on compound interest.", "Then Mr. Vance asked for the same book. Then he hid it."]},
	{"id": "g-sam-3", "who": "sam", "after": 2, "lines": ["If someone promises high returns with no risk, walk away.", "That’s not a pun. That’s just true."]},
	{"id": "g-dev-4", "who": "dev", "after": 3, "lines": ["I got my $400 back! Every penny!", "It’s in a savings account now. Earning 2%. Boring. Beautiful."]},
	{"id": "g-sam-4", "who": "sam", "after": 3, "lines": ["The {name} Red Flag Card is at every teller window now.", "People take two. One for themselves, one for their cousin."]},
	{"id": "g-gp-4", "who": "grandpa", "after": 3, "lines": ["A dollar a week, starting at 15.", "Tell the young ones. Time is the best interest rate."]}
]

const SPRINT_PAY := 800


# ── The mission ──
func _init() -> void:
	id = "8-money-management"
	title = "Grow It: The Sure Thing Fund"
	unit_label = "CEFL Grade 8 · Money, Interest, and Credit · Project: Grow It"
	i_can = "I can manage fixed and variable costs, calculate simple and compound interest, and choose between saving and investing by risk and timeline."
	blurb = "This is a model. Interest rates, fund returns and prices are samples; real rates change. The people are made up."
	done_goal = "Mission complete. Open Menu → Report to show your teacher."
	guide = "sam"
	guide_place = "the bank"


func chapters() -> Array:
	return [
		{"name": "Fixed and variable", "step": "Step 1", "moment": "Moment 1: fixed and variable costs"},
		{"name": "Simple interest", "step": "Step 2", "moment": "Moment 2: simple interest"},
		{"name": "Compound interest", "step": "Step 3", "moment": "Moment 3: compound interest"},
		{"name": "Saving or investing?", "step": "Step 4", "moment": "Moment 4: saving or investing"}]


func init_state(m: Dictionary) -> void:
	m.merge({"card": "", "vars": {}, "sprints": {}, "pots": {}, "scene": ""})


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


const VANCE_LOOK := {"skin": 1, "hair": "#231a14", "hair_style": 0, "shirt": "#e8c23a", "pants": "#2f2f38"}


func people() -> Dictionary:
	var out: Dictionary = Town1.PEOPLE.duplicate(true)
	out.vance = {"name": "Mr. Vance", "role": "Sure Thing Fund", "map": "downtown", "x": 55, "y": 30, "dir": "down", "look": VANCE_LOOK}
	return out


const FAIR := {"dev": [2, 4, "right"], "grandpa": [6, 4, "left"], "sam": [7, 3, "left"]}


func where(pid: String, S: Dictionary) -> Variant:
	var m := ms(S)
	var s := story(S)
	if str(m.get("scene", "")) == "fair" and FAIR.has(pid):
		var f: Array = FAIR[pid]
		return {"map": "townhall", "x": f[0], "y": f[1], "dir": f[2]}
	if pid == "vance":
		if not s.has("vanceOut") or s.has("fair"):
			return null
		return {"map": "downtown", "x": 55, "y": 30, "dir": "down"}
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"vanceOut": 1}}}, {"ms": {"scene": "fair"}}]


func monthly(S: Dictionary) -> int:
	var m := ms(S)
	if not (m.get("vars") is Dictionary) or (m.vars as Dictionary).is_empty():
		return 0
	return savingsOf(str(m.get("card", "")), m.vars)


func hud(S: Dictionary) -> Array:
	var m := ms(S)
	if str(m.get("card", "")) == "":
		return [{"label": "Goal", "value": "Talk to Sam"}]
	var out := [{"label": "Card", "value": "%s: %s" % [str(m.card), fmt(int(CARDS[str(m.card)].income))]}]
	if m.get("vars") is Dictionary and not (m.vars as Dictionary).is_empty():
		out.append({"label": "Saving", "value": fmt(monthly(S)) + " / month"})
	if m.get("pots") is Dictionary and not (m.pots as Dictionary).is_empty():
		var res: Dictionary = m.pots.get("res", {})
		out.append({"label": "Goals", "value": ("✓" if bool(res.get("ok1", false)) else "✗") + " " + ("✓" if bool(res.get("ok2", false)) else "✗")})
	return out


func steps() -> Array:
	return ["chapter:0", "meet", "card", "budget", "hunch", "end1", "gate:1",
		"chapter:1", "simple", "myplan", "brochure", "sprint2", "gate:2",
		"chapter:2", "compound", "ana", "table", "sprint3", "gate:3",
		"chapter:3", "risk", "pots", "fair", "finale"]


static func _pc(r: float) -> String:
	var x := roundi(r * 1000)
	if x % 10 == 0:
		return "%d%%" % (x / 10)
	return "%.1f%%" % (x / 10.0)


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


# ── The help tasks' model (v1's HELP block, ported 1:1) ──
static func _pick_n(r: Dictionary, a: Array, n: int) -> Array:
	var b := a.duplicate()
	var out := []
	while out.size() < n and not b.is_empty():
		var i := int(GameKit.gkRnd(r) * b.size()) % b.size()
		out.append(b[i])
		b.remove_at(i)
	return out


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


static func simpleTask(seed: int) -> Dictionary:
	var rr := GameKit.gkRng(seed * 13 + 1)
	GameKit.gkRnd(rr)
	var P: int = [50000, 80000, 100000, 150000, 200000, 250000][int(floor(GameKit.gkRnd(rr) * 6.0)) % 6]
	var rt: float = [0.02, 0.03, 0.04, 0.05][int(floor(GameKit.gkRnd(rr) * 4.0)) % 4]
	var t := 1 + int(floor(GameKit.gkRnd(rr) * 5.0))
	return {"P": P, "r": rt, "t": t, "I": simpleInt(P, rt, t)}


static func compTask(seed: int) -> Dictionary:
	var rr := GameKit.gkRng(seed * 17 + 3)
	GameKit.gkRnd(rr)
	var P: int = [50000, 100000, 200000][int(floor(GameKit.gkRnd(rr) * 3.0)) % 3]
	var rt: float = [0.03, 0.04, 0.05][int(floor(GameKit.gkRnd(rr) * 3.0)) % 3]
	var t := 2 + int(floor(GameKit.gkRnd(rr) * 2.0))
	var ys := []
	var v := P
	for _i in t:
		v = roundi(float(v) * (1.0 + rt))
		ys.append(v)
	return {"P": P, "r": rt, "t": t, "ys": ys}


static func costTask(seed: int) -> Array:
	var rr := GameKit.gkRng(seed * 19 + 5)
	GameKit.gkRnd(rr)
	var fixed := []
	var variable := []
	for c in COSTS:
		if str(c[1]) == "fixed":
			fixed.append(c)
		else:
			variable.append(c)
	var t := _pick_n(rr, fixed, 2)
	t.append_array(_pick_n(rr, variable, 2))
	return _pick_n(rr, t, 4)


static func budgetTask(seed: int) -> Dictionary:
	var rr := GameKit.gkRng(seed * 23 + 7)
	GameKit.gkRnd(rr)
	var inc := (300 + int(floor(GameKit.gkRnd(rr) * 9.0)) * 50) * 100
	var fixed := (80 + int(floor(GameKit.gkRnd(rr) * 7.0)) * 10) * 100
	var variable := (120 + int(floor(GameKit.gkRnd(rr) * 9.0)) * 15) * 100
	return {"inc": inc, "fixed": fixed, "variable": variable, "save": inc - fixed - variable}


static func saveinvTask(seed: int) -> Array:
	var rr := GameKit.gkRng(seed * 29 + 11)
	GameKit.gkRnd(rr)
	return _pick_n(rr, SAVEINV, 4)


static func mailKind(seed: int, last: int) -> String:
	var k := ["cost"]
	if last >= 1:
		k.append_array(["simple", "budget"])
	if last >= 2:
		k.append("comp")
	if last >= 3:
		k.append("risk")
	var rr := GameKit.gkRng(seed * 7 + 3)
	return str(k[int(GameKit.gkRnd(rr) * k.size()) % k.size()])


func _sort_items(list: Array) -> Array:
	var out := []
	for i in list.size():
		out.append({"id": "i%d" % i, "text": str(list[i][0]), "bin": str(list[i][1])})
	return out


# ── Interest Sprint ──
static func _sprint_make(r: Dictionary) -> Dictionary:
	var qs := [
		func():
			var P: int = _pick(r, [100, 200, 500, 1000])
			var rt: int = _pick(r, [2, 3, 5, 10])
			var t: int = _pick(r, [1, 2, 3])
			return {"q": "Simple interest on %s at %d%% for %d year%s?" % [_dollars(P), rt, t, "s" if t > 1 else ""], "r": _dollars(int(P * rt * t / 100)), "w": [_dollars(int(P * rt / 100)), _dollars(int(P * rt * t / 10))]},
		func():
			var P: int = _pick(r, [100, 200, 1000])
			var rt: int = _pick(r, [5, 10])
			return {"q": "%s at %d%% compound. Value after 1 year?" % [_dollars(P), rt], "r": _dollars(roundi(float(P) * (1.0 + float(rt) / 100.0))), "w": [_dollars(P), _dollars(roundi(float(P) * (1.0 + 2.0 * float(rt) / 100.0)))]},
		func(): return {"q": "Interest on interest is called…", "r": "Compound interest", "w": ["Simple interest", "A fee"]},
		func():
			var c: Array = _pick(r, COSTS)
			var is_fixed := str(c[1]) == "fixed"
			return {"q": str(c[0]) + ": fixed or variable?", "r": "Fixed" if is_fixed else "Variable", "w": ["Variable" if is_fixed else "Fixed", "Neither"]},
		func(): return {"q": "Money you need in 6 months should be…", "r": "Saved somewhere safe", "w": ["In a risky fund", "In a 5-year GIC"]},
		func(): return {"q": "Higher possible return usually means…", "r": "Higher risk", "w": ["No risk", "Lower risk"]},
		func(): return {"q": "“50% a year, guaranteed, no risk!” is…", "r": "A red flag", "w": ["A great deal", "Normal"]},
		func(): return {"q": "Simple and compound interest are about the same…", "r": "Only over a short time", "w": ["Always", "Never, even for 1 year"]},
		func():
			var s: Array = _pick(r, SAVEINV)
			var is_save := str(s[1]) == "save"
			return {"q": str(s[0]) + ": saving or investing?", "r": "Saving" if is_save else "Investing", "w": ["Investing" if is_save else "Saving", "Borrowing"]}
	]
	var x: Dictionary = qs[int(GameKit.gkRnd(r) * qs.size()) % qs.size()].call()
	var opts := [x.r]
	opts.append_array(x.w)
	opts = _shuffle(r, opts)
	return {"q": x.q, "opts": opts, "ans": opts.find(x.r), "why": ""}


func _sprint(T, S: Dictionary, key: String, n: int) -> String:
	var m := ms(S)
	if not (m.sprints as Dictionary).has(key):
		var model = load("res://games/growit/sprint.gd").new()
		var tier: String = await play_floor(T, model, 1 if key == "ch2" else 2, "sam", {"title": "Interest Sprint: at the bank",
			"stakes": "It never changes your goals. Skipping is okay."})
		var score := int(last_floor.get("good", 0)) if tier != "skip" else 0
		m.sprints[key] = {"tier": tier, "score": score}
		T.log_line("Interest Sprint (%s): %s, %d right." % ["Chapter 2" if key == "ch2" else "Chapter 3", Kit.TIER_WORD.get(tier, tier), score])
		T.save()
	var t := str(m.sprints[key].tier)
	var line := "Another time!"
	if t == "great":
		line = "I’d tell you a joke about compound interest, but it builds slowly. Great sprint!"
	elif t == "ok":
		line = "Nice work!"
	elif t == "poor":
		line = "Change the percent to a decimal first. It helps."
	await T.say("sam", line)
	return t


# ── The budget panel (v1's api.panel with data.solve) ──
func _budget_panel(T, S: Dictionary) -> Dictionary:
	var card := str(ms(S).get("card", ""))
	var c: Dictionary = CARDS[card]
	var need := neededOf(card)
	var vars := {}
	for x in c.variable:
		vars[str(x[0])] = int(x[2])
	var st := {"vars": vars, "first_press": null, "tries": 0, "finished": false, "labels": {}, "save_label": null, "msg": null, "save_fn": null, "cut": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		var foot: HFlowContainer = p.foot
		body.add_child(T.ui.rich("Money in: [b]%s[/b] a month. Your short-term goal: [b]%s[/b], %s, in 12 months. That needs [b]%s[/b] saved each month." % [fmt(int(c.income)), str(c.short.name), fmtW(int(c.short.price)), fmt(need)]))
		body.add_child(T.ui.label("Fixed costs (the same every month)", "Strong"))
		var fg := GridContainer.new()
		fg.columns = 2
		fg.add_theme_constant_override("h_separation", 12)
		for x in c.fixed:
			fg.add_child(T.ui.label(str(x[1])))
			var fv: Label = T.ui.label("−" + fmt(int(x[2])), "Muted")
			Kit.col(fv, Kit.UI.BAD)
			fg.add_child(fv)
		body.add_child(fg)
		var netrow: HBoxContainer = T.ui.hbox(8)
		var nl: Label = T.ui.label("Left to save each month", "Strong")
		nl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var sl: Label = T.ui.label("", "Strong")
		netrow.add_child(nl)
		netrow.add_child(sl)
		body.add_child(netrow)
		st.save_label = sl
		var msg: Label = T.ui.label("", "Strong")
		body.add_child(msg)
		st.msg = msg
		body.add_child(T.ui.label("Variable costs (change with your choices)", "Strong"))
		var upd := func() -> void:
			var sv: int = savingsOf(card, st.vars)
			(st.save_label as Label).text = fmt(sv)
			Kit.col(st.save_label, Kit.UI.GOOD if sv >= need else Kit.UI.BAD)
		var bump := func(k: String, d: int) -> void:
			var fl := 0
			for x in c.variable:
				if str(x[0]) == k:
					fl = roundi(float(x[2]) * FLOOR)
			st.vars[k] = maxi(fl, int(st.vars[k]) + d)
			(st.labels[k] as Label).text = fmt(int(st.vars[k]))
			upd.call()
		for x in c.variable:
			var k := str(x[0])
			var fl := roundi(float(x[2]) * FLOOR)
			var row: HBoxContainer = T.ui.hbox(8)
			var lab: Label = T.ui.label("%s (at least %s)" % [str(x[1]), fmt(fl)], "Muted")
			lab.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(lab)
			row.add_child(T.ui.button("−5", false, func(): bump.call(k, -500)))
			var val: Label = T.ui.label(fmt(int(st.vars[k])), "Strong")
			val.custom_minimum_size = Vector2(90, 0)
			val.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			row.add_child(val)
			row.add_child(T.ui.button("+5", false, func(): bump.call(k, 500)))
			body.add_child(row)
			st.labels[k] = val
		var save_fn := func() -> void:
			if bool(st.finished):
				return
			var sv: int = savingsOf(card, st.vars)
			var ok: bool = sv >= need
			if st.first_press == null:
				st.first_press = ok
			if ok:
				st.finished = true
				done.call({"vars": (st.vars as Dictionary).duplicate(), "first_try": bool(st.first_press)})
				return
			st.tries = int(st.tries) + 1
			(st.msg as Label).text = "Not yet: %s a month short. Cut a variable cost." % fmt(need - sv)
			Kit.col(st.msg, Kit.UI.BAD)
		st.save_fn = save_fn
		var cut := func() -> void:
			var keys := []
			for x in c.variable:
				keys.append(str(x[0]))
			var i := 0
			var guard := 0
			while savingsOf(card, st.vars) < need and guard < 400:
				var k := str(keys[i % keys.size()])
				var fl := 0
				for x in c.variable:
					if str(x[0]) == k:
						fl = roundi(float(x[2]) * FLOOR)
				if int(st.vars[k]) - 500 >= fl:
					st.vars[k] = int(st.vars[k]) - 500
					(st.labels[k] as Label).text = fmt(int(st.vars[k]))
				i += 1
				guard += 1
			upd.call()
		st.cut = cut
		foot.add_child(T.ui.button("Save my budget", true, save_fn))
		upd.call()
	var solve := func(how: String) -> void:
		if bool(st.get("finished", false)):
			return
		if how != "right":
			(st.save_fn as Callable).call()
		if not bool(st.get("finished", false)):
			(st.cut as Callable).call()
			(st.save_fn as Callable).call()
	var res: Dictionary = await T.box("budget", "My budget: " + str(c.label), build, solve, "Your budget", true)
	return res


# ── The pots panel (v1's api.panel with two choices) ──
func _pots_panel(T, S: Dictionary) -> Dictionary:
	var card := str(ms(S).get("card", ""))
	var c: Dictionary = CARDS[card]
	var st := {"p1": "", "p2": "", "go": null}
	var build := func(p: Dictionary, done: Callable) -> void:
		var body: VBoxContainer = p.body
		var foot: HFlowContainer = p.foot
		var go: Button = T.ui.button("Run 5 years", true)
		go.disabled = true
		foot.add_child(go)
		st.go = go
		var btns := {}
		var sync := func() -> void:
			for key in ["p1", "p2"]:
				for x in btns:
					if str(x).begins_with(key + "/"):
						(btns[x] as Button).set_pressed_no_signal(str(x) == key + "/" + str(st[key]))
			go.disabled = str(st.p1) == "" or str(st.p2) == ""
		var seg := func(key: String, keys: Array) -> Control:
			var flow := HFlowContainer.new()
			flow.add_theme_constant_override("h_separation", 8)
			flow.add_theme_constant_override("v_separation", 8)
			for x in keys:
				var b := Button.new()
				b.toggle_mode = true
				b.text = str(PLACES[x].name)
				b.custom_minimum_size = Vector2(160, 44)
				var xx := str(x)
				b.pressed.connect(func():
					st[key] = xx
					sync.call())
				flow.add_child(b)
				btns[key + "/" + xx] = b
			return flow
		var grid := GridContainer.new()
		grid.columns = 3
		grid.add_theme_constant_override("h_separation", 12)
		grid.add_theme_constant_override("v_separation", 6)
		for h in ["Place", "Return", "Risk"]:
			grid.add_child(T.ui.label(str(h), "Strong"))
		for k in PLACES:
			var P: Dictionary = PLACES[k]
			var ret := "%s a year (sample)" % _pc(float(P.rate)) if P.get("rate") != null else "About 7% a year on average, but some years go down (sample)"
			grid.add_child(T.ui.label(str(P.name)))
			grid.add_child(T.ui.label(ret, "Muted"))
			grid.add_child(T.ui.label(str(P.risk), "Muted"))
		body.add_child(grid)
		body.add_child(T.ui.label("Pot 1: %s (needed in 1 year)" % str(c.short.name), "Strong"))
		body.add_child(T.ui.label("%s a month for 12 months. A 5-year GIC won’t work: you need this money next year." % fmt(monthly(S)), "Muted"))
		body.add_child(seg.call("p1", ["save", "fund"]))
		body.add_child(T.ui.label("Pot 2: %s (needed in 5 years)" % str(c.long.name), "Strong"))
		body.add_child(T.ui.label("%s now, from %s. Goal: %s in 5 years." % [fmtW(int(c.long.lump)), str(c.long.from), fmtW(longGoal(card))], "Muted"))
		body.add_child(seg.call("p2", ["save", "gic", "fund"]))
		body.add_child(T.ui.label("Rule of thumb: the sooner you need it, the safer it should be.", "Muted"))
		go.pressed.connect(func():
			if str(st.p1) != "" and str(st.p2) != "":
				done.call({"p1": str(st.p1), "p2": str(st.p2)}))
	var solve := func(how: String) -> void:
		if st.get("go") == null:
			return
		if how == "wrong":
			st.p1 = "fund"
			st.p2 = "save"
		else:
			st.p1 = "save"
			st.p2 = "gic"
		(st.go as Button).disabled = false
		(st.go as Button).pressed.emit()
	var res: Dictionary = await T.box("pots", "Where should each pot go?", build, solve, "Two pots", true)
	return res


# ── Chapter 1: costs, the card, the budget, and Dev's hunch ──
func meet(T) -> void:
	await quest(T, "Go to the bank and see Sam", "sam")
	await T.say("sam", ["Hi! The Money Fair is coming, and the bank wants students to show the town how money grows.", "A puzzle first. Ana and Ben each save $1,000 at 6% a year until age 65. Ana starts at 15. Ben waits until 25."])
	var opts := ["About $1,000 more", "About $3,000 more", "About $8,000 more"]
	var i: int = await T.choose("sam", "How much more do you think Ana ends up with?", opts)
	T.S.typed["anaGuess"] = {"prompt": "How much more do you think Ana ends up with?", "text": opts[i]}
	await T.say("sam", ["Hold that guess. We’ll check it later.", "First: costs. Some are the same every month: fixed. Some change with your choices: variable."])
	await Kit.sort(T, {"title": "Fixed or variable?", "kind": "costs", "intro": "[b]Fixed[/b] costs stay the same each month. [b]Variable[/b] costs change with your choices.", "bins": [{"id": "fixed", "label": "Fixed"}, {"id": "variable", "label": "Variable"}], "items": _sort_items((COSTS as Array).slice(0, 6)), "key": "q-costs", "label": "Fixed or variable costs"})


func card(T) -> void:
	var m := ms(T.S)
	await T.say("sam", "Now pick an income card. You don’t have to use your own money.")
	if str(m.get("card", "")) == "":
		var keys := ["A", "B", "C"]
		var opts := []
		for k in keys:
			opts.append("%s: %s a month" % [str(CARDS[k].label), fmt(int(CARDS[k].income))])
		var i: int = await T.choose("sam", "Which income card?", opts)
		m.card = keys[i]
		T.toast("Added to your Bag: Income card " + str(m.card))
		T.save()
	else:
		await T.say("sam", "You picked %s." % str(CARDS[str(m.card)].label))
	T.refresh()


func budget(T) -> void:
	var m := ms(T.S)
	var card := str(m.get("card", ""))
	var c: Dictionary = CARDS[card]
	await quest(T, "Go home and build your budget at the kitchen table", "table")
	await T.say("you", ["Goal one: %s, %s, in 12 months. That’s %s a month." % [str(c.short.name), fmtW(int(c.short.price)), fmt(neededOf(card))], "Fixed costs are hard to change fast. So I’ll look at the variable ones."])
	if not (m.get("vars") is Dictionary) or (m.vars as Dictionary).is_empty():
		var res: Dictionary = await _budget_panel(T, T.S)
		m.vars = res.get("vars", {})
		T.record("q-budget", "Budget: enough saved for the short-term goal (first try)", "first" if bool(res.get("first_try", false)) else "later")
		T.toast("Added to your Bag: My budget")
		T.save()
	T.refresh()


func hunch(T) -> void:
	await quest(T, "Dev wants to ask you something", "dev")
	await T.say("dev", ["Hey. My cousin found a fund at Quick Cash. The Sure Thing Fund.", "50% a year. Guaranteed. No risk. Should I put my $400 in?"])
	await T.say("you", ["50% a year sounds huge. But I don’t know how interest works yet.", "Wait a bit? I’ll find out and keep notes."])
	story(T.S)["dev1"] = 1
	T.toast("Added to your Bag: Money notes")
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Sam about the Sure Thing Fund", "sam")
	await T.say("sam", ["50% a year, no risk? Hmm. My eyebrows went up so fast they left my face.", "Now do Step 1 of your project: your budget, and two goals.", "Next time: simple interest."])


# ── Chapter 2: simple interest; my plan; the brochure ──
func simple(T) -> void:
	await quest(T, "Sam wants to teach you simple interest", "sam")
	await T.say("sam", ["Interest is the reward for saving, or the cost of borrowing. The principal is what you start with. The rate is the percent per year.", "Simple interest: I = P × r × t. Ty puts $500 in at 3% for 4 years: 500 × 0.03 × 4 = $60."])
	var g: String = await Kit.calc2(T, {"title": "Simple interest", "key": "q-simple", "label": "Simple interest (I = P × r × t)", "intro": "Use I = P × r × t. Change the percent to a decimal first.", "fields": [
		{"name": "$2,000 at 4% for 3 years: interest", "ans": simpleInt(200000, 0.04, 3), "hint": "2,000 × 0.04 × 3."},
		{"name": "$2,000 at 4% for 3 years: total", "ans": 200000 + simpleInt(200000, 0.04, 3), "hint": "$2,000 + the interest.", "net": true},
		{"name": "$800 at 5% for 2 years: interest", "ans": simpleInt(80000, 0.05, 2), "hint": "800 × 0.05 × 2."}]})
	T.record("q-simple", "Simple interest (I = P × r × t)", g)


func myplan(T) -> void:
	var c: Dictionary = CARDS[str(ms(T.S).get("card", ""))]
	var g: String = await Kit.calc2(T, {"title": "My long-term pot: simple interest", "key": "q-mysimple", "label": "Simple interest on my long-term pot", "intro": "Pot 2: [b]%s[/b] for %s. Suppose it earns [b]2%%[/b] simple interest for [b]5 years[/b]." % [fmtW(int(c.long.lump)), str(c.long.name)], "fields": [
		{"name": "Interest after 5 years", "ans": simpleInt(int(c.long.lump), 0.02, 5), "hint": fmtW(int(c.long.lump)) + " × 0.02 × 5."}]})
	T.record("q-mysimple", "Simple interest on my long-term pot", g)


func brochure(T) -> void:
	await quest(T, "Dev brought the Sure Thing brochure", "dev")
	await T.say("dev", ["Here’s the brochure. “$1,000 earns $500 every year. Guaranteed!”", "Is that just... normal interest?"])
	var q := {"text": "The bank pays about 2% (sample). Sure Thing says 50%, with no risk. What should Dev think?", "opts": [
		["That’s 25 times the bank’s rate, with “no risk.” High returns always come with high risk. It’s a red flag.", true, "So... I shouldn’t trust it?"],
		["Great deal! Banks are just slow.", false, "No real investment pays 50% a year with no risk."],
		["It’s fine because it’s guaranteed.", false, "A guarantee from a stranger isn’t worth much."]]}
	await T.ask("dev", q, "story-brochure", "The Sure Thing claim vs. real interest")
	await T.say("dev", ["Uh oh. I already put my $400 in last week."])
	story(T.S)["brochure"] = 1
	T.toast("Added to your Money notes: the brochure")
	T.save()


func sprint2(T) -> void:
	await quest(T, "Sam is running an Interest Sprint at the bank", "sam")
	await _sprint(T, T.S, "ch2", 2)
	await T.say("sam", ["Now do Step 2 of your project: simple interest on your savings plan.", "Next time: compound interest. Interest on interest."])


# ── Chapter 3: compound interest; the growth table and the flyer ──
func compound(T) -> void:
	await quest(T, "Sam wants to show you compound interest", "sam")
	await T.say("sam", ["With compound interest, you earn interest on your principal AND on the interest you already earned. Like a snowball.", "Ty’s $500 at 3%: $515.00, then $530.45, then $546.36, then $562.75. Simple interest gave $560."])
	var fields := []
	for y in [1, 2, 3]:
		fields.append({"name": "Value after year %d" % y, "ans": compoundVal(200000, 0.04, y), "hint": ("$2,000" if y == 1 else "Last year’s value") + " × 1.04."})
	var g: String = await Kit.calc2(T, {"title": "Compound interest, year by year", "key": "q-compound", "label": "Compound interest, year by year", "intro": "[b]$2,000[/b] at [b]4%[/b], compounded once a year. Multiply by 1.04 each year (round to the cent).", "fields": fields})
	T.record("q-compound", "Compound interest, year by year", g)
	var q := {"text": "Someone says simple and compound interest give about the same result, so it doesn’t matter. True?", "opts": [
		["Only over a short time. Over many years, compound interest grows much faster.", true, "Yes. The gap grows every year."],
		["True. They’re always about the same.", false, "Look at 40 or 50 years."],
		["Simple interest always wins.", false, "Compound earns interest on interest."]]}
	await T.ask("sam", q, "q-cmisc", "Simple vs. compound over time")


func ana(T) -> void:
	await T.say("sam", ["Now Ana and Ben. $1,000 at 6% compound: after 40 years, about $10,286. After 50 years, about $18,420.", "Ben saves for 40 years. Ana saves for 50."])
	var g: String = await Kit.calc2(T, {"title": "Ana and Ben", "key": "q-ana", "label": "Ana and Ben: starting early", "intro": "Ana: about [b]$18,420[/b]. Ben: about [b]$10,286[/b].", "fields": [
		{"name": "How much more Ana ends up with", "ans": int(ANA.at50) - int(ANA.at40), "hint": "$18,420 − $10,286."}]})
	T.record("q-ana", "Ana and Ben: starting early", g)
	await T.say("you", ["I guessed: " + str(T.S.typed.get("anaGuess", {}).get("text", "—")) + ". It’s about $8,134 more, from just 10 extra years.", "Starting early matters a lot."])


func table(T) -> void:
	await quest(T, "Dev wants you to check his Sure Thing statement", "dev")
	await T.say("dev", ["They sent me this growth table. And my statement says $600! But Mr. Vance won’t let me take any out."])
	await Kit.check(T, {"title": "Sure Thing: “your compound growth”", "name": "stable", "story": true, "key": "story-table", "label": "Sure Thing’s growth table: find the wrong line",
		"intro": "Sure Thing says Dev’s $400 grows at 50% compound a year.", "head": "Sure Thing Fund · Dev · $400 at “50% compound”",
		"rows": [
			{"k": "y0", "name": "Start", "val": "$400.00"},
			{"k": "y1", "name": "After year 1", "sub": "× 1.5", "val": "$600.00"},
			{"k": "y2", "name": "After year 2", "sub": "× 1.5", "val": "$1,200.00"},
			{"k": "y3", "name": "After year 3", "sub": "× 1.5", "val": "$1,800.00"}],
		"root": "y2", "follows": {"y3": true},
		"explain": {"y0": "That’s what Dev put in.", "y1": "$400 × 1.5 = $600. That matches."},
		"signLabel": "It’s all right", "disputeLabel": "This line is wrong",
		"rightLine": func(_root): return "Caught it! $600 × 1.5 is $900, not $1,200. They doubled it. Even their own math is fake.",
		"gentleHint": "Multiply each year by 1.5, one row at a time."})
	story(T.S)["table"] = 1
	story(T.S)["vanceOut"] = 1
	T.refresh()
	await quest(T, "Look at Mr. Vance’s flyer at Quick Cash", "vance")
	await T.say("vance", ["Sure Thing! Take a flyer! Tell no one, it’s a secret offer! But tell everyone!"])
	await Kit.inspect(T, {"title": "The Sure Thing flyer", "name": "flyer", "story": true, "key": "story-flyer", "label": "The Sure Thing flyer: find the red flags", "find": "Find the 4 red flags", "cols": 3,
		"intro": "Tap every red flag: anything that says this is too good to be true.",
		"spots": [
			{"id": "fifty", "label": "“50% a year, GUARANTEED”", "bad": true, "why": "No real investment guarantees returns that high.", "hint": "Compare with the bank’s rate."},
			{"id": "norisk", "label": "“Absolutely no risk”", "bad": true, "why": "High returns always come with high risk."},
			{"id": "today", "label": "“Today only! Don’t tell anyone!”", "bad": true, "why": "Pressure and secrecy are classic scam signs."},
			{"id": "lock", "label": "“Withdrawals open in 2 years”", "bad": true, "why": "Not letting you take your money out is a huge red flag."},
			{"id": "addr", "label": "Address: Quick Cash, Market Lane", "fine": "An address isn’t a red flag by itself."},
			{"id": "font", "label": "Shiny gold letters", "fine": "Ugly, but not a red flag. Lots of honest flyers are ugly."}]})
	await T.say("vance", ["Red flags? These are... gold flags. Excuse me, I have a, uh, meeting."])
	story(T.S)["flyer"] = 1
	T.toast("Added to your Money notes: the flyer")
	T.save()


func sprint3(T) -> void:
	await quest(T, "Another Interest Sprint at the bank", "sam")
	await _sprint(T, T.S, "ch3", 3)
	await T.say("sam", ["I’ll call the provincial securities people about Mr. Vance. Bring your notes to the Money Fair.", "Now do Step 3 of your project: simple vs. compound for your plan.", "Next time: where should your money go? And the Money Fair!"])


# ── Chapter 4: saving or investing; the two pots; the Money Fair ──
func risk(T) -> void:
	await quest(T, "Sam wants to talk about saving and investing", "sam")
	await T.say("sam", ["Saving means putting money somewhere safe. Investing means putting it into something that may grow, like a fund that owns parts of many companies.", "Investing can earn more, but it comes with risk: the chance of losing value. The sooner you need the money, the safer it should be."])
	await Kit.sort(T, {"title": "Saving or investing?", "kind": "saveinv", "intro": "Sort each one.", "bins": [{"id": "save", "label": "Saving"}, {"id": "invest", "label": "Investing"}], "items": _sort_items(SAVEINV), "key": "q-saveinv", "label": "Saving or investing"})
	await T.ask("sam", RISK_QS[0], "q-short", "Where short-term money should go")


func pots(T) -> void:
	var m := ms(T.S)
	var card := str(m.get("card", ""))
	var c: Dictionary = CARDS[card]
	await quest(T, "Go home and decide where your two pots go", "table")
	if not (m.get("pots") is Dictionary) or (m.pots as Dictionary).is_empty():
		var pick: Dictionary = await _pots_panel(T, T.S)
		var res := runPots(card, monthly(T.S), str(pick.get("p1", "save")), str(pick.get("p2", "gic")), int(T.S.seed))
		m.pots = {"p1": str(pick.get("p1", "save")), "p2": str(pick.get("p2", "gic")), "res": res}
		m.win = bool(res.win)
		T.save()
		T.refresh()
	var R: Dictionary = m.pots.res
	var rows := []
	var y1 := "Pot 1: [b]%s[/b] for %s (%s). %s" % [fmt(int(R.v1)), str(c.short.name), fmtW(int(R.goal1)), ("✓ Bought it!" if bool(R.ok1) else "✗ Short by " + fmt(int(R.goal1) - int(R.v1)) + ".")]
	if str(m.pots.p1) == "fund":
		var fy0: float = float((R.fy as Array)[0])
		y1 += " The fund went " + ("up " if fy0 >= 0.0 else "down ") + _pc(absf(fy0)) + " that year."
	rows.append({"label": "Year 1", "html": y1, "tone": "good" if bool(R.ok1) else "bad"})
	for y in R.years:
		rows.append({"label": "Year %d" % int(y.y), "html": "Pot 2: " + fmt(int(y.v)) + " (" + ("+" if float(y.r) >= 0.0 else "−") + _pc(absf(float(y.r))) + ")", "tone": "bad" if float(y.r) < 0.0 else ""})
	rows.append({"label": "Goal 2", "html": str(c.long.name) + ": needs " + fmtW(int(R.goal2)) + ". " + ("✓ Reached!" if bool(R.ok2) else "✗ Short by " + fmt(int(R.goal2) - int(R.v2)) + "."), "tone": "good" if bool(R.ok2) else "bad"})
	var outro := ""
	if bool(R.win):
		outro = "[b]Both goals reached on time.[/b]"
	else:
		outro = "[b]Not both goals.[/b] "
		if not bool(R.ok1):
			outro += "Money needed in 1 year was in a fund that dropped. "
		if not bool(R.ok2):
			if str(m.pots.p2) == "save":
				outro += "A savings account grows too slowly for a 5-year goal. "
			else:
				outro += "The fund had bad years. That’s the risk. "
	await Kit.timeline(T, {"title": "Five years later", "name": "years", "intro": "Pot 1 in a [b]%s[/b]. Pot 2 in a [b]%s[/b]." % [str(PLACES[str(m.pots.p1)].name).to_lower(), str(PLACES[str(m.pots.p2)].name).to_lower()], "rows": rows, "outro": outro})
	await T.typed({"id": "wrong", "title": "What could go wrong?", "prompt": "What could go wrong with your plan, and what would you do?"})


func _face_all(T, toward: Vector2i) -> void:
	for pid in T.people_def:
		var w = where(pid, T.S)
		if w != null and str(w.map) == str(T.world.map.id):
			T.world.face(pid, toward)


func fair(T) -> void:
	var m := ms(T.S)
	m.scene = "fair"
	T.refresh()
	await quest(T, "The Money Fair is open at Town Hall!", "mayor")
	_face_all(T, T.world.me.tile)
	await T.say("mayor", ["Welcome to the Money Fair! Our students will show us how money grows. And how it doesn’t.", T.player_name() + ", you first."])
	var q1 := {"text": "Why is my Sure Thing Fund a scam? It said 50%, guaranteed!", "opts": [
		["High returns never come without high risk. And they won’t let you take your money out. Those are red flags.", true, "Okay. I’m getting my money back. Somehow."],
		["It’s fine. You just have to wait two years.", false, "A locked fund with fake math isn’t fine."],
		["50% is normal for funds.", false, "Real funds average far less, and some years go down."]]}
	await T.ask("dev", q1, "q-fair-scam", "Money Fair: why Sure Thing is a scam")
	var q2 := {"text": "Why should young people start saving now?", "opts": [
		["Compound interest grows on itself, so 10 extra years can mean thousands more, like Ana and Ben.", true, "That’s what I’ve been saying for 60 years!"],
		["They shouldn’t. Save later.", false, "Ana and Ben show what waiting costs."],
		["Because banks are closing soon.", false, "It’s about time and compound growth."]]}
	await T.ask("grandpa", q2, "q-fair-early", "Money Fair: why start early")
	await T.say("sam", ["Good news. Mr. Vance is gone, and the province froze his account. Everyone’s money is coming back.", "Dev, your $400 too."])
	await T.say("dev", "YES. Into a boring savings account. Boring and beautiful.")
	story(T.S)["fair"] = 1
	T.save()
	await Kit.hero(T, {"who": "sam", "lines": ["From now on, every teller window has a card: “Too good to be true? Check these red flags.”", T.player_name() + " found every one. So it’s the " + T.player_name() + " Red Flag Card."],
		"medal": "Red Flag medal", "kicker": "Money Fair", "title": "The " + T.player_name() + " Red Flag Card", "reply": ["Thanks! High return means high risk. Every time."]})
	story(T.S)["hero"] = 1
	m.scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and pin your money plan to your My Plan wall", "plan_wall")
	var m := ms(T.S)
	var R: Dictionary = (m.get("pots", {}) as Dictionary).get("res", {})
	await finish(T, bool(R.get("win", false)))
	if bool(R.get("win", false)):
		await T.say("sam", ["Both goals on time, and the right place for each pot. Excellent!", "Your My Plan wall has a new page.", "Now do Step 4 of your project: choose where your savings go, and explain the risk.", "Show your teacher your report: Menu, then Report for my teacher."])
	else:
		await T.say("sam", ["Not both goals this time. Remember: the sooner you need it, the safer it should be. You can replay this chapter from the Menu.", "Your My Plan wall has a new page.", "Now do Step 4 of your project: choose where your savings go, and explain the risk.", "Show your teacher your report: Menu, then Report for my teacher."])


# ── Between lessons (v1's HELPS, GOSSIP and Town Mail) ──
func idle(pid: String, S: Dictionary, T) -> Variant:
	var m := ms(S)
	var s := story(S)
	match pid:
		"sam":
			return "High return, high risk. Every time." if bool(m.get("finished", false)) else "Today’s savings rate: 2% (sample). Boring is beautiful."
		"dev":
			return "My $400 is back, in a boring savings account." if s.has("hero") else ("They doubled the numbers? And I can’t take my money out?" if s.has("table") else ("Sure Thing Fund. 50% a year. Hmm." if s.has("dev1") else "Payday is the best day."))
		"vance":
			return "Sure Thing! 50%! Guaranteed! Don’t ask questions!"
		"rosa":
			return "Emergency money: savings. Long-term money: a GIC. Slow and steady."
		"grandpa":
			return "A dollar a week, starting at 15. Time is the best interest rate."
		"mayor":
			return "Money Fair! Bring a pencil."
	return null


func use(thing: String, T) -> void:
	if thing == "table":
		await T.say("", "The kitchen table. Good for money plans.")
		return
	await super.use(thing, T)


func helps() -> Array:
	return [
		{"id": "mm8-cost", "who": "avery", "after": 0, "pay": 600, "label": "Fixed or variable", "ask": "I’m starting a budget. Which of my costs are fixed?"},
		{"id": "mm8-budget", "who": "jas", "after": 0, "pay": 800, "label": "Money left to save", "ask": "How much can I save each month? Can you check?"},
		{"id": "mm8-simple", "who": "grandpa", "after": 1, "pay": 800, "label": "Simple interest", "ask": "My old savings bond pays simple interest. How much did I earn?"},
		{"id": "mm8-comp", "who": "rosa", "after": 2, "pay": 1000, "label": "Compound interest", "ask": "My GIC compounds yearly. Can you show me each year?"},
		{"id": "mm8-saveinv", "who": "dev", "after": 3, "pay": 600, "label": "Saving or investing", "ask": "Which of these are saving, and which are investing?"},
		{"id": "mm8-risk", "who": "librarian", "after": 3, "pay": 500, "label": "Risk and return", "ask": "Can I ask you about risk?"},
		{"id": "mm8-sprint", "who": "nurse", "after": 1, "pay": SPRINT_PAY, "label": "An extra Interest Sprint", "game": true, "ask": "Quiz break! Want to do an Interest Sprint?"}]


func help(T, hid: String, seed: int) -> String:
	match hid:
		"mm8-cost":
			var t := costTask(seed)
			var g: String = await Kit.sort(T, {"title": "Help Avery: fixed or variable?", "kind": "help-sort", "leave": true, "intro": "[b]Fixed[/b] costs stay the same each month. [b]Variable[/b] costs change with your choices.", "bins": [{"id": "fixed", "label": "Fixed"}, {"id": "variable", "label": "Variable"}], "items": _sort_items(t)})
			if g != "":
				await T.say("avery", "So I cut the variable ones first. Got it.")
			return g
		"mm8-budget":
			var t := budgetTask(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Jas: money left to save", "key": "help-budget", "label": "Help: money left to save", "intro": "Jas earns [b]%s[/b] a month. Fixed costs: [b]%s[/b]. Variable costs: [b]%s[/b]." % [fmtW(int(t.inc)), fmtW(int(t.fixed)), fmtW(int(t.variable))], "fields": [
				{"name": "Left to save each month", "ans": int(t.save), "hint": fmtW(int(t.inc)) + " − " + fmtW(int(t.fixed)) + " − " + fmtW(int(t.variable)) + "."}]})
			if g != "":
				await T.say("jas", "That’s more than I thought. Time to save it on purpose.")
			return g
		"mm8-simple":
			var t := simpleTask(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Grandpa: simple interest", "key": "help-simple", "label": "Help: simple interest", "intro": "Grandpa put [b]%s[/b] in at [b]%s[/b] simple interest for [b]%d year%s[/b]." % [fmtW(int(t.P)), _pc(float(t.r)), int(t.t), "s" if int(t.t) > 1 else ""], "fields": [
				{"name": "Interest earned (I = P × r × t)", "ans": int(t.I), "hint": fmtW(int(t.P)) + " × " + str(t.r) + " × " + str(t.t) + "."},
				{"name": "Total", "ans": int(t.P) + int(t.I), "hint": "Principal + interest.", "net": true}]})
			if g != "":
				await T.say("grandpa", "Not bad for a piece of paper in a drawer!")
			return g
		"mm8-comp":
			var t := compTask(seed)
			var fields := []
			var ys: Array = t.ys
			for i in ys.size():
				fields.append({"name": "Value after year %d" % (i + 1), "ans": int(ys[i]), "hint": (("Last year’s value" if i > 0 else fmtW(int(t.P))) + " × " + str(1.0 + float(t.r)) + ".")})
			var g: String = await Kit.calc2(T, {"title": "Help Rosa: compound interest", "key": "help-comp", "label": "Help: compound interest", "intro": "Rosa puts [b]%s[/b] in at [b]%s[/b], compounded once a year." % [fmtW(int(t.P)), _pc(float(t.r))], "fields": fields})
			if g != "":
				await T.say("rosa", "Interest on interest. It’s like the money is working overtime.")
			return g
		"mm8-saveinv":
			var t := saveinvTask(seed)
			var g: String = await Kit.sort(T, {"title": "Help Dev: saving or investing?", "kind": "help-sort", "leave": true, "intro": "[b]Saving[/b]: somewhere safe. [b]Investing[/b]: into something that may grow, with risk.", "bins": [{"id": "save", "label": "Saving"}, {"id": "invest", "label": "Investing"}], "items": _sort_items(t)})
			if g != "":
				await T.say("dev", "And no more “Sure Thing” for me. Ever.")
			return g
		"mm8-risk":
			var q: Dictionary = RISK_QS[seed % RISK_QS.size()]
			return str((await T.ask("librarian", q, "help-risk", "Help: " + str(q.label))).get("tier", "later"))
		"mm8-sprint":
			var model = load("res://games/growit/sprint.gd").new()
			var t: String = await play_floor(T, model, 3, "nurse", {"title": "Interest Sprint: an extra round",
				"stakes": "Great: full pay   Steady: half pay   Rough: thanks only", "n": ms(T.S).help_done.size()})
			return GAME_TIER.get(t, "")
	return "later"


func gossip() -> Array:
	return GOSSIP


func mail(T, ch: int, seed: int) -> String:
	var k := mailKind(seed, ch)
	await T.say("", "A letter from Sam.")
	if k == "cost":
		var t := costTask(seed)
		return await Kit.sort(T, {"title": "Town Mail", "kind": "mail", "kicker": "Sam", "leave": true, "intro": "A letter from Sam: “Fixed or variable?”", "bins": [{"id": "fixed", "label": "Fixed"}, {"id": "variable", "label": "Variable"}], "items": _sort_items(t)})
	if k == "simple":
		var s := simpleTask(seed)
		return await Kit.calc2(T, {"title": "Town Mail", "key": "mail-simple-%d" % ch, "label": "Town Mail: simple interest", "kicker": "Sam", "intro": "A letter from Sam: “[b]%s[/b] at [b]%s[/b] simple interest for [b]%d year%s[/b]. How much interest?”" % [fmtW(int(s.P)), _pc(float(s.r)), int(s.t), "s" if int(s.t) > 1 else ""], "fields": [{"name": "Interest", "ans": int(s.I), "hint": "P × r × t."}]})
	if k == "budget":
		var b := budgetTask(seed)
		return await Kit.calc2(T, {"title": "Town Mail", "key": "mail-budget-%d" % ch, "label": "Town Mail: money left to save", "kicker": "Sam", "intro": "A letter from Sam: “[b]%s[/b] in, [b]%s[/b] fixed, [b]%s[/b] variable. How much is left to save?”" % [fmtW(int(b.inc)), fmtW(int(b.fixed)), fmtW(int(b.variable))], "fields": [{"name": "Left to save", "ans": int(b.save), "hint": "Income minus both kinds of costs."}]})
	if k == "comp":
		var c := compTask(seed)
		var ys: Array = c.ys
		return await Kit.calc2(T, {"title": "Town Mail", "key": "mail-comp-%d" % ch, "label": "Town Mail: compound interest", "kicker": "Sam", "intro": "A letter from Sam: “[b]%s[/b] at [b]%s[/b], compounded yearly. Value after 1 year?”" % [fmtW(int(c.P)), _pc(float(c.r))], "fields": [{"name": "Value after 1 year", "ans": int(ys[0]), "hint": fmtW(int(c.P)) + " × " + str(1.0 + float(c.r)) + "."}]})
	var q: Dictionary = RISK_QS[seed % RISK_QS.size()]
	return str((await T.ask("sam", q, "mail-risk-%d" % ch, "Town Mail: " + str(q.label))).get("tier", "later"))


# ── The Bag and the report ──
func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var li := []
	if s.has("dev1"):
		li.append("[b]Dev:[/b] his cousin heard about the Sure Thing Fund at Quick Cash: “50% a year, guaranteed, no risk.” Dev has $400 saved.")
	if s.has("brochure"):
		li.append("[b]The brochure:[/b] 50% a year vs. about 2% at the bank (sample), with “no risk.” High returns always come with high risk. Dev already put in $400.")
	if s.has("table"):
		li.append("[b]Dev’s growth table:[/b] $600 × 1.5 should be $900. They wrote $1,200. And Dev can’t take his money out.")
	if s.has("flyer"):
		li.append("[b]The flyer:[/b] “guaranteed 50%”, “no risk”, “today only, don’t tell anyone”, and “withdrawals open in 2 years.” Four red flags. The seller is Mr. Vance.")
	if s.has("hero"):
		li.append("[b]The %s Red Flag Card:[/b] at every teller window. Mr. Vance is gone, and everyone’s money is coming back." % nm)
	return li


func _card_text(m: Dictionary) -> String:
	var c: Dictionary = CARDS[str(m.get("card", "A"))]
	return "%s: %s a month.\nShort-term goal: %s, %s in 12 months. Long-term goal: %s, starting with %s (%s)." % [str(c.label), fmt(int(c.income)), str(c.short.name), fmtW(int(c.short.price)), str(c.long.name), fmtW(int(c.long.lump)), str(c.long.from)]


func _budget_text(S: Dictionary) -> String:
	var m := ms(S)
	var c: Dictionary = CARDS[str(m.get("card", "A"))]
	var vars: Dictionary = m.get("vars", {})
	var lines := []
	for x in c.fixed:
		lines.append("Fixed: %s · %s" % [str(x[1]), fmt(int(x[2]))])
	for x in c.variable:
		lines.append("Variable: %s · %s" % [str(x[1]), fmt(int(vars.get(str(x[0]), x[2])))])
	lines.append("Left to save · %s" % fmt(monthly(S)))
	return "\n".join(lines)


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var m := ms(S)
	var s := story(S)
	var it := []
	var rich := func(text: String) -> Callable: return func(body): body.add_child(T.ui.label(text))
	if str(m.get("card", "")) != "":
		it.append({"name": "Income card " + str(m.card), "about": str(CARDS[str(m.card)].label), "view": rich.call(_card_text(m))})
	if m.get("vars") is Dictionary and not (m.vars as Dictionary).is_empty():
		it.append({"name": "My budget", "about": fmt(monthly(S)) + " saved a month", "view": rich.call(_budget_text(S)), "wide": true})
	if s.has("dev1"):
		it.append({"name": "Money notes", "about": "The Sure Thing Fund", "view": func(body):
			for line in _notes(S, T.player_name()):
				body.add_child(T.ui.rich(line))})
	if s.has("hero"):
		it.append({"name": "Red Flag medal", "about": "The %s Red Flag Card" % T.player_name(), "view": func(body):
			body.add_child(T.ui.label("Red Flag", "Strong"))
			body.add_child(T.ui.label("Guaranteed, no risk, today only, can’t withdraw: walk away.", "Muted"))})
	return it


func plan_page(S: Dictionary) -> Array:
	var m := ms(S)
	var c: Dictionary = CARDS.get(str(m.get("card", "A")), CARDS["A"])
	if m.get("pots") is Dictionary and not (m.pots as Dictionary).is_empty():
		var p1 := str(m.pots.p1)
		var p2 := str(m.pots.p2)
		var win := bool(m.pots.res.get("win", false))
		return ["Grow It", "Short-term: %s in a %s. Long-term: %s in a %s. %s" % [str(c.short.name), str(PLACES[p1].name).to_lower(), str(c.long.name), str(PLACES[p2].name).to_lower(), "Both goals reached." if win else "Not both goals yet."]]
	return ["Grow It", "Short-term: %s. Long-term: %s." % [str(c.short.name), str(c.long.name)]]


func _grade_word(g: String) -> String:
	var w := str({"first": "great", "second": "ok", "later": "poor", "": "skip"}.get(g, g))
	return str(Kit.TIER_WORD.get(w, w))


func report_rows(S: Dictionary) -> Array:
	var m := ms(S)
	var s := story(S)
	if str(m.get("card", "")) == "":
		return [{"title": "Grow It", "text": "Not started yet."}]
	var c: Dictionary = CARDS[str(m.card)]
	var head := [["Card", str(c.label)], ["Saving", fmt(monthly(S)) + " a month"]]
	if m.get("pots") is Dictionary and not (m.pots as Dictionary).is_empty():
		var pots: Dictionary = m.pots
		var R: Dictionary = pots.res
		head.append(["Pot 1", "%s in a %s" % [str(c.short.name), str(PLACES[str(pots.p1)].name).to_lower()]])
		head.append(["Pot 2", "%s in a %s" % [str(c.long.name), str(PLACES[str(pots.p2)].name).to_lower()]])
		head.append(["Goals", "Both goals reached" if bool(R.get("win", false)) else "Not both goals"])
	head.append(["First guess about Ana and Ben", str(S.typed.get("anaGuess", {}).get("text", "—"))])
	var out := [{"title": "Grow It", "rows": head}]
	if not (m.get("sprints", {}) as Dictionary).is_empty():
		var rows := []
		for k in m.sprints:
			rows.append([str(k), _grade_word(str(m.sprints[k].tier))])
		out.append({"title": "Interest Sprint", "rows": rows})
	if S.typed.has("wrong"):
		out.append({"title": "What I wrote", "rows": [["What could go wrong with my plan", str(S.typed.wrong.text)]]})
	var sure := "Not started."
	if s.has("hero"):
		sure = "Solved: showed the red flags at the Money Fair; Dev got his money back, and the bank’s red-flag card was named after them."
	elif s.has("flyer"):
		sure = "Found the red flags."
	elif s.has("dev1"):
		sure = "Collecting clues."
	out.append({"title": "The Sure Thing Fund", "text": sure})
	return out
