# CEFL Town mission: Grade 7 Money, Interest, and Credit — "Saving Up" (companion to the project Saving for Something Real). LO 7-MM.
# Four chapters, one after each project step: Every dollar is a choice (trade-offs, a goal) · A plan for your money (a budget;
# months 1–2) · Setting a money goal (months 3–4) · Ready for surprises (an emergency fund; months 5–6).
# You play one of the project's income cards (A babysitting and allowance, B a seasonal yard and snow business, C a part-time job
# at 16) and save for its goal over six months. Each month: plan the budget at home (every dollar gets a job), the month runs, and
# Sam gives you your bank statement to check.
# Model (static functions, no DOM): the goal jar is locked until the end, so a surprise is paid from the emergency fund, or
# borrowed at 20% extra. A budget with no fun breaks: budget burnout is an impulse buy of 1.5 × the fun floor. The SnackBox Club
# "free sample" (Ch 1, your choice) charges $9.99 a month from month 3 until you dispute it on a statement.
# Win = the goal jar reaches the goal after month 6, with no debt. Node checks: a careful planner (fun at the floor, an emergency
# fund, the rest to the goal) always wins, even without disputing SnackBox; no emergency fund wins only when the surprise comes in
# month 5; wants-first (55% to fun), no-fun, all-to-the-fund and do-nothing planners never win.
# Side story, "The disappearing dollars": Avery's savings shrink and she can't say why (Ch 1) → her statement shows a SnackBox
# charge she never meant to sign up for (Ch 2) → Dev's was "upgraded" without asking; the sign-up card's fine print (Ch 3) → you
# name each trick at the bank, SnackBox refunds the town, and the bank's new monthly reminder is named after you (Ch 4).
# Between lessons: townspeople's own money questions, an extra Smart Shopper round (its live floor), and Town Mail.
# Simplifications: months are equal; needs on Cards A and B are paid by family except the business gas on Card B; prices are
# samples (the project uses real prices); borrowing is from a cousin at a flat 20%. Not in v2 yet: the Saver’s cardigan for the closet.
extends "res://games/cefl_town/mission.gd"

const Shopper = preload("res://games/savingup/shopper.gd")

const MONTHS := 6
const FEE_RATE := 0.2
const TRIAL := 999
const TRIAL_FROM := 3
const COUPON := 500
const SHOP_PAY := 800

const CARDS := {
	"ava": {"name": "Ava", "age": 13, "card": "A", "label": "Card A: babysitting and allowance",
		"who": "You babysit 3 times a month ($30 each) and get $40 allowance.",
		"income": [13000, 13000, 13000, 13000, 13000, 13000], "needs": [],
		"floor": 3000, "goal": 36000, "goalName": "a bike", "goalIcon": "🚲", "surprise": 6000,
		"surpriseText": "Your earbuds break. New ones cost"},
	"noah": {"name": "Noah", "age": 13, "card": "B", "label": "Card B: your own yard and snow business",
		"who": "You shovel snow and rake yards. Busy months pay $180; slow months pay $90.",
		"income": [18000, 18000, 9000, 9000, 18000, 18000], "needs": [["gas", "Gas for the snowblower and mower", 1000]],
		"floor": 2500, "goal": 42000, "goalName": "a camera drone", "goalIcon": "🛸", "surprise": 9000,
		"surpriseText": "Your shovel and rake both break. New ones cost"},
	"ty": {"name": "Ty", "age": 16, "card": "C", "label": "Card C: a part-time job at 16",
		"who": "You work 10 hours a week at $13 an hour. After EI, that’s about $511.52 a month.",
		"income": [51152, 51152, 51152, 51152, 51152, 51152], "needs": [["phone", "Phone bill", 3500], ["bus", "Bus pass", 4000]],
		"floor": 6000, "goal": 160000, "goalName": "a down payment on a used car", "goalIcon": "🚗", "surprise": 18000,
		"surpriseText": "Your phone screen cracks. Fixing it costs"}}

const MONTH_NAMES := ["January", "February", "March", "April", "May", "June"]
const SHOP_BINS := Shopper.BINS

const TERMS := [["A $40 video game next month", "short"], ["Saving for college", "long"], ["Saving for retirement", "long"],
	["A $120 concert ticket in 2 months", "short"], ["A used car in 2 years", "long"], ["A birthday gift for a friend next week", "short"],
	["A down payment on a home someday", "long"], ["New running shoes this month", "short"]]

const TRADE_QS := [
	{"id": "snacks", "label": "The trade-off in a choice", "text": "Leo has $20. He can buy snacks for the week, or put it toward headphones. What’s the trade-off if he buys snacks?", "opts": [
		["He gives up $20 toward the headphones, so they take longer.", 1, "Right. Every dollar is a choice."], ["There’s no trade-off. Snacks are cheap.", 0, "Even $20 is $20 not saved."], ["He loses the headphones forever.", 0, "Not forever. Just later."]]},
	{"id": "saving", "label": "Saving is a trade-off too", "text": "If I save my money instead of spending it, is that still a trade-off?", "opts": [
		["Yes. You give up something you could enjoy now, for something later.", 1, "Right. Choosing on purpose is the point."], ["No. Saving is always free.", 0, "You give up spending it now."], ["Only if the bank charges a fee.", 0, "The trade-off is what you don’t buy now."]]},
	{"id": "nofun", "label": "Does a budget mean no fun?", "text": "My friend says a budget means you can’t have any fun. Is that true?", "opts": [
		["No. A budget plans some fun money too. Budgets with no fun often break.", 1, "Right. Choose your fun on purpose."], ["Yes. Budgets are only for needs.", 0, "Most budgets include fun. That’s why they work."], ["Yes, until you’re an adult.", 0, "Budgets work at any age, with fun in them."]]},
	{"id": "security", "label": "Why savings reduce stress", "text": "Why do people with savings feel less stressed?", "opts": [
		["A surprise won’t wreck their plans or put them in debt.", 1, "Right. That’s financial security."], ["Because money is fun to look at.", 0, "It’s about being ready, not looking."], ["Because they never have surprises.", 0, "Everyone has surprises. Savings help handle them."]]}]

const ASKS := {
	"burnout": {"text": "Last month you spent almost nothing on fun, and then you spent on impulse. What would help?", "opts": [
		["Plan some fun money on purpose, so I don’t break the budget.", 1, "Right. A budget isn’t about no fun. It’s about choosing your fun."], ["Plan even less fun next time.", 0, "That’s what led to the impulse buy."], ["Stop making a budget.", 0, "Without a plan, the money disappears faster."]]},
	"surprise": {"text": "The surprise put you in debt, and borrowing cost 20% extra. What would help?", "opts": [
		["Keep money in an emergency fund, so a surprise doesn’t become debt.", 1, "Yes. That’s financial security."], ["Put everything in the goal jar.", 0, "The jar is locked. You still need money for surprises."], ["Hope there are no more surprises.", 0, "Surprises always come. Be ready."]]},
	"slow": {"text": "Your goal jar is falling behind, and a lot went to fun. What would help?", "opts": [
		["Move some fun money to the goal jar, and keep a little fun.", 1, "Right. Less fun, not no fun."], ["Move all the fun money to the jar.", 0, "No-fun budgets often break. Keep a little."], ["Do the same thing again.", 0, "Same plan, same pace."]]}}

const HELPS := [
	{"id": "mm-left", "who": "worker", "after": 0, "pay": 600, "label": "A trade-off in numbers", "ask": "My kid wants to buy something. Can you help with the math?"},
	{"id": "mm-trade", "who": "rosa", "after": 0, "pay": 500, "label": "Trade-offs", "ask": "Can I ask you a money question?"},
	{"id": "mm-budget", "who": "dev", "after": 1, "pay": 1000, "label": "Fix a budget", "ask": "My little cousin’s budget saves nothing. Can you help?"},
	{"id": "mm-needwant", "who": "avery", "after": 1, "pay": 600, "label": "Needs or wants", "ask": "I’m making a shopping list. Can you help me sort it?"},
	{"id": "mm-months", "who": "jas", "after": 2, "pay": 800, "label": "How long to a goal", "ask": "How long will it take me to save up? Can you work it out?"},
	{"id": "mm-term", "who": "librarian", "after": 2, "pay": 600, "label": "Short-term or long-term", "ask": "I’m making a display about money goals. Can you sort these?"},
	{"id": "mm-fund", "who": "okafor", "after": 3, "pay": 800, "label": "Build an emergency fund", "ask": "A client of mine wants to build an emergency fund. Can you work out the months?"},
	{"id": "mm-stmt", "who": "grandpa", "after": 3, "pay": 1000, "label": "Check a bank statement", "ask": "Can you look at my statement? These things confuse me."},
	{"id": "mm-shop", "who": "huang", "after": 1, "pay": SHOP_PAY, "label": "An extra Smart Shopper round", "game": true, "ask": "The Smart Shopper belt is running! Want a round?"}]

const GOSSIP := [
	{"id": "g-pat-0", "who": "vendor", "after": -1, "lines": ["There’s a new kiosk at Valley Market. SnackBox Club. Free snacks!", "Nothing is free. I sell plants. I would know."]},
	{"id": "g-gp-0", "who": "grandpa", "after": -1, "lines": ["In my day, we kept money in a jar under the bed.", "Your grandma had a jar for everything. Even a jar for jars."]},
	{"id": "g-avery-0", "who": "avery", "after": -1, "lines": ["I babysit three times a month. I should have lots saved.", "Where does it all go? It’s a mystery."]},
	{"id": "g-dev-1", "who": "dev", "after": 0, "lines": ["I tried the SnackBox free sample. The cookies were great.", "You just tap your card to “confirm your free box.” Easy."]},
	{"id": "g-sam-1", "who": "sam", "after": 0, "lines": ["People ask me where their money went. I hand them their statement.", "The answer is almost always on page one."]},
	{"id": "g-huang-2", "who": "huang", "after": 1, "lines": ["That SnackBox kiosk pays me rent. But people complain to ME about it.", "I just sell groceries!"]},
	{"id": "g-mo-2", "who": "worker", "after": 1, "lines": ["I keep a fun budget now. Twenty bucks for coffee and treats.", "Funny thing: I spend less than before I had a budget."]},
	{"id": "g-skip-3", "who": "skip", "after": 2, "lines": ["SnackBox Club! First box free! Tap here!", "The fine print? It’s... very fine. Very, very small."]},
	{"id": "g-mayor-3", "who": "mayor", "after": 2, "lines": ["Twenty-two complaints about SnackBox charges this month.", "People keep saying “I never signed up.” They did. Without knowing it."]},
	{"id": "g-avery-4", "who": "avery", "after": 3, "lines": ["I got my SnackBox money back! All of it!", "Now I read my statement every month. With a highlighter."]},
	{"id": "g-sam-4", "who": "sam", "after": 3, "lines": ["The {name} Check is on every statement now: “Did you plan every line?”", "Complaints are down. Smiles are up. My puns are the same."]},
	{"id": "g-skip-4", "who": "skip", "after": 3, "lines": ["New rule at SnackBox: we ask out loud before a monthly plan starts.", "Sales are down a bit. Honesty is up a lot. My boss is... adjusting."]}]


# ── Model (no DOM). Money in cents. ──
static func fmt(c) -> String: return Kit.fmt(c)
static func fmtw(c) -> String: return Kit.fmtW(c)
static func mfmt(c) -> String:
	var v := int(round(float(c) / 100.0))
	return str(v) + (" month" if v == 1 else " months")

static func _rng(seed: int) -> Dictionary:
	var s := seed & 0xFFFFFFFF
	return {"s": s if s != 0 else 1}

static func _rnd(r: Dictionary) -> float:
	r.s = (int(r.s) * 1664525 + 1013904223) & 0xFFFFFFFF
	return float(r.s) / 4294967296.0

static func needs_of(ck: String) -> int:
	var t := 0
	for n in CARDS[ck].needs: t += int(n[2])
	return t

static func surprise_of(ck: String, seed: int) -> int:
	var r := _rng(seed * 11 + 7)
	_rnd(r)
	return roundi(float(CARDS[ck].surprise) * (0.85 + 0.3 * _rnd(r)) / 500.0) * 500

static func surprise_month_of(seed: int) -> int:
	var r := _rng(seed * 5 + 1)
	_rnd(r)
	return 5 if _rnd(r) < 0.5 else 6

static func new_run(ck: String, seed: int) -> Dictionary:
	return {"card": ck, "seed": seed, "m": 0, "jar": 0, "ef": 0, "debt": 0, "log": [], "trial": false, "trialOff": 0,
		"bonus": {}, "surprise": surprise_of(ck, seed), "sm": surprise_month_of(seed)}

static func repay_of(run: Dictionary, m: int) -> int:
	var c: Dictionary = CARDS[str(run.card)]
	var bonus := int((run.bonus as Dictionary).get(str(m), 0))
	return maxi(0, mini(int(run.debt), int(c.income[m - 1]) + bonus - needs_of(str(run.card))))

static func available_of(run: Dictionary, m: int) -> int:
	var c: Dictionary = CARDS[str(run.card)]
	var bonus := int((run.bonus as Dictionary).get(str(m), 0))
	return int(c.income[m - 1]) + bonus - repay_of(run, m)

static func free_of(run: Dictionary, m: int) -> int:
	return available_of(run, m) - needs_of(str(run.card))

static func _pay(run: Dictionary, ev: Array, amt: int, kind: String, text: String) -> void:
	var from_ef := mini(int(run.ef), amt)
	var short := amt - from_ef
	var owe := roundi(float(short) * (1.0 + FEE_RATE))
	run.ef = int(run.ef) - from_ef
	run.debt = int(run.debt) + owe
	ev.append({"kind": kind, "text": text, "amt": amt, "fromEf": from_ef, "borrowed": short, "owe": owe})

static func run_month(run: Dictionary, plan: Dictionary) -> Dictionary:
	var m := int(run.m) + 1
	var c: Dictionary = CARDS[str(run.card)]
	var ev := []
	var repaid := repay_of(run, m)
	run.debt = int(run.debt) - repaid
	run.ef = int(run.ef) + int(plan.ef)
	run.jar = int(run.jar) + int(plan.jar)
	if int(plan.fun) < int(c.floor):
		_pay(run, ev, roundi(float(c.floor) * 1.5) - int(plan.fun), "impulse", "Budget burnout: after weeks of saying no to everything, you spent on impulse.")
	if bool(run.trial) and m >= TRIAL_FROM and not (int(run.trialOff) != 0 and m > int(run.trialOff)):
		_pay(run, ev, TRIAL, "trial", "SnackBox Club")
	if m == int(run.sm):
		_pay(run, ev, int(run.surprise), "surprise", str(c.surpriseText))
	run.m = m
	var l := {"m": m, "income": int(c.income[m - 1]), "bonus": int((run.bonus as Dictionary).get(str(m), 0)), "repaid": repaid,
		"needs": needs_of(str(run.card)), "fun": int(plan.fun), "jarIn": int(plan.jar), "efIn": int(plan.ef), "ev": ev,
		"jar": int(run.jar), "ef": int(run.ef), "debt": int(run.debt)}
	(run.log as Array).append(l)
	return l

static func dispute_trial(run: Dictionary) -> int:
	var log: Array = run.log
	if log.is_empty():
		return 0
	var l: Dictionary = log[-1]
	var e = null
	for x in l.ev:
		if str(x.kind) == "trial":
			e = x
			break
	if e == null or int(run.trialOff) != 0:
		return 0
	run.trialOff = int(run.m)
	var back := int(e.amt)
	if int(e.owe) > 0:
		var cut := mini(int(run.debt), int(e.owe))
		run.debt = int(run.debt) - cut
		back -= roundi(float(cut) / (1.0 + FEE_RATE))
	run.ef = int(run.ef) + maxi(0, back)
	return int(e.amt)

static func trial_on_statement(run: Dictionary) -> bool:
	var log: Array = run.log
	if log.is_empty():
		return false
	for x in (log[-1] as Dictionary).ev:
		if str(x.kind) == "trial":
			return true
	return false

static func outcome(run: Dictionary) -> Dictionary:
	if int(run.m) < MONTHS:
		return {"done": false}
	var c: Dictionary = CARDS[str(run.card)]
	if int(run.jar) < int(c.goal):
		return {"done": true, "win": false, "why": "short"}
	if int(run.debt) > 0:
		return {"done": true, "win": false, "why": "debt"}
	return {"done": true, "win": true}

static func help_topic(run: Dictionary) -> String:
	var log: Array = run.log
	if log.is_empty() or int(run.m) >= MONTHS:
		return ""
	var l: Dictionary = log[-1]
	var c: Dictionary = CARDS[str(run.card)]
	for e in l.ev:
		if str(e.kind) == "impulse":
			return "burnout"
	for e in l.ev:
		if str(e.kind) == "surprise" and int(e.borrowed) > 0:
			return "surprise"
	var left := MONTHS - int(run.m)
	var need := float(int(c.goal) - int(run.jar)) / float(left)
	if int(run.jar) < int(c.goal) and need > float(int(l.jarIn)) and int(l.fun) > int(c.floor) * 1.5:
		return "slow"
	return ""

static func careful(run: Dictionary) -> Dictionary:
	var m := int(run.m) + 1
	var c: Dictionary = CARDS[str(run.card)]
	var free := free_of(run, m)
	var target := roundi(float(c.surprise) * 1.2 / 500.0) * 500 + 1000
	var fun := mini(free, int(c.floor))
	var ef := maxi(0, mini(free - fun, target - int(run.ef)))
	if m <= 3:
		ef = mini(ef, ceili(float(target) / 3.0 / 500.0) * 500)
	return {"fun": fun, "ef": maxi(0, ef), "jar": free - fun - maxi(0, ef)}

# ── The between-lessons tasks (fresh seeds; nothing touches the run) ──
static func _pick_n(r: Dictionary, a: Array, n: int) -> Array:
	var b := a.duplicate()
	var out := []
	while out.size() < n and not b.is_empty():
		var i := int(floor(_rnd(r) * float(b.size())))
		out.append(b[i])
		b.remove_at(i)
	return out

static func _step_r(r: Dictionary, lo: int, hi: int, st: int) -> int:
	return lo + int(floor(_rnd(r) * float(floori(float(hi - lo) / float(st)) + 1))) * st

static func left_task(seed: int) -> Dictionary:
	var r := _rng(seed * 13 + 1)
	_rnd(r)
	var have := _step_r(r, 4000, 9000, 500)
	var buy := _step_r(r, 1500, have - 1000, 500)
	var saved := _step_r(r, 5000, 15000, 1000)
	var goal := _step_r(r, saved + have + 5000, saved + have + 30000, 1000)
	return {"have": have, "buy": buy, "saved": saved, "goal": goal, "left": have - buy, "more": goal - saved - (have - buy)}

static func budget_task(seed: int) -> Dictionary:
	var r := _rng(seed * 17 + 3)
	_rnd(r)
	var inc := _step_r(r, 8000, 16000, 1000)
	var a := _step_r(r, 2000, 4000, 500)
	var b := _step_r(r, 1500, 3500, 500)
	var c := maxi(0, inc - a - b - _step_r(r, 0, 3000, 500))
	var goal := _step_r(r, 10000, 30000, 1000)
	var months: int = [3, 4, 5, 6][int(floor(_rnd(r) * 4.0))]
	return {"inc": inc, "spend": [["Snacks", a], ["Gaming", b], ["Movies", c]], "saving": inc - a - b - c, "goal": goal,
		"months": months, "need": ceili(float(goal) / float(months))}

static func months_task(seed: int) -> Dictionary:
	var r := _rng(seed * 19 + 5)
	_rnd(r)
	var per := _step_r(r, 2000, 9000, 500)
	var goal := _step_r(r, 15000, 60000, 1000)
	return {"per": per, "goal": goal, "exact": float(goal) / float(per), "months": ceili(float(goal) / float(per))}

static func fund_task(seed: int) -> Dictionary:
	var r := _rng(seed * 23 + 7)
	_rnd(r)
	var fund := _step_r(r, 20000, 50000, 5000)
	var per := _step_r(r, 2500, 6000, 500)
	var used := _step_r(r, 5000, fund - 5000, 1000)
	return {"fund": fund, "per": per, "months": ceili(float(fund) / float(per)), "used": used, "left": fund - used,
		"refill": ceili(float(used) / float(per))}

static func need_want_task(seed: int) -> Array:
	var r := _rng(seed * 29 + 11)
	_rnd(r)
	var needs: Array = Shopper.ITEMS.filter(func(x): return str(x.bin) == "need")
	var wants: Array = Shopper.ITEMS.filter(func(x): return str(x.bin) == "want")
	var n := _pick_n(r, needs, 2)
	var w := _pick_n(r, wants, 2)
	return _pick_n(r, n + w, 4)

static func term_task(seed: int) -> Array:
	var r := _rng(seed * 31 + 13)
	_rnd(r)
	var shorts := []
	var longs := []
	for x in TERMS:
		if str(x[1]) == "short": shorts.append(x)
		else: longs.append(x)
	var s := _pick_n(r, shorts, 2)
	var l := _pick_n(r, longs, 2)
	return _pick_n(r, s + l, 4)

static func statement_task(seed: int) -> Dictionary:
	var r := _rng(seed * 37 + 17)
	_rnd(r)
	var tricks := [["trial", "SnackBox Club", 999, "A free trial that turned into a monthly charge"],
		["upgrade", "SnackBox Club PLUS", 1499, "An upgrade nobody asked for"],
		["twice", "Arcade card top-up (again)", 2000, "Charged twice for one thing"]]
	var t = null
	if _rnd(r) < 0.75:
		t = tricks[int(floor(_rnd(r) * float(tricks.size())))]
	return {"income": _step_r(r, 9000, 30000, 1000), "fun": _step_r(r, 2000, 6000, 500), "jar": _step_r(r, 2000, 8000, 500), "trick": t}

static func mail_kind(seed: int, last: int) -> String:
	var k := ["left"]
	if last >= 1: k.append_array(["budget", "needwant"])
	if last >= 2: k.append("months")
	if last >= 3: k.append("fund")
	var r := _rng(seed * 7 + 3)
	return str(k[int(floor(_rnd(r) * float(k.size())))])


# ── The mission ──
func _init() -> void:
	id = "7-money-management"
	title = "Saving Up: Every Dollar Has a Job"
	unit_label = "CEFL Grade 7 · Money Management · Project: Saving for Something Real"
	i_can = "I can explain trade-offs, build a budget that reaches a goal, and keep an emergency fund for surprises."
	blurb = "This is a model. Prices are samples; your project uses real prices. The people and businesses are made up."
	done_goal = "Mission complete. Check your statement every month! Open Menu → Report to show your teacher."
	guide = "sam"
	guide_place = "the bank"


func init_state(m: Dictionary) -> void:
	m["run"] = {}
	m["plan"] = {}
	m["shops"] = {}
	m["asks"] = {}
	m["lastAsk"] = -9
	m["pendingAsk"] = ""
	m["stmts"] = {}
	m["scene"] = ""


func validate(S: Dictionary) -> bool:
	if not super.validate(S):
		return false
	var r = ms(S).get("run", {})
	return not (r is Dictionary) or (r as Dictionary).is_empty() or (CARDS.has(str(r.card)) and r.log is Array)


func chapters() -> Array:
	return [
		{"name": "Every dollar is a choice", "step": "Step 1", "moment": "Moment 1: trade-offs"},
		{"name": "A plan for your money", "step": "Step 2", "moment": "Moment 2: budgets"},
		{"name": "Setting a money goal", "step": "Step 3", "moment": "Moment 3: money goals"},
		{"name": "Ready for surprises", "step": "Step 4", "moment": "Moment 4: emergency funds"}]


func steps() -> Array:
	return ["chapter:0", "meet", "ava", "card", "sample", "hunch", "end1", "gate:1",
		"chapter:1", "leo", "plan1", "stmt1", "shop1", "plan2", "stmt2", "avery2", "end2", "gate:2",
		"chapter:2", "ty", "plan3", "stmt3", "dev3", "shop2", "plan4", "stmt4", "end3", "gate:3",
		"chapter:3", "ready", "plan5", "stmt5", "proof", "plan6", "stmt6", "finale"]


func plan1(T) -> void: await plan_month(T, 1)
func stmt1(T) -> void: await statement_month(T, 1)
func plan2(T) -> void: await plan_month(T, 2)
func stmt2(T) -> void: await statement_month(T, 2)
func plan3(T) -> void: await plan_month(T, 3)
func stmt3(T) -> void: await statement_month(T, 3)
func plan4(T) -> void: await plan_month(T, 4)
func stmt4(T) -> void: await statement_month(T, 4)
func plan5(T) -> void: await plan_month(T, 5)
func stmt5(T) -> void: await statement_month(T, 5)
func plan6(T) -> void: await plan_month(T, 6)
func stmt6(T) -> void: await statement_month(T, 6)


# ── Chapter 1 ──
func meet(T) -> void:
	await quest(T, "Go to the bank and say hi to Sam", "sam")
	await T.say("sam", ["Hi! I’m Sam. I work at the bank, and I tell the town’s worst money jokes.",
		"Here’s a puzzle. Maya and Jake each earn $100 a month. After 6 months, Maya has $300 saved. Jake has $0."])
	await T.ask("sam", {"text": "They earned the same money. What did Maya do differently?", "opts": [
		["She made a plan for her money, and saved part of it every month.", 1, "Yes! A plan, made on purpose. That’s a budget."],
		["She earned more than Jake.", 0, "They earned exactly the same: $100 a month."],
		["She never spent anything at all.", 0, "She had $300 of $600. She spent some too!"]]},
		"q-maya", "Maya and Jake: what made the difference")
	await T.say("sam", ["Every dollar is a choice. Choosing one thing means giving up another. That’s a trade-off.", "Let me show you Ava."])


func ava(T) -> void:
	await T.say("sam", ["Ava is 13. She earned $60 babysitting. Her favourite band is playing, and a ticket costs $45.",
		"She’s also saving for a $360 bike."])
	var g: String = await Kit.calc2(T, {"title": "Ava’s choice", "name": "ava",
		"intro": "<p>Ava has <b>$60</b>. The concert ticket is <b>$45</b>. She is saving for a <b>$360</b> bike.</p>",
		"fields": [{"k": "l", "name": "Money left to save if she buys the ticket", "ans": 1500, "hint": "$60 − $45."}]})
	T.record("q-ava", "Ava’s trade-off: money left after the ticket", g)
	await Kit.pick(T, {"id": "avaTicket", "title": "Should Ava buy the ticket?", "name": "pickava",
		"intro": "Neither choice is wrong. A good choice means knowing what you give up.",
		"options": [{"k": "buy", "title": "Buy the ticket", "icon": "🎫", "lines": [["She gets", "The concert"], ["She gives up", "$45 toward the bike"]]},
			{"k": "save", "title": "Save it all", "icon": "🚲", "lines": [["She gets", "$60 closer to the bike"], ["She gives up", "The concert"]]}],
		"reasonPrompt": "Why? Name what she gives up."})


func card(T) -> void:
	await T.say("sam", ["Now you. Pick an income card. You don’t have to use your own money.",
		"You’ll save for a goal for six months. Every month, I’ll give you a statement."])
	var keys := ["ava", "noah", "ty"]
	var opts := []
	for k in keys:
		opts.append(str(CARDS[k].label) + ": " + str(CARDS[k].goalName) + ", " + fmtw(int(CARDS[k].goal)))
	var i: int = await T.choose("sam", "Which income card will you play?", opts)
	var st := ms(T.S)
	st.run = new_run(keys[i], int(T.S.seed))
	T.toast("Added to your Bag: Income card " + str(CARDS[keys[i]].card))
	T.refresh()
	var c: Dictionary = CARDS[keys[i]]
	await T.say("sam", [str(c.who), "Your goal: " + str(c.goalName) + " (" + fmtw(int(c.goal)) + ") in six months. Your goal jar is locked until then, so you can’t take money back out.",
		"And keep some money for surprises. Trust me."])


func sample(T) -> void:
	story(T.S).kiosk = 1
	T.refresh()
	await quest(T, "Valley Market is giving out free samples. Go have a look.", "skip")
	await T.say("skip", ["Hi hi! I’m Skip, from SnackBox Club! Want a FREE box of snacks?",
		"Just tap your card to confirm your free box. It’s free! Totally free!"])
	var i: int = await T.choose("skip", "Tap your card for a free box?", ["Sure, free snacks!", "No thanks"])
	var st := ms(T.S)
	if int(st.run.m) == 0:
		st.run.trial = i == 0
	await T.say("skip", "Enjoy! The cookies are the best part." if i == 0 else "Your loss! More cookies for everyone else.")


func hunch(T) -> void:
	await quest(T, "Avery is on the campus, counting coins", "avery")
	await T.say("avery", ["I babysit three times a month. I put money in my savings jar.",
		"But my bank account keeps shrinking. A little bit, every month. I can’t figure out why."])
	await T.say("you", ["I don’t know how to read a bank statement yet. But Sam says I’ll learn.", "I’ll keep notes."])
	story(T.S).avery1 = 1
	T.toast("Added to your Bag: Money notes")
	T.refresh()


func end1(T) -> void:
	await quest(T, "Tell Sam about Avery", "sam")
	var c: Dictionary = CARDS[str(ms(T.S).run.card)]
	await T.typed({"id": "goalTrade", "title": "Your goal",
		"prompt": "You are saving for " + str(c.goalName) + ". What will you give up to save for it? (What is the trade-off?)"})
	await T.say("sam", ["Good. Now do Step 1 of your project: pick a real goal and look up its real price.",
		"Next time: a budget. A plan where every dollar gets a job."])


# ── Chapter 2 ──
func leo(T) -> void:
	await quest(T, "Sam wants to show you a budget", "sam")
	await T.say("sam", ["A budget is a written plan for how you’ll use your money. Here’s Leo’s.",
		"He earns $100 a month mowing lawns. He spends $40 on snacks, $35 on gaming and $25 on movies. He wants $150 headphones."])
	var g: String = await Kit.calc2(T, {"title": "Leo’s budget", "name": "leo",
		"intro": "<p>Leo earns <b>$100</b> a month. Snacks $40, gaming $35, movies $25. Headphones cost <b>$150</b>.</p>",
		"fields": [{"k": "s", "name": "What Leo saves now, each month", "ans": 0, "hint": "$100 − $40 − $35 − $25."},
			{"k": "n", "name": "What he must save each month to buy them in 5 months", "ans": 3000, "hint": "$150 ÷ 5."}]})
	T.record("q-leo", "Leo’s budget: saving now, and savings needed", g)
	await T.ask("sam", TRADE_QS[2], "q-nofun", "Does a budget mean no fun?")


func plan_month(T, m: int) -> void:
	await quest(T, "Go home and plan your first month at the kitchen table" if m == 1 else "Go home and plan " + MONTH_NAMES[m - 1] + " at the kitchen table", "table")
	var st := ms(T.S)
	if str(st.get("pendingAsk", "")) != "":
		var t := str(st.pendingAsk)
		if not (st.asks as Dictionary).has(t):
			st.asks[t] = {"seen": 0, "first": 0}
		st.asks[t].seen = int(st.asks[t].seen) + 1
		st.lastAsk = int(st.run.m)
		var key := "ask-" + t + "-m" + str(int(st.run.m))
		var before: bool = T.S.answers.has(key)
		var r: Dictionary = await T.ask("rosa", ASKS[t], key, "What would help? (" + {"burnout": "budget burnout", "surprise": "a surprise became debt", "slow": "jar behind"}[t] + ")")
		if not before and bool(r.get("first", false)):
			st.asks[t].first = int(st.asks[t].first) + 1
		st.pendingAsk = ""
	if int(st.run.m) < m:
		var plan: Dictionary = await _plan_panel(T, st.run, m)
		st.plan = plan
		var l: Dictionary = run_month(st.run, plan)
		T.save()
		await _month_panel(T, l)


func statement_month(T, m: int) -> void:
	await quest(T, "Get your " + MONTH_NAMES[m - 1] + " statement from Sam at the bank", "sam")
	var st := ms(T.S)
	if not (st.stmts as Dictionary).has(str(m)):
		if m == 1:
			await T.say("sam", ["Statement time! Every month I print one. It lists every dollar in and out.",
				"Check it against your budget. If a line surprises you, ask."])
		var o := _statement_cfg(T, st.run)
		await Kit.check(T, o)
		var res := ""
		if o.get("out") is Dictionary:
			res = str((o.out as Dictionary).get("result", ""))
		if res == "caught":
			dispute_trial(st.run)
			T.refresh()
		st.stmts[str(m)] = res if res != "" else "ok"
		T.save()
	st.pendingAsk = _want_ask(T.S)
	T.refresh()


func shop1(T) -> void:
	await quest(T, "Mr. Huang is running the Smart Shopper challenge at Valley Market", "huang")
	if not (ms(T.S).shops as Dictionary).has("ch2"):
		await T.say("huang", ["Smart Shopper! One minute. Sort what rolls by: need or want.", "Do great, and I’ll give you a $5 coupon."])
	await _shop_round(T, "ch2", 2)


func avery2(T) -> void:
	await quest(T, "You can read a statement now. Go help Avery.", "avery")
	await T.say("avery", ["Here’s my statement from last month. Can you see where my money went?",
		"I planned babysitting money in, snacks, and my savings transfer. That’s it."])
	await _story_statement(T, "Avery", [["in", "Deposit: babysitting", "", fmt(9000)],
		["fun", "Card purchases: snacks", "", "−" + fmt(2000), "ded"], ["snack", "SNACKBOX CLUB monthly", "auto-payment", "−" + fmt(999), "ded"],
		["jar", "Transfer to savings", "", "−" + fmt(5000), "ded"]], "snack", "Avery’s statement",
		"story-avery", "Avery’s statement: find the charge she never planned")
	await T.say("avery", ["SnackBox Club? I took a free sample! I never joined anything!", "That’s $9.99 every month. For months!"])
	await T.say("you", "The free sample started a monthly plan. I’m writing this down.")
	story(T.S).avery2 = 1
	T.toast("Added to your Money notes: Avery’s statement")
	T.save()


func end2(T) -> void:
	await quest(T, "Tell Sam what you found", "sam")
	await T.say("sam", ["A free sample that charges every month. Sneaky. Check your own statements too!",
		"Now do Step 2 of your project: your income, and the start of your budget.", "Next time: setting goals, and how long they take."])


# ── Chapter 3 ──
func ty(T) -> void:
	await quest(T, "Sam has a goal-setting example", "sam")
	await T.say("sam", ["Ty is 17. He earns about $1,023 a month. He has two goals: a $120 concert in 2 months, and a $4,000 used car.",
		"A good goal says what, how much, and by when."])
	var g: String = await Kit.calc2(T, {"title": "Ty’s car", "name": "tycar", "intro": "<p>Ty’s car costs <b>$4,000</b>.</p>",
		"fields": [{"k": "a", "name": "Months to save it at $250 a month", "fmt": mfmt, "ans": 1600, "hint": "$4,000 ÷ $250."},
			{"k": "b", "name": "Savings each month to have it in 12 months", "ans": 33334, "alts": [33333], "hint": "$4,000 ÷ 12."}]})
	T.record("q-ty", "Ty’s car: months to a goal, and savings for a date", g)
	await Kit.sort(T, {"title": "Short-term or long-term?", "name": "terms", "story": true, "key": "q-terms",
		"label": "Short-term or long-term goals", "intro": "<b>Short-term</b> goals take weeks or months. <b>Long-term</b> goals take a year or more.",
		"bins": [{"id": "short", "label": "Short-term", "icon": "⏱️"}, {"id": "long", "label": "Long-term", "icon": "🗓️"}],
		"items": _term_items(TERMS.slice(0, 6))})


func dev3(T) -> void:
	await quest(T, "Dev is upset about his statement", "dev")
	await T.say("dev", ["Look at this! SnackBox Club PLUS? $14.99?", "I took ONE free box. Now they “upgraded” me. I never said yes to anything."])
	await _story_statement(T, "Dev", [["in", "Deposit: pay", "", fmt(42000)], ["phone", "Phone bill", "", "−" + fmt(3500), "ded"],
		["fun", "Card purchases", "", "−" + fmt(6000), "ded"], ["snack", "SNACKBOX CLUB PLUS monthly", "auto-payment", "−" + fmt(1499), "ded"],
		["jar", "Transfer to savings", "", "−" + fmt(10000), "ded"]], "snack", "Dev’s statement",
		"story-dev", "Dev’s statement: find the upgrade nobody asked for")
	story(T.S).dev = 1
	T.save()
	await quest(T, "Ask Skip at the SnackBox kiosk to see the sign-up card", "skip")
	await T.say("skip", ["The sign-up card? Sure. It’s all in there. Somewhere."])
	await Kit.inspect(T, {"title": "The SnackBox sign-up card", "name": "card", "story": true, "key": "story-card",
		"label": "The SnackBox card: find the tricks", "find": "Find the 3 tricks in the fine print", "cols": 3,
		"intro": "Tap every line that could take money without people knowing.",
		"spots": [{"id": "auto", "label": "🔁 *Your free box starts a monthly plan at $9.99", "bad": true, "why": "A “free” sample that becomes a monthly charge.", "hint": "What happens after the free box?"},
			{"id": "up", "label": "⬆️ *Plans upgrade to PLUS ($14.99) after 2 months", "bad": true, "why": "An upgrade nobody asked for."},
			{"id": "mail", "label": "✉️ *To cancel, mail a letter to our head office", "bad": true, "why": "Hard to cancel on purpose."},
			{"id": "free", "label": "🍪 FREE box of snacks!", "fine": "The box really was free. The trick is in the fine print."},
			{"id": "tap", "label": "💳 Tap your card to confirm", "fine": "Tapping isn’t a trick by itself. What it signs you up for is."},
			{"id": "flavour", "label": "🧁 Pick your flavours online", "fine": "That’s just a menu."}]})
	await T.say("skip", ["Okay, okay. The fine print is... strategic. My boss wrote it.", "Most people never read it. They just want cookies."])
	story(T.S).card = 1
	T.toast("Added to your Money notes: the sign-up card")
	T.save()


func shop2(T) -> void:
	await quest(T, "Mr. Huang is running Smart Shopper again", "huang")
	await _shop_round(T, "ch3", 3)


func end3(T) -> void:
	await quest(T, "Check in with Sam", "sam")
	await T.say("sam", ["The fine print! I’ll take it to the bank manager. Bring your notes next time.",
		"Now do Step 3 of your project: finish your budget so it reaches your goal by a date.", "Next time: surprises. Are you ready for one?"])


# ── Chapter 4 ──
func ready(T) -> void:
	await quest(T, "Sam has a story about surprises", "sam")
	await T.say("sam", ["Ty drops his phone. The screen cracks. Fixing it costs $180.",
		"Path A: he has an emergency fund, money saved for surprises. Path B: he doesn’t."])
	await T.ask("sam", {"text": "Which path gives Ty more financial security?", "opts": [
		["Path A. The surprise is paid, and his car goal is safe.", 1, "Yes. An emergency fund protects your other goals."],
		["Path B. He can just borrow.", 0, "Borrowing often costs extra, and it delays his goals."],
		["They’re the same.", 0, "On Path B, he delays his goal or goes into debt."]]}, "q-paths", "Path A or B: the emergency fund")
	var g: String = await Kit.calc2(T, {"title": "Ty’s emergency fund", "name": "tyfund",
		"intro": "<p>Ty wants a <b>$300</b> emergency fund. He saves <b>$40</b> a month.</p>",
		"fields": [{"k": "m", "name": "Months to build it", "sub": "round up to a whole month", "fmt": mfmt, "ans": 800, "alts": [750], "hint": "$300 ÷ $40, then round up."}]})
	T.record("q-tyfund", "Months to build an emergency fund", g)


func proof(T) -> void:
	ms(T.S).scene = "bank"
	T.refresh()
	await quest(T, "Sam called a meeting at the bank. Bring your Money notes.", "sam")
	_face_all(T, T.world.me.tile)
	await T.say("sam", ["Thanks for coming, everyone. People keep losing money and can’t say why.",
		T.player_name() + " has been keeping notes. Show us what’s going on."])
	await Kit.proof(T, {"title": "The disappearing dollars", "name": "proof",
		"intro": "For each statement, show the bank <b>what trick took the money</b>.", "keyPrefix": "proof-", "labelPrefix": "At the bank: ",
		"choices": [{"k": "trial", "label": "A free sample that turned into a monthly charge"}, {"k": "upgrade", "label": "An upgrade nobody asked for"},
			{"k": "cancel", "label": "Charged after cancelling"}, {"k": "twice", "label": "Charged twice for one thing"}],
		"items": [{"id": "avery", "title": "Avery’s statement", "facts": "Took a free box in the fall. SNACKBOX CLUB monthly · auto-payment · −$9.99", "ans": "trial"},
			{"id": "dev", "title": "Dev’s statement", "facts": "Was on the $9.99 plan. SNACKBOX CLUB PLUS monthly · auto-payment · −$14.99", "ans": "upgrade"},
			{"id": "gp", "title": "Grandpa’s statement", "facts": "Mailed a cancel letter on March 3. SNACKBOX CLUB monthly · April 1 · −$9.99", "ans": "cancel"}]})
	await T.say("skip", ["...Every one of those is real. I’m sorry.",
		"I called my boss. SnackBox will refund everyone, and from now on we ask out loud before any monthly plan starts."])
	await Kit.hero(T, {"who": "sam", "lines": ["From today, every Riverbend statement gets a line at the top: “Did you plan every line? If not, ask us.”",
		"It started with " + T.player_name() + ", so it’s called the " + T.player_name() + " Check."],
		"medal": "Money Detective medal", "icon": "🏅", "kicker": "Riverbend Bank", "title": "The " + T.player_name() + " Check",
		"thanks": [["avery", "My money’s back! Every penny!"], ["dev", "No more PLUS. Just regular me."]],
		"reply": ["Thanks, everyone! Check your statement every month. It takes two minutes."]})
	story(T.S).hero = 1
	ms(T.S).scene = ""
	T.refresh()


func finale(T) -> void:
	await quest(T, "Go home and open your goal jar", "table")
	var st := ms(T.S)
	var run: Dictionary = st.run
	var o := outcome(run)
	var c: Dictionary = CARDS[str(run.card)]
	if bool(o.get("win", false)):
		await T.say("you", ["The jar has " + fmt(int(run.jar)) + "! That’s enough for " + str(c.goalName) + "!",
			"And I still have " + fmt(int(run.ef)) + " in my emergency fund. No debt."])
	elif str(o.get("why", "")) == "debt":
		await T.say("you", ["The jar has " + fmt(int(run.jar)) + ". But I still owe my cousin " + fmt(int(run.debt)) + ".",
			"So it doesn’t count yet. Next time: an emergency fund first."])
	else:
		await T.say("you", ["The jar has " + fmt(int(run.jar)) + ". I needed " + fmtw(int(c.goal)) + ". I’m " + fmt(int(c.goal) - int(run.jar)) + " short.",
			"Too much went to fun, or to paying back debt."])
	await finish(T, bool(o.get("win", false)))
	await T.say("sam", ["Goal reached AND ready for surprises! That’s financial security." if bool(o.get("win", false)) else "So close. You learned how a plan holds up. Replay the chapter from the Menu to try again.",
		"Your My Plan wall has a new page.",
		"Now do Step 4 of your project: draw a surprise card and compare two ways of spending.",
		"Show your teacher your report: Menu, then Report for my teacher."])


# ── The Smart Shopper floor ──
var _shop_model = null


func _shop(T, p: int, help: bool) -> String:
	if _shop_model == null:
		_shop_model = Shopper.new()
	return await play_floor(T, _shop_model, p, "huang", {"title": "Smart Shopper" + (": an extra round" if help else " at Valley Market"),
		"stakes": "Great: full pay   Steady: half pay   Rough: thanks only" if help else "Skipping is okay. You just won’t win a coupon.",
		"n": ms(T.S).help_done.size() if help else 0})


func _shop_round(T, key: String, n: int) -> void:
	var st := ms(T.S)
	if not (st.shops as Dictionary).has(key):
		var t: String = await _shop(T, 1 if key == "ch2" else 2, false)
		var score := 0
		if t != "skip":
			score = int(last_floor.get("good", 0)) - int(last_floor.get("bad", 0)) - int(last_floor.get("lost", 0))
		st.shops[key] = {"tier": t, "score": score}
		if t == "great":
			var run: Dictionary = st.run
			var b: Dictionary = run.bonus
			var k := str(int(run.m) + 1)
			b[k] = int(b.get(k, 0)) + COUPON
		T.log_line("Smart Shopper (%s): %s, %d sorted." % ["Chapter 2" if key == "ch2" else "Chapter 3", Kit.TIER_WORD.get(t, t), score])
		T.save()
		T.refresh()
	var t := str(st.shops[key].tier)
	await T.say("huang", "A sharp shopper! Here’s your coupon. Spend it wisely. Or save it!" if t == "great" else
		("Nicely done. Most shoppers mix those up." if t == "ok" else ("Maybe next time!" if t == "skip" else "Needs keep you going. Wants are nice to have. You’ll get it.")))


# ── The plan and the month ──
func _plan_panel(T, run: Dictionary, m: int) -> Dictionary:
	var c: Dictionary = CARDS[str(run.card)]
	var free := free_of(run, m)
	var rep := repay_of(run, m)
	var p := {"m": m, "fun": mini(free, int(c.floor)), "ef": 0, "jar": 0}
	var saved_plan = ms(T.S).get("plan", {})
	if saved_plan is Dictionary and not (saved_plan as Dictionary).is_empty() and int(saved_plan.get("m", -1)) == m:
		p = (saved_plan as Dictionary).duplicate()
	var st := {"p": p, "inps": {}, "guard": false, "upd": null, "save": null}
	var build := func(pan, done):
		var body: VBoxContainer = pan.body
		var bonus := int((run.bonus as Dictionary).get(str(m), 0))
		var lines := [["Income", MONTH_NAMES[m - 1], fmt(int(c.income[m - 1])), ""]]
		if bonus > 0:
			lines.append(["Smart Shopper coupon", "from Valley Market", "+" + fmt(bonus), ""])
		if rep > 0:
			lines.append(["Paying back your cousin", "debt from last month, with the 20% extra", "−" + fmt(rep), "ded"])
		for n in c.needs:
			lines.append([str(n[1]), "a need", "−" + fmt(int(n[2])), "ded"])
		lines.append(["Left to plan", "every dollar gets a job", fmt(free), "net"])
		Kit.doc(T, body, "Money in this month · " + str(c.label), lines)
		body.add_child(T.ui.label("Give every dollar a job", "Strong"))
		var rows := [["fun", "Fun", "snacks, games, outings: wants"],
			["ef", "Emergency fund", "for surprises (now " + fmt(int(run.ef)) + ")"],
			["jar", "Goal jar", "locked until month 6 (now " + fmt(int(run.jar)) + " of " + fmtw(int(c.goal)) + ")"]]
		for row in rows:
			var k: String = str(row[0])
			var h: HBoxContainer = T.ui.hbox(8)
			var col: VBoxContainer = T.ui.vbox(0)
			col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			col.add_child(T.ui.label(str(row[1]), "Strong"))
			col.add_child(T.ui.label(str(row[2]), "Muted"))
			h.add_child(col)
			var inp := LineEdit.new()
			inp.custom_minimum_size = Vector2(100, 44)
			inp.text = "%.2f" % (int(p[k]) / 100.0)
			inp.text_changed.connect(func(t):
				if st.guard:
					return
				var v = Money.parse(t)
				if v != null:
					p[k] = maxi(0, int(v))
					st.upd.call())
			st.inps[k] = inp
			h.add_child(T.ui.button("−5", false, func():
				p[k] = maxi(0, int(p[k]) - 500)
				st.guard = true
				inp.text = "%.2f" % (int(p[k]) / 100.0)
				st.guard = false
				st.upd.call()))
			h.add_child(inp)
			h.add_child(T.ui.button("+5", false, func():
				p[k] = int(p[k]) + 500
				st.guard = true
				inp.text = "%.2f" % (int(p[k]) / 100.0)
				st.guard = false
				st.upd.call()))
			body.add_child(h)
		var left_lab: Label = T.ui.label("", "Strong")
		body.add_child(left_lab)
		var note: Label = T.ui.label("", "Muted")
		body.add_child(note)
		body.add_child(T.ui.label("Your bank statement comes at the end of the month. Tip: your Income card is in your Bag.", "Muted"))
		var save: Button = T.ui.button("Save my budget", true, func():
			if free - int(p.fun) - int(p.ef) - int(p.jar) == 0:
				done.call(p.duplicate()))
		pan.foot.add_child(save)
		st.save = save
		st.upd = func():
			var L := free - int(p.fun) - int(p.ef) - int(p.jar)
			left_lab.text = "Left to place: " + fmt(L)
			Kit.col(left_lab, Kit.UI.GOOD if L == 0 else Kit.UI.BAD)
			save.disabled = L != 0
			save.text = "Save my budget" if L == 0 else ("Place " + fmt(L) + " more" if L > 0 else "Over by " + fmt(-L))
			if T.mode() == "gentle":
				var pace := int(run.jar) + int(p.jar) * (6 - int(run.m))
				var bits := []
				bits.append("⚠ Fun is under " + fmt(int(c.floor)) + ". Budgets with almost no fun often break: you end up spending on impulse." if int(p.fun) < int(c.floor) else "✓ Some fun money: good.")
				bits.append("⚠ Your emergency fund is " + fmt(int(run.ef) + int(p.ef)) + ". Will that cover a surprise?" if int(run.ef) + int(p.ef) < roundi(float(c.surprise) * 0.8) else "✓ Emergency fund: " + fmt(int(run.ef) + int(p.ef)) + ".")
				bits.append("At this pace, your goal jar ends near " + fmt(pace) + " (goal " + fmtw(int(c.goal)) + ").")
				note.text = "\n".join(bits)
			else:
				note.text = ""
		st.upd.call()
	var solve := func(how: String):
		var q: Dictionary
		if how == "wrong":
			var fun := roundi(float(free) * 0.55)
			q = {"fun": fun, "ef": 0, "jar": free - fun}
		else:
			q = careful(run)
		p.fun = int(q.fun)
		p.ef = int(q.ef)
		p.jar = int(q.jar)
		st.guard = true
		for k in st.inps:
			st.inps[k].text = "%.2f" % (int(p[k]) / 100.0)
		st.guard = false
		st.upd.call()
		if not st.save.disabled:
			st.save.pressed.emit()
	var res = await T.box("plan", MONTH_NAMES[m - 1] + " (month " + str(m) + " of 6): plan your budget", build, solve, "Plan your budget", true)
	return res


func _month_panel(T, l: Dictionary) -> void:
	var c: Dictionary = CARDS[str(ms(T.S).run.card)]
	var rows := [{"label": "Income in", "html": fmt(int(l.income) + int(l.bonus)), "tone": ""}]
	if int(l.repaid) > 0:
		rows.append({"label": "Paid back to your cousin", "html": "−" + fmt(int(l.repaid)), "tone": "bad"})
	for n in c.needs:
		rows.append({"label": str(n[1]), "html": "−" + fmt(int(n[2])), "tone": ""})
	rows.append({"label": "Fun", "html": "−" + fmt(int(l.fun)), "tone": ""})
	rows.append({"label": "To your emergency fund", "html": fmt(int(l.efIn)), "tone": ""})
	rows.append({"label": "To your goal jar", "html": fmt(int(l.jarIn)), "tone": "good"})
	for e in l.ev:
		var how := ""
		if int(e.fromEf) > 0 and int(e.borrowed) > 0:
			how = fmt(int(e.fromEf)) + " from your emergency fund, and " + fmt(int(e.borrowed)) + " borrowed (you owe " + fmt(int(e.owe)) + ")"
		elif int(e.borrowed) > 0:
			how = "borrowed from your cousin: you owe " + fmt(int(e.owe)) + " (20% extra)"
		else:
			how = "paid from your emergency fund"
		var body := ""
		if str(e.kind) == "surprise":
			body = "<b>" + str(e.text) + " " + fmt(int(e.amt)) + ".</b> " + how + "."
		elif str(e.kind) == "impulse":
			body = "<b>" + str(e.text) + " " + fmt(int(e.amt)) + ".</b> " + how + "."
		else:
			body = "<b>" + fmt(int(e.amt)) + " came out.</b> " + how + "."
		rows.append({"label": "Surprise!" if str(e.kind) == "surprise" else ("Impulse buy" if str(e.kind) == "impulse" else "SnackBox Club"),
			"html": body, "tone": "bad" if int(e.borrowed) > 0 else ""})
	var outro := "Emergency fund: <b>" + fmt(int(l.ef)) + "</b>." + (" You owe your cousin <b>" + fmt(int(l.debt)) + "</b>. It comes out of next month first." if int(l.debt) > 0 else " No debt.")
	await Kit.timeline(T, {"title": MONTH_NAMES[int(l.m) - 1] + ": how the month went", "name": "month", "rows": rows,
		"total": {"label": "Goal jar:", "from": int(l.jar) - int(l.jarIn), "to": int(l.jar), "fmt": fmt}, "outro": outro,
		"doneText": "Get my statement at the bank"})


func _statement_cfg(T, run: Dictionary) -> Dictionary:
	var l: Dictionary = (run.log as Array)[-1]
	var c: Dictionary = CARDS[str(run.card)]
	var L := [{"k": "in", "name": "Deposit: " + ("pay from your job" if str(run.card) == "ty" else ("snow and yard customers" if str(run.card) == "noah" else "babysitting and allowance")),
		"sub": MONTH_NAMES[int(l.m) - 1], "val": fmt(int(l.income) + int(l.bonus))}]
	if int(l.repaid) > 0:
		L.append({"k": "back", "name": "Transfer to your cousin", "sub": "paying back", "val": "−" + fmt(int(l.repaid)), "tone": "ded"})
	for n in c.needs:
		L.append({"k": str(n[0]), "name": str(n[1]), "sub": "a need", "val": "−" + fmt(int(n[2])), "tone": "ded"})
	L.append({"k": "fun", "name": "Card purchases: snacks and fun", "sub": "your fun money", "val": "−" + fmt(int(l.fun)), "tone": "ded"})
	L.append({"k": "ef", "name": "Transfer to emergency fund", "sub": "savings", "val": "−" + fmt(int(l.efIn)), "tone": "ded"})
	L.append({"k": "jar", "name": "Transfer to goal jar", "sub": "savings", "val": "−" + fmt(int(l.jarIn)), "tone": "ded"})
	var root := ""
	for e in l.ev:
		var nm := ""
		if str(e.kind) == "trial":
			nm = "SNACKBOX CLUB monthly"
			root = "trial"
		elif str(e.kind) == "impulse":
			nm = "Impulse purchase"
		else:
			nm = "Surprise: " + _surprise_short(str(c.surpriseText))
		L.append({"k": str(e.kind), "name": nm, "sub": "auto-payment" if str(e.kind) == "trial" else "paid",
			"val": "−" + fmt(int(e.amt)), "tone": "ded"})
	var ex := {"in": "That’s your money coming in. It matches.", "back": "You did borrow last month. That’s the payback.",
		"fun": "That’s the fun money you planned.", "ef": "That matches your plan.", "jar": "That matches your plan.",
		"impulse": "That one is yours, sadly. The impulse buy.", "surprise": "That one is real. The surprise.",
		"gas": "That’s your business gas. A need.", "phone": "That’s your phone bill.", "bus": "That’s your bus pass."}
	return {"title": MONTH_NAMES[int(l.m) - 1] + ": your bank statement", "name": "statement", "story": true,
		"intro": "Sam hands you your statement. Check every line against your budget.",
		"tapLine": "Is there a charge you didn’t plan? Tap it, then dispute it.",
		"head": "Riverbend Bank · " + T.player_name() + " · month " + str(int(l.m)), "rows": L, "root": root, "explain": ex,
		"signLabel": "It’s all right", "disputeLabel": "Dispute this charge", "okLine": "Every line matches your budget.",
		"rightLine": "Caught it! You never planned a SnackBox Club charge. Sam cancels it and gets your $9.99 back.",
		"badLine": "You okayed a charge you never planned. The SnackBox Club will keep charging $9.99 a month.",
		"warnLine": "Compare each line with your budget. Did you plan every charge?",
		"key": "stmt-m" + str(int(l.m)), "label": "Month " + str(int(l.m)) + " statement" + (" (it had a charge you never planned)" if root != "" else " (all correct)")}


static func _surprise_short(t: String) -> String:
	var s := t
	if s.ends_with("New ones cost"):
		s = s.substr(0, s.length() - "New ones cost".length())
	elif s.ends_with("Fixing it costs"):
		s = s.substr(0, s.length() - "Fixing it costs".length())
	return s.strip_edges().trim_suffix(".")


func _story_statement(T, name: String, rows: Array, root: String, title: String, key: String, label: String) -> void:
	var L := []
	for x in rows:
		L.append({"k": str(x[0]), "name": str(x[1]), "sub": str(x[2]), "val": str(x[3]), "tone": str(x[4]) if x.size() > 4 else ""})
	var ex := {"in": "That’s pay coming in.", "fun": "That’s spending " + name + " planned.", "jar": "That’s " + name + "’s own savings transfer.",
		"bus": "That’s the bus pass.", "phone": "That’s the phone bill."}
	await Kit.check(T, {"title": title, "name": "story-stmt", "story": true, "intro": name + " shows you a bank statement.",
		"tapLine": "Is a line wrong? Tap it, then dispute it.", "head": "Riverbend Bank · " + name, "rows": L, "root": root,
		"explain": ex, "signLabel": "It’s all right", "disputeLabel": "Dispute this charge",
		"rightLine": "Caught it! " + name + " never planned that charge.",
		"badLine": "That one charge was never planned. It will keep coming every month.",
		"key": key, "label": label})


func _want_ask(S: Dictionary) -> String:
	var run: Dictionary = ms(S).get("run", {})
	var t := help_topic(run)
	if t == "":
		return ""
	var a: Dictionary = (ms(S).asks as Dictionary).get(t, {})
	if not a.is_empty() and (int(a.get("first", 0)) >= 2 or int(a.get("seen", 0)) >= 4):
		return ""
	if int(run.m) - int(ms(S).get("lastAsk", -9)) < 2:
		return ""
	return t


# ── Between lessons ──
func helps() -> Array: return HELPS


func help(T, hid: String, seed: int) -> String:
	match hid:
		"mm-left":
			var t := left_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Mo: a trade-off", "name": "help-left",
				"intro": "<p>Mo: “My kid has <b>" + fmtw(int(t.have)) + "</b> and wants to spend <b>" + fmtw(int(t.buy)) + "</b> on a game. She already saved <b>" + fmtw(int(t.saved)) + "</b> toward a <b>" + fmtw(int(t.goal)) + "</b> bike.”</p>",
				"fields": [{"k": "l", "name": "Money left after the game", "ans": int(t.left), "hint": fmtw(int(t.have)) + " − " + fmtw(int(t.buy)) + "."},
					{"k": "m", "name": "How much more the bike still needs, if she saves what’s left", "ans": int(t.more), "hint": fmtw(int(t.goal)) + " − " + fmtw(int(t.saved)) + " − what’s left."}]})
			if g != "":
				await T.say("worker", "So the game costs her " + fmtw(int(t.buy)) + " of bike. I’ll let her decide. On purpose.")
			return g
		"mm-trade":
			var q: Dictionary = TRADE_QS[seed % TRADE_QS.size()]
			return Kit.askGrade(await T.ask("rosa", q, "", "Help: trade-offs"))
		"mm-budget":
			var t := budget_task(seed)
			var spend_bits := []
			for s in t.spend:
				spend_bits.append(str(s[0]).to_lower() + " " + fmtw(int(s[1])))
			var g: String = await Kit.calc2(T, {"title": "Help Dev: fix a budget", "name": "help-budget",
				"intro": "<p>Dev’s cousin earns <b>" + fmtw(int(t.inc)) + "</b> a month and spends: " + ", ".join(spend_bits) + ". The goal: <b>" + fmtw(int(t.goal)) + "</b> in <b>" + str(int(t.months)) + " months</b>.</p>",
				"fields": [{"k": "s", "name": "Saving now, each month", "ans": int(t.saving), "hint": fmtw(int(t.inc)) + " minus all the spending."},
					{"k": "n", "name": "Savings needed each month for the goal", "sub": "round up to the cent", "ans": int(t.need), "alts": [floori(float(t.goal) / float(t.months))], "hint": fmtw(int(t.goal)) + " ÷ " + str(int(t.months)) + "."}]})
			if g != "":
				await T.say("dev", "So he cuts a little from gaming and movies, keeps some fun, and saves. Easy. Kind of.")
			return g
		"mm-needwant":
			var t := need_want_task(seed)
			var items := []
			for i in t.size():
				var x: Dictionary = t[i]
				items.append({"id": "i" + str(i), "text": str(x.t), "icon": str(x.icon), "bin": str(x.bin), "why": str(x.why)})
			var g: String = await Kit.sort(T, {"title": "Help Avery: needs or wants?", "name": "help-sort", "leave": true,
				"intro": "A <b>need</b> is something you need to live, stay healthy or go to school. A <b>want</b> is nice to have.",
				"bins": SHOP_BINS, "items": items})
			if g != "":
				await T.say("avery", "Needs first, then a little fun. Got it.")
			return g
		"mm-months":
			var t := months_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Jas: how many months?", "name": "help-months",
				"intro": "<p>Jas saves <b>" + fmtw(int(t.per)) + "</b> a month for a <b>" + fmtw(int(t.goal)) + "</b> goal.</p>",
				"fields": [{"k": "m", "name": "Months to reach the goal", "sub": "round up to a whole month", "fmt": mfmt,
					"ans": int(t.months) * 100, "alts": [roundi(float(t.exact) * 100.0)], "hint": fmtw(int(t.goal)) + " ÷ " + fmtw(int(t.per)) + ", then round up."}]})
			if g != "":
				await T.say("jas", str(int(t.months)) + " months. I’m writing it on my calendar.")
			return g
		"mm-term":
			var t := term_task(seed)
			var g: String = await Kit.sort(T, {"title": "Help Mx. Lin: short-term or long-term?", "name": "help-sort", "leave": true,
				"intro": "<b>Short-term</b> goals take weeks or months. <b>Long-term</b> goals take a year or more.",
				"bins": [{"id": "short", "label": "Short-term", "icon": "⏱️"}, {"id": "long", "label": "Long-term", "icon": "🗓️"}], "items": _term_items(t)})
			if g != "":
				await T.say("librarian", "Lovely. The display goes up tomorrow.")
			return g
		"mm-fund":
			var t := fund_task(seed)
			var g: String = await Kit.calc2(T, {"title": "Help Ms. Okafor: an emergency fund", "name": "help-fund",
				"intro": "<p>A client wants a <b>" + fmtw(int(t.fund)) + "</b> emergency fund and saves <b>" + fmtw(int(t.per)) + "</b> a month. Later, a surprise uses <b>" + fmtw(int(t.used)) + "</b> of it.</p>",
				"fields": [{"k": "m", "name": "Months to build the fund", "sub": "round up", "fmt": mfmt, "ans": int(t.months) * 100,
					"alts": [roundi(float(t.fund) / float(t.per) * 100.0)], "hint": fmtw(int(t.fund)) + " ÷ " + fmtw(int(t.per)) + ", then round up."},
					{"k": "l", "name": "Left in the fund after the surprise", "ans": int(t.left), "hint": fmtw(int(t.fund)) + " − " + fmtw(int(t.used)) + "."}]})
			if g != "":
				await T.say("okafor", "An emergency fund: the most boring thing that ever saved someone’s day. Big play!")
			return g
		"mm-stmt":
			var t := statement_task(seed)
			var rows := [{"k": "in", "name": "Pension deposit", "sub": "", "val": fmt(int(t.income))},
				{"k": "fun", "name": "Card purchases", "sub": "groceries and coffee", "val": "−" + fmt(int(t.fun)), "tone": "ded"},
				{"k": "jar", "name": "Transfer to savings", "sub": "", "val": "−" + fmt(int(t.jar)), "tone": "ded"}]
			if t.trick != null:
				rows.insert(2, {"k": "trick", "name": str(t.trick[1]), "sub": "auto-payment", "val": "−" + fmt(int(t.trick[2])), "tone": "ded"})
			var g: String = await Kit.check(T, {"title": "Help Grandpa: check his statement", "name": "help-stmt", "leave": true,
				"intro": "Grandpa only planned his groceries, coffee and savings.", "head": "Riverbend Bank · Grandpa", "rows": rows,
				"root": "trick" if t.trick != null else "", "explain": {"in": "That’s his pension.", "fun": "He planned that.", "jar": "His own savings."},
				"signLabel": "It’s all right", "disputeLabel": "Dispute this charge",
				"rightLine": ("Caught it! " + str(t.trick[3]) + ".") if t.trick != null else "",
				"badLine": "That charge was never planned.", "warnLine": "One charge was never planned. Check the lines, or sign anyway."})
			if g != "":
				await T.say("grandpa", "Sneaky. I never signed up for that. Thank you!" if t.trick != null else "All mine? Good. I do like my coffee.")
			return g
		"mm-shop":
			return GAME_TIER.get(await _shop(T, 3, true), "")
	return "later"


func gossip() -> Array: return GOSSIP


func mail(T, ch: int, seed: int) -> String:
	var k := mail_kind(seed, ch)
	await T.say("", "A letter from Sam.")
	match k:
		"left":
			var t := left_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "name": "mail",
				"intro": "<p>A letter from Sam:</p><p>“You have " + fmtw(int(t.have)) + " and buy something for " + fmtw(int(t.buy)) + ". How much is left?”</p>",
				"fields": [{"k": "l", "name": "Money left", "ans": int(t.left), "hint": fmtw(int(t.have)) + " − " + fmtw(int(t.buy)) + "."}]})
		"budget":
			var b := budget_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "name": "mail",
				"intro": "<p>A letter from Sam:</p><p>“A " + fmtw(int(b.goal)) + " goal in " + str(int(b.months)) + " months. How much each month?”</p>",
				"fields": [{"k": "n", "name": "Savings each month", "ans": int(b.need), "alts": [floori(float(b.goal) / float(b.months))], "hint": fmtw(int(b.goal)) + " ÷ " + str(int(b.months)) + "."}]})
		"needwant":
			var n := need_want_task(seed)
			var items := []
			for i in n.size():
				var x: Dictionary = n[i]
				items.append({"id": "i" + str(i), "text": str(x.t), "icon": str(x.icon), "bin": str(x.bin), "why": str(x.why)})
			return await Kit.sort(T, {"title": "Town Mail", "name": "mail", "leave": true,
				"intro": "A letter from Sam: “Needs or wants?”", "bins": SHOP_BINS, "items": items})
		"months":
			var mt := months_task(seed)
			return await Kit.calc2(T, {"title": "Town Mail", "name": "mail",
				"intro": "<p>A letter from Sam:</p><p>“" + fmtw(int(mt.per)) + " a month toward " + fmtw(int(mt.goal)) + ". How many months?”</p>",
				"fields": [{"k": "m", "name": "Months (round up)", "fmt": mfmt, "ans": int(mt.months) * 100, "alts": [roundi(float(mt.exact) * 100.0)], "hint": fmtw(int(mt.goal)) + " ÷ " + fmtw(int(mt.per)) + ", then round up."}]})
	var f := fund_task(seed)
	return await Kit.calc2(T, {"title": "Town Mail", "name": "mail",
		"intro": "<p>A letter from Sam:</p><p>“A " + fmtw(int(f.fund)) + " emergency fund, saving " + fmtw(int(f.per)) + " a month. How many months?”</p>",
		"fields": [{"k": "m", "name": "Months (round up)", "fmt": mfmt, "ans": int(f.months) * 100, "alts": [roundi(float(f.fund) / float(f.per) * 100.0)], "hint": fmtw(int(f.fund)) + " ÷ " + fmtw(int(f.per)) + ", then round up."}]})


func _term_items(t: Array) -> Array:
	var out := []
	for i in t.size():
		var x: Array = t[i]
		out.append({"id": "i" + str(i), "text": str(x[0]), "bin": str(x[1]),
			"why": "Weeks or months away." if str(x[1]) == "short" else "A year or more away."})
	return out


# ── The town ──
func people() -> Dictionary:
	var out: Dictionary = super.people().duplicate(true)
	out.huang = {"name": "Mr. Huang", "role": "Valley Market", "map": "grocer", "x": 4, "y": 3, "dir": "down",
		"look": {"skin": 2, "hair": "#231a14", "hair_style": 0, "shirt": "#4caf7a", "pants": "#3b3f5c", "outfit": "apron", "apron": "#6f8f62"}}
	out.skip = {"name": "Skip", "role": "SnackBox Club", "map": "grocer", "x": 6, "y": 4, "dir": "left",
		"look": {"skin": 4, "hair": "#3f6fb2", "hair_style": 1, "shirt": "#e8c23a", "pants": "#2f2f38"}}
	return out


func where(pid: String, S: Dictionary) -> Variant:
	var s := story(S)
	if str(ms(S).get("scene", "")) == "bank":
		match pid:
			"avery": return {"map": "bank", "x": 1, "y": 4, "dir": "right"}
			"dev": return {"map": "bank", "x": 2, "y": 4, "dir": "right"}
			"grandpa": return {"map": "bank", "x": 6, "y": 4, "dir": "left"}
			"skip": return {"map": "bank", "x": 6, "y": 5, "dir": "up"}
	if pid == "huang":
		return {"map": "grocer", "x": 4, "y": 3, "dir": "down"}
	if pid == "skip":
		return {"map": "grocer", "x": 6, "y": 4, "dir": "left"} if s.has("kiosk") else null
	return super.where(pid, S)


func nav_states() -> Array:
	return [{"ms": {"scene": "", "story": {}}}, {"ms": {"scene": "", "story": {"kiosk": 1}}}, {"ms": {"scene": "bank", "story": {"kiosk": 1}}}]


func _face_all(T, toward: Vector2i) -> void:
	for pid in T.people_def:
		var w = where(pid, T.S)
		if w != null and str(w.map) == str(T.world.map.id):
			T.world.face(pid, toward)


func idle(pid: String, S: Dictionary, T) -> Variant:
	var s := story(S)
	var r: Dictionary = ms(S).get("run", {})
	var done := bool(ms(S).get("finished", false))
	var lines := {
		"sam": "Welcome to the bank! I’d tell you a joke about money, but it’s not worth it." if r.is_empty() else "Goal jar: " + fmt(int(r.jar)) + ". Emergency fund: " + fmt(int(r.ef)) + (". You owe " + fmt(int(r.debt)) + "." if int(r.debt) > 0 else ".") + (" Nice saving!" if done else ""),
		"huang": "Fresh bananas! Green, but fresh.",
		"skip": "We ask out loud now. “Do you want a monthly plan?” Most people say no. Fair." if s.has("hero") else ("The fine print is... strategic." if s.has("card") else "Free snacks! Free! Just tap!"),
		"avery": "I read my statement with a highlighter now." if s.has("hero") else ("SnackBox! I never meant to join anything!" if s.has("avery2") else ("My account keeps shrinking. Where does it go?" if s.has("avery1") else "I babysit three times a month!")),
		"dev": "PLUS. I never said PLUS." if s.has("dev") else "Payday is the best day. Pizza day is second.",
		"rosa": "A budget isn’t about no fun. It’s about choosing your fun.",
		"grandpa": "In my day, we had a jar for everything.",
		"worker": "Twenty bucks a month for coffee. Planned. On purpose."}
	return lines.get(pid, null)


func use(thing: String, T) -> void:
	if thing == "table":
		await T.say("", "The kitchen table. This is where you plan your month.")
		return
	await super.use(thing, T)


# ── HUD, Bag, report, plan page ──
func hud(S: Dictionary) -> Array:
	var r: Dictionary = ms(S).get("run", {})
	if r.is_empty():
		return [{"label": "Goal", "value": "Talk to Sam"}]
	var c: Dictionary = CARDS[str(r.card)]
	var out := [{"label": "Goal jar", "value": fmt(int(r.jar)) + " / " + fmtw(int(c.goal))},
		{"label": "Emergency fund", "value": fmt(int(r.ef))},
		{"label": "Month", "value": str(mini(6, int(r.m) + (1 if int(r.m) < 6 else 0))) + " of 6"}]
	if int(r.debt) > 0:
		out.append({"label": "Debt", "value": fmt(int(r.debt)) + " owed"})
	return out


func bag(S: Dictionary) -> Array:
	var T = Engine.get_main_loop().root.get_node("Town")
	var s := story(S)
	var r: Dictionary = ms(S).get("run", {})
	var it := []
	if r.is_empty():
		return it
	var c: Dictionary = CARDS[str(r.card)]
	it.append({"name": "Income card " + str(c.card), "about": str(c.goalName), "view": func(body):
		body.add_child(T.ui.label(str(c.label), "Strong"))
		body.add_child(T.ui.label(str(c.who)))
		body.add_child(T.ui.label("Goal: " + str(c.goalName) + ", " + fmtw(int(c.goal)) + ", in 6 months."))
		var rows := []
		for i in 6:
			rows.append([MONTH_NAMES[i], fmt(int(c.income[i]))])
		Kit.table(T, body, rows, ["Month", "Income"])
		if (c.needs as Array).is_empty():
			body.add_child(T.ui.label("Your family pays your needs. Your money is for fun and saving."))
		else:
			var ns := []
			for n in c.needs:
				ns.append(str(n[1]) + " " + fmt(int(n[2])))
			body.add_child(T.ui.label("Needs every month: " + ", ".join(ns) + "."))})
	if not (r.log as Array).is_empty():
		it.append({"name": "Statements", "about": str((r.log as Array).size()) + " month" + ("" if (r.log as Array).size() == 1 else "s"), "wide": true, "view": func(body):
			var rows := []
			for l in r.log:
				var ev := []
				for e in l.ev:
					ev.append("SnackBox " + fmt(int(e.amt)) if str(e.kind) == "trial" else ("Impulse " + fmt(int(e.amt)) if str(e.kind) == "impulse" else "Surprise " + fmt(int(e.amt))))
				rows.append([MONTH_NAMES[int(l.m) - 1], fmt(int(l.income) + int(l.bonus)), fmt(int(l.fun)), fmt(int(l.efIn)), fmt(int(l.jarIn)), (", ".join(ev) if not ev.is_empty() else "—"), fmt(int(l.debt))])
			Kit.table(T, body, rows, ["Month", "In", "Fun", "To fund", "To jar", "Events", "Owed"])})
	if s.has("avery1"):
		it.append({"name": "Money notes", "about": "The disappearing dollars", "view": func(body): Kit.notes(T, body, _notes(S, T.player_name()))})
	if s.has("hero"):
		it.append({"name": "Money Detective medal", "about": "The " + T.player_name() + " Check", "view": func(body):
			body.add_child(T.ui.label("Money Detective", "Strong"))
			body.add_child(T.ui.label("For reading the statements nobody read, and getting the town its money back.", "Muted"))})
	return it


func _notes(S: Dictionary, nm: String) -> Array:
	var s := story(S)
	var r: Dictionary = ms(S).get("run", {})
	var li := []
	if s.has("avery1"):
		li.append("Avery: babysits and saves, but her account keeps shrinking a little every month. She can’t say why.")
	if s.has("avery2"):
		li.append("Avery’s statement: SNACKBOX CLUB, $9.99 a month. She took a free sample and never meant to join.")
	if not r.is_empty() and bool(r.trial):
		li.append("My own statement: I took the free sample too. " + ("I disputed the charge in month " + str(int(r.trialOff)) + " and got it back." if int(r.trialOff) != 0 else "Check for SnackBox charges from month 3!"))
	if s.has("dev"):
		li.append("Dev’s statement: SNACKBOX CLUB PLUS, $14.99. Upgraded without asking.")
	if s.has("card"):
		li.append("The sign-up card: the free box starts a $9.99 monthly plan, plans upgrade after 2 months, and you can only cancel by mail.")
	if s.has("hero"):
		li.append("The " + nm + " Check: “Did you plan every line?” on every statement. SnackBox refunded everyone.")
	return li


func plan_page(S: Dictionary) -> Array:
	var r: Dictionary = ms(S).get("run", {})
	if r.is_empty():
		return ["Saving for Something Real", "Saving for a goal (to be decided)."]
	var c: Dictionary = CARDS[str(r.card)]
	var o := outcome(r)
	return ["Saving for Something Real", "Saving for " + str(c.goalName) + " (" + fmtw(int(c.goal)) + "): " + ("reached in 6 months" if bool(o.get("win", false)) else "not reached yet") + ". Emergency fund: " + fmt(int(r.ef)) + "."]


func summary(S: Dictionary) -> Dictionary:
	var o: Dictionary = super.summary(S)
	var r: Dictionary = ms(S).get("run", {})
	if not r.is_empty():
		o["run"] = {"card": str(r.card), "m": int(r.m), "jar": int(r.jar), "ef": int(r.ef), "debt": int(r.debt),
			"trial": bool(r.trial), "trialOff": int(r.trialOff), "surprise": int(r.surprise), "sm": int(r.sm)}
	return o


func report_rows(S: Dictionary) -> Array:
	var st := ms(S)
	var s := story(S)
	var r: Dictionary = st.get("run", {})
	if r.is_empty():
		return [{"title": "Saving Up", "text": "Not started yet."}]
	var c: Dictionary = CARDS[str(r.card)]
	var head := [["Income card", str(c.label)], ["Goal", str(c.goalName) + " (" + fmtw(int(c.goal)) + ")"]]
	if bool(st.get("finished", false)):
		head.append(["Goal reached", "yes" if bool(st.get("win", false)) else "not yet"])
	var out := [{"title": "Saving Up", "rows": head}]
	if not (r.log as Array).is_empty():
		var rows := []
		for l in r.log:
			var ev := []
			for e in l.ev:
				ev.append(str(e.kind) + " " + fmt(int(e.amt)) + (" (borrowed " + fmt(int(e.borrowed)) + ")" if int(e.borrowed) > 0 else ""))
			rows.append([MONTH_NAMES[int(l.m) - 1], "To plan " + fmt(int(l.income) + int(l.bonus) - int(l.repaid)) + " · Fun " + fmt(int(l.fun)) + " · Fund " + fmt(int(l.efIn)) + " · Jar " + fmt(int(l.jarIn)) + " · Events " + (", ".join(ev) if not ev.is_empty() else "—") + " · Jar " + fmt(int(l.jar)) + " · Owed " + fmt(int(l.debt))])
		out.append({"title": "Months", "rows": rows})
		out.append({"title": "SnackBox", "text": "Free sample: " + ("taken" + (", disputed in month " + str(int(r.trialOff)) if int(r.trialOff) != 0 else ", never disputed") if bool(r.trial) else "said no") + "."})
	if not (st.shops as Dictionary).is_empty():
		var sr := []
		for k in st.shops:
			var x: Dictionary = st.shops[k]
			var tier := str(x.tier)
			var res: String = {"great": "great ✓ (a $5 coupon)", "ok": "steady", "poor": "rough", "skip": "skipped"}.get(tier, tier)
			sr.append(["Chapter 2" if k == "ch2" else "Chapter 3", str(x.score) + " · " + res])
		out.append({"title": "Smart Shopper", "rows": sr})
	var wrote := []
	if S.typed.has("avaTicket"):
		var atxt := str(S.typed.avaTicket.get("text", ""))
		wrote.append(["Should Ava buy the ticket?", "Buy it" if atxt.begins_with("Buy") else "Save it"])
	if S.typed.has("goalTrade"):
		wrote.append(["What I give up for my goal", str(S.typed.goalTrade.get("text", ""))])
	if not wrote.is_empty():
		out.append({"title": "What I wrote", "rows": wrote})
	var side := "Not started."
	if s.has("hero"):
		side = "Solved: named every trick at the bank; the town got refunds, and the statement check was named after them."
	elif s.has("card"):
		side = "Found the fine print."
	elif s.has("avery1"):
		side = "Collecting clues."
	out.append({"title": "The disappearing dollars", "text": side})
	return out
